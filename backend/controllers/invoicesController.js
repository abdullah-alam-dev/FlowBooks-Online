import InvoiceService from '../services/InvoiceService.js';


const createInvoice = async (req, res) => {
  try {
    const { invoice_data, line_items } = req.body;
    
    const invoice = await InvoiceService.createInvoice(
      { ...invoice_data, user_id: req.user.id },
      line_items
    );
    
    res.status(201).json({ success: true, data: invoice });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

const getInvoices = async (req, res) => {
  try {
    const { status, customer_id, start_date, end_date } = req.query;
    const filters = { status, customer_id, start_date, end_date };
    
    const invoices = await InvoiceService.getUserInvoices(req.user.id, filters);
    res.json({ success: true, data: invoices });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

const getInvoiceById = async (req, res) => {
  try {
    const { id } = req.params;
    const invoice = await InvoiceService.getInvoiceById(id, req.user.id);
    
    res.json({ success: true, data: invoice });
  } catch (error) {
    res.status(404).json({ success: false, error: error.message });
  }
};

const updateInvoice = async (req, res) => {
  try {
    const { id } = req.params;
    const invoice = await InvoiceService.updateInvoice(id, req.user.id, req.body);
    
    res.json({ success: true, data: invoice });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

const recordPayment = async (req, res) => {
  try {
    const { id } = req.params;
    const invoice = await InvoiceService.recordPayment(id, req.user.id, req.body);
    
    res.json({ success: true, data: invoice });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

const getInvoiceStats = async (req, res) => {
  try {
    const { period } = req.query;
    const stats = await InvoiceService.getInvoiceStats(req.user.id, period);
    
    res.json({ success: true, data: stats });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export { createInvoice, getInvoices, getInvoiceById, updateInvoice, getInvoiceStats, recordPayment }