import { Op } from 'sequelize';
import { Customer, Invoice } from '../models/index.js';

class CustomerService {
  // Get all customers for user
  async getUserCustomers(userId, includeInactive = false) {
    const whereClause = { user_id: userId };
    if (!includeInactive) {
      whereClause.is_active = true;
    }

    return await Customer.findAll({
      where: whereClause,
      order: [['customer_name', 'ASC']]
    });
  }

  // Create new customer
  async createCustomer(customerData) {
    const { user_id, email } = customerData;
    
    // Check if email already exists for this user
    if (email) {
      const existingCustomer = await Customer.findOne({
        where: { user_id, email }
      });

      if (existingCustomer) {
        throw new Error('Customer with this email already exists');
      }
    }

    return await Customer.create(customerData);
  }

  // Update customer
  async updateCustomer(customerId, userId, updateData) {
    const customer = await Customer.findOne({
      where: { id: customerId, user_id: userId }
    });

    if (!customer) {
      throw new Error('Customer not found');
    }

    // A customer can never be moved to another company
    const { id: _id, user_id: _userId, ...changes } = updateData;
    return await customer.update(changes);
  }

  // Get customer with balance information
  async getCustomerWithBalance(customerId, userId) {
    const customer = await Customer.findOne({
      where: { id: customerId, user_id: userId },
      include: [{
        model: Invoice,
        attributes: ['id', 'invoice_number', 'total_amount', 'balance_due', 'status', 'due_date']
      }]
    });

    if (!customer) {
      throw new Error('Customer not found');
    }

    // Calculate total balance
    const totalBalance = customer.Invoices?.reduce((sum, invoice) => {
      return sum + parseFloat(invoice.balance_due);
    }, 0) || 0;

    return {
      ...customer.toJSON(),
      total_balance: totalBalance,
      invoice_count: customer.Invoices?.length || 0
    };
  }

  // Search customers by name or email
  async searchCustomers(userId, searchTerm) {
    return await Customer.findAll({
      where: {
        user_id: userId,
        is_active: true,
        [Op.or]: [
          { customer_name: { [Op.iLike]: `%${searchTerm}%` } },
          { email: { [Op.iLike]: `%${searchTerm}%` } }
        ]
      },
      limit: 10
    });
  }
}

export default new CustomerService();