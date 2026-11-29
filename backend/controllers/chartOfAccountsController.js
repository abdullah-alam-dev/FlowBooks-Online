import ChartOfAccountsService from '../services/ChartofAccountsService.js'


const createAccount = async (req, res) => {
  try {
    const accountData = {
      ...req.body,
      user_id: req.user.id
    };

    const account = await ChartOfAccountsService.createAccount(accountData);
    res.status(201).json({ success: true, data: account });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

const getAccounts = async (req, res) => {
  try {
    const { include_inactive } = req.query;
    const accounts = await ChartOfAccountsService.getUserAccounts(
      req.user.id, 
      include_inactive === 'true'
    );
    
    res.json({ success: true, data: accounts });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

const getAccountById = async (req, res) => {
  try {
    const { id } = req.params;
    const account = await ChartOfAccountsService.getAccountById(id, req.user.id);
    
    res.json({ success: true, data: account });
  } catch (error) {
    res.status(404).json({ success: false, error: error.message });
  }
};

const updateAccount = async (req, res) => {
  try {
    const { id } = req.params;
    const account = await ChartOfAccountsService.updateAccount(id, req.user.id, req.body);
    
    res.json({ success: true, data: account });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

const deleteAccount = async (req, res) => {
  try {
    const { id } = req.params;
    await ChartOfAccountsService.deleteAccount(id, req.user.id);
    
    res.json({ success: true, message: 'Account deleted successfully' });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

const getAccountSummary = async (req, res) => {
  try {
    const summary = await ChartOfAccountsService.getAccountTypesSummary(req.user.id);
    res.json({ success: true, data: summary });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export { createAccount, getAccounts, getAccountById, updateAccount, deleteAccount, getAccountSummary }