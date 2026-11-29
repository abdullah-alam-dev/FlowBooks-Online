import CustomerService from '../services/CustomerService.js'


const createCustomer = async (req, res) => {
  try {
    const customerData = {
      ...req.body,
      user_id: req.user.id
    };

    const customer = await CustomerService.createCustomer(customerData);
    res.status(201).json({ success: true, data: customer });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

const getCustomers = async (req, res) => {
  try {
    const { include_inactive, search } = req.query;
    let customers;

    if (search) {
      customers = await CustomerService.searchCustomers(req.user.id, search);
    } else {
      customers = await CustomerService.getUserCustomers(
        req.user.id, 
        include_inactive === 'true'
      );
    }
    
    res.json({ success: true, data: customers });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

const getCustomerById = async (req, res) => {
  try {
    const { id } = req.params;
    const customer = await CustomerService.getCustomerWithBalance(id, req.user.id);
    
    res.json({ success: true, data: customer });
  } catch (error) {
    res.status(404).json({ success: false, error: error.message });
  }
};

const updateCustomer = async (req, res) => {
  try {
    const { id } = req.params;
    const customer = await CustomerService.updateCustomer(id, req.user.id, req.body);
    
    res.json({ success: true, data: customer });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

const deleteCustomer = async (req, res) => {
  try {
    const { id } = req.params;
    // Soft delete by setting inactive
    await CustomerService.updateCustomer(id, req.user.id, { is_active: false });
    
    res.json({ success: true, message: 'Customer deleted successfully' });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

export { createCustomer, getCustomers, getCustomerById, updateCustomer, deleteCustomer }