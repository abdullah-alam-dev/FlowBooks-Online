import InvoiceService from '../services/InvoiceService.js';
import ReportingService from '../services/ReportingService.js';
import CustomerService from '../services/CustomerService.js';

const getDashboardData = async (req, res) => {
  try {
    const [
      invoiceStats,
      arAging,
      recentInvoices,
      topCustomers
    ] = await Promise.all([
      InvoiceService.getInvoiceStats(req.user.id, 'month'),
      ReportingService.getAccountsReceivableAging(req.user.id),
      InvoiceService.getUserInvoices(req.user.id, { status: ['sent', 'partial', 'overdue'] }, 5),
      ReportingService.getSalesByCustomerReport(req.user.id, 
        new Date(new Date().getFullYear(), 0, 1).toISOString().split('T')[0],
        new Date().toISOString().split('T')[0]
      )
    ]);

    // Calculate quick stats
    const totalOutstanding = arAging.total_outstanding;
    const overdueAmount = arAging.summary['31-60'] + arAging.summary['61-90'] + arAging.summary['90+'];
    
    const dashboardData = {
      overview: {
        total_outstanding: totalOutstanding,
        overdue_amount: overdueAmount,
        invoice_count: invoiceStats.reduce((sum, stat) => sum + parseInt(stat.dataValues.total_invoices), 0),
        customer_count: topCustomers.length
      },
      recent_activity: {
        invoices: recentInvoices.slice(0, 5),
        ar_aging: arAging
      },
      sales_metrics: {
        top_customers: topCustomers.slice(0, 5)
      }
    };

    res.json({ success: true, data: dashboardData });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

const getQuickStats = async (req, res) => {
  try {
    const { period } = req.query;
    
    const [invoiceStats, arAging] = await Promise.all([
      InvoiceService.getInvoiceStats(req.user.id, period || 'month'),
      ReportingService.getAccountsReceivableAging(req.user.id)
    ]);

    const totalInvoices = invoiceStats.reduce((sum, stat) => sum + parseInt(stat.dataValues.total_invoices), 0);
    const totalRevenue = invoiceStats.reduce((sum, stat) => sum + parseFloat(stat.dataValues.total_amount || 0), 0);
    
    const quickStats = {
      total_invoices: totalInvoices,
      total_revenue: totalRevenue,
      total_outstanding: arAging.total_outstanding,
      overdue_invoices: arAging.invoices.filter(inv => inv.aging_category !== 'current').length
    };

    res.json({ success: true, data: quickStats });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export { getDashboardData, getQuickStats }