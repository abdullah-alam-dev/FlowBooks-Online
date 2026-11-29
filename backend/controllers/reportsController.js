import ReportingService from '../services/ReportingService.js';

const getProfitLoss = async (req, res) => {
  try {
    const { start_date, end_date } = req.query;
    
    if (!start_date || !end_date) {
      return res.status(400).json({ 
        success: false, 
        error: 'Start date and end date are required' 
      });
    }

    const report = await ReportingService.getProfitLossReport(
      req.user.id, 
      start_date, 
      end_date
    );
    
    res.json({ success: true, data: report });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

const getBalanceSheet = async (req, res) => {
  try {
    const { as_of_date } = req.query;
    const asOfDate = as_of_date || new Date().toISOString().split('T')[0];
    
    const report = await ReportingService.getBalanceSheet(req.user.id, asOfDate);
    
    res.json({ success: true, data: report });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

const getAccountsReceivableAging = async (req, res) => {
  try {
    const report = await ReportingService.getAccountsReceivableAging(req.user.id);
    
    res.json({ success: true, data: report });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

const getSalesByCustomer = async (req, res) => {
  try {
    const { start_date, end_date } = req.query;
    
    if (!start_date || !end_date) {
      return res.status(400).json({ 
        success: false, 
        error: 'Start date and end date are required' 
      });
    }

    const report = await ReportingService.getSalesByCustomerReport(
      req.user.id, 
      start_date, 
      end_date
    );
    
    res.json({ success: true, data: report });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

const getTrialBalance = async (req, res) => {
  try {
    const { as_of_date } = req.query;
    const asOfDate = as_of_date || new Date().toISOString().split('T')[0];
    
    const AccountingService = await import('../services/AccountingService.js');
    const report = await AccountingService.default.getTrialBalance(req.user.id, asOfDate);
    
    res.json({ success: true, data: report });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export { getProfitLoss, getBalanceSheet, getAccountsReceivableAging, getSalesByCustomer, getTrialBalance}