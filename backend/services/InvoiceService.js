import { Op } from 'sequelize';
import { Invoice, InvoiceItem, Customer, ProductService, sequelize } from '../models/index.js';
import AccountingService from './AccountingService.js';

const round2 = (n) => Math.round(n * 100) / 100;
// Fields a client may change on an existing invoice. Amounts are derived from
// line items and payments; status follows the rules in updateInvoice.
const UPDATABLE_INVOICE_FIELDS = ['invoice_date', 'due_date', 'notes', 'terms'];

class InvoiceService {
  // Create a new invoice
  async createInvoice(invoiceData, lineItems) {
    if (!Array.isArray(lineItems) || lineItems.length === 0) {
      throw new Error('An invoice needs at least one line item');
    }
    // Totals are always computed from the line items, never taken from the client
    const { id: _id, total_amount: _total, amount_paid: _paid, balance_due: _balance, ...cleanInvoiceData } = invoiceData;
    invoiceData = cleanInvoiceData;

    const transaction = await sequelize.transaction();

    try {
      // The customer must belong to the same company
      const customer = await Customer.findOne({
        where: { id: invoiceData.customer_id, user_id: invoiceData.user_id },
        transaction
      });
      if (!customer) {
        throw new Error('Customer not found');
      }

      // Generate invoice number if not provided
      if (!invoiceData.invoice_number) {
        invoiceData.invoice_number = await Invoice.generateInvoiceNumber(invoiceData.user_id);
      }

      // Create invoice
      const invoice = await Invoice.create(invoiceData, { transaction });

      // Create line items
      const itemPromises = lineItems.map(({ id: _itemId, ...item }) =>
        InvoiceItem.create({
          ...item,
          invoice_id: invoice.id
        }, { transaction })
      );

      const createdItems = await Promise.all(itemPromises);

      // Recalculate totals (inside the same transaction, so the
      // recalculation reads the line items just created above)
      await invoice.recalculateTotals({ transaction });

      // Post to the ledger (in the same DB transaction) unless it is a draft.
      // The created items carry the computed line totals the entries need.
      if (invoice.status !== 'draft') {
        await AccountingService.createInvoiceTransaction(
          invoiceData.user_id,
          invoice,
          createdItems,
          { transaction }
        );
      }

      await transaction.commit();
      return invoice;

    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  // Get invoices with customer details
  async getUserInvoices(userId, filters = {}) {
    const whereClause = { user_id: userId };
    
    if (filters.status) {
      whereClause.status = filters.status;
    }

    if (filters.customer_id) {
      whereClause.customer_id = filters.customer_id;
    }

    if (filters.start_date && filters.end_date) {
      whereClause.invoice_date = {
        [Op.between]: [filters.start_date, filters.end_date]
      };
    }

    return await Invoice.findAll({
      where: whereClause,
      include: [
        {
          model: Customer,
          attributes: ['id', 'customer_name', 'email']
        },
        {
          model: InvoiceItem,
          include: [{
            model: ProductService,
            attributes: ['id', 'item_name', 'description']
          }]
        }
      ],
      order: [['invoice_date', 'DESC']]
    });
  }

  // Get invoice by ID with details
  async getInvoiceById(invoiceId, userId) {
    const invoice = await Invoice.findOne({
      where: { id: invoiceId, user_id: userId },
      include: [
        {
          model: Customer,
          attributes: ['id', 'customer_name', 'email', 'billing_address', 'phone']
        },
        {
          model: InvoiceItem,
          include: [{
            model: ProductService,
            attributes: ['id', 'item_name', 'item_type', 'sku']
          }]
        }
      ]
    });

    if (!invoice) {
      throw new Error('Invoice not found');
    }

    return invoice;
  }

  // Update invoice
  // Only dates, notes and terms can be edited; amounts come from line items
  // and payments. Status can move draft -> sent (which posts the invoice to
  // the ledger) or draft -> cancelled; paid/partial/overdue are derived.
  async updateInvoice(invoiceId, userId, updateData) {
    const invoice = await this.getInvoiceById(invoiceId, userId);

    const changes = {};
    for (const field of UPDATABLE_INVOICE_FIELDS) {
      if (updateData[field] !== undefined) changes[field] = updateData[field];
    }

    const newStatus = updateData.status;
    if (newStatus === undefined || newStatus === invoice.status) {
      return await invoice.update(changes);
    }
    if (invoice.status !== 'draft' || !['sent', 'cancelled'].includes(newStatus)) {
      throw new Error(`Cannot change invoice status from ${invoice.status} to ${newStatus}`);
    }

    const transaction = await sequelize.transaction();
    try {
      await invoice.update({ ...changes, status: newStatus }, { transaction });
      if (newStatus === 'sent') {
        await AccountingService.createInvoiceTransaction(userId, invoice, invoice.InvoiceItems || [], { transaction });
      }
      await transaction.commit();
      return invoice;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  // Record invoice payment
  async recordPayment(invoiceId, userId, paymentData) {
    const transaction = await sequelize.transaction();

    try {
      const invoice = await Invoice.findOne({
        where: { id: invoiceId, user_id: userId },
        transaction,
        lock: true
      });

      if (!invoice) {
        throw new Error('Invoice not found');
      }

      if (['draft', 'cancelled'].includes(invoice.status)) {
        throw new Error(`Cannot record a payment on a ${invoice.status} invoice`);
      }

      const paymentAmount = round2(parseFloat(paymentData.amount));
      if (!Number.isFinite(paymentAmount) || paymentAmount <= 0) {
        throw new Error('Payment amount must be greater than 0');
      }

      if (paymentAmount > parseFloat(invoice.balance_due)) {
        throw new Error('Payment amount cannot exceed balance due');
      }

      const newAmountPaid = round2(parseFloat(invoice.amount_paid) + paymentAmount);
      const newBalanceDue = round2(parseFloat(invoice.total_amount) - newAmountPaid);

      // Update invoice
      await invoice.update({
        amount_paid: newAmountPaid,
        balance_due: newBalanceDue,
        status: newBalanceDue <= 0 ? 'paid' : 'partial'
      }, { transaction });

      // Create payment transaction (same DB transaction as the invoice update)
      await AccountingService.createPaymentTransaction(
        userId,
        invoice,
        paymentData,
        { transaction }
      );

      await transaction.commit();
      return invoice;

    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  // Get invoice statistics for dashboard
  async getInvoiceStats(userId, period = 'month') {
    const now = new Date();
    let startDate;

    switch (period) {
      case 'week':
        startDate = new Date(now.setDate(now.getDate() - 7));
        break;
      case 'month':
        startDate = new Date(now.setMonth(now.getMonth() - 1));
        break;
      case 'quarter':
        startDate = new Date(now.setMonth(now.getMonth() - 3));
        break;
      case 'year':
        startDate = new Date(now.setFullYear(now.getFullYear() - 1));
        break;
      default:
        startDate = new Date(now.setMonth(now.getMonth() - 1));
    }

    const stats = await Invoice.findAll({
      where: {
        user_id: userId,
        invoice_date: {
          [Op.gte]: startDate
        }
      },
      attributes: [
        [sequelize.fn('COUNT', sequelize.col('id')), 'total_invoices'],
        [sequelize.fn('SUM', sequelize.col('total_amount')), 'total_amount'],
        [sequelize.fn('SUM', sequelize.col('balance_due')), 'total_outstanding'],
        'status'
      ],
      group: ['status']
    });

    return stats;
  }
}

export default new InvoiceService();