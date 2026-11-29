import React, { useState } from 'react';
import { X, PlayCircle, CheckCircle, XCircle } from 'lucide-react';
import Loader from '../Loader/Loader';



const ChartOfAccountDrawer = ({ isOpen, onClose, onAccountCreated }) => {
  const [formData, setFormData] = useState({
    accountNumber: '',
    accountName: '',
    accountType: '',
    accountSubtype: '',
    description: '',
    isSubaccount: false,
    parentAccountId: '',
    openingBalance: '',
    asOfDate: new Date().toISOString().split('T')[0]
  });

  const [loading, setLoading] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState('success'); // 'success' or 'error'

  // Exact enum values from your model
  const accountTypes = [
    'BANK',
    'ACCOUNTS_RECEIVABLE',
    'OTHER_CURRENT_ASSETS',
    'FIXED_ASSETS', 
    'ACCOUNTS_PAYABLE',
    'CREDIT_CARD',
    'OTHER_CURRENT_LIABILITIES',
    'LONG_TERM_LIABILITIES',
    'EQUITY',
    'INCOME',
    'COST_OF_GOODS_SOLD',
    'EXPENSE',
    'OTHER_INCOME',
    'OTHER_EXPENSE'
  ];

  // User-friendly labels for display
  const accountTypeOptions = [
    { value: 'BANK', label: 'Bank' },
    { value: 'ACCOUNTS_RECEIVABLE', label: 'Accounts Receivable' },
    { value: 'OTHER_CURRENT_ASSETS', label: 'Other Current Assets' },
    { value: 'FIXED_ASSETS', label: 'Fixed Assets' },
    { value: 'ACCOUNTS_PAYABLE', label: 'Accounts Payable' },
    { value: 'CREDIT_CARD', label: 'Credit Card' },
    { value: 'OTHER_CURRENT_LIABILITIES', label: 'Other Current Liabilities' },
    { value: 'LONG_TERM_LIABILITIES', label: 'Long Term Liabilities' },
    { value: 'EQUITY', label: 'Equity' },
    { value: 'INCOME', label: 'Income' },
    { value: 'COST_OF_GOODS_SOLD', label: 'Cost of Goods Sold' },
    { value: 'EXPENSE', label: 'Expense' },
    { value: 'OTHER_INCOME', label: 'Other Income' },
    { value: 'OTHER_EXPENSE', label: 'Other Expense' }
  ];

  // Common subtypes for each account type (like QuickBooks)
  const detailTypes = {
    'BANK': ['Checking', 'Savings', 'Money Market', 'Cash on Hand'],
    'ACCOUNTS_RECEIVABLE': ['Accounts Receivable'],
    'OTHER_CURRENT_ASSETS': ['Inventory', 'Undeposited Funds', 'Prepaid Expenses', 'Employee Advances'],
    'FIXED_ASSETS': ['Vehicles', 'Buildings', 'Equipment', 'Furniture', 'Leasehold Improvements'],
    'ACCOUNTS_PAYABLE': ['Accounts Payable'],
    'CREDIT_CARD': ['Credit Card'],
    'OTHER_CURRENT_LIABILITIES': ['Sales Tax Payable', 'Payroll Liabilities', 'Short Term Loan'],
    'LONG_TERM_LIABILITIES': ['Long Term Loan', 'Mortgage Payable'],
    'EQUITY': ['Owners Equity', 'Retained Earnings', 'Common Stock', 'Paid-in Capital'],
    'INCOME': ['Service Revenue', 'Product Sales', 'Consulting Fees', 'Interest Income'],
    'COST_OF_GOODS_SOLD': ['Cost of Sales', 'Materials', 'Labor', 'Shipping'],
    'EXPENSE': ['Rent', 'Utilities', 'Salaries', 'Office Supplies', 'Advertising', 'Travel'],
    'OTHER_INCOME': ['Gain on Sale', 'Other Revenue'],
    'OTHER_EXPENSE': ['Loss on Sale', 'Bank Fees', 'Penalties']
  };

  const showToastMessage = (message, type = 'success') => {
    setToastMessage(message);
    setToastType(type);
    setShowToast(true);
    setTimeout(() => {
      setShowToast(false);
    }, 4000);
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Validate required fields
      if (!formData.accountNumber || !formData.accountName || !formData.accountType || !formData.accountSubtype) {
        throw new Error('Please fill in all required fields (marked with *)');
      }

      const accountData = {
        account_number: formData.accountNumber.toString().trim(),
        account_name: formData.accountName.trim(),
        account_type: formData.accountType, // This will now be UPPERCASE
        account_subtype: formData.accountSubtype,
        description: formData.description?.trim() || null,
        is_active: true,
        opening_balance: formData.openingBalance ? parseFloat(formData.openingBalance) : 0.00,
        balance: formData.openingBalance ? parseFloat(formData.openingBalance) : 0.00,
        // Add parent_account_id if it's a subaccount
        parent_account_id: formData.isSubaccount && formData.parentAccountId ? parseInt(formData.parentAccountId) : null
      };

      console.log('Sending account data:', accountData);

      const token = localStorage.getItem('auth_token');
      
      const response = await fetch(`${import.meta.env.VITE_BASE_URL}/accounts`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(accountData),
      });

      const responseText = await response.text();
      console.log('Response status:', response.status);
      console.log('Response body:', responseText);

      if (response.ok) {
        const newAccount = JSON.parse(responseText);
        
        // Safe callback - only call if function exists
        if (onAccountCreated && typeof onAccountCreated === 'function') {
          onAccountCreated(newAccount);
        }
        
        // Show success toast instead of alert
        showToastMessage('Account created successfully!', 'success');
        
        // Reset form and close drawer after a short delay
        setTimeout(() => {
          onClose();
          setFormData({
            accountNumber: '',
            accountName: '',
            accountType: '',
            accountSubtype: '',
            description: '',
            isSubaccount: false,
            parentAccountId: '',
            openingBalance: '',
            asOfDate: new Date().toISOString().split('T')[0]
          });
        }, 1500);
      } else {
        let errorMessage = 'Failed to create account';
        try {
          const errorData = JSON.parse(responseText);
          errorMessage = errorData.message || errorData.error || errorMessage;
        } catch (e) {
          errorMessage = responseText || errorMessage;
        }
        throw new Error(errorMessage);
      }
    } catch (error) {
      console.error('Error creating account:', error);
      showToastMessage(`Error: ${error.message}`, 'error');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black bg-opacity-50" onClick={onClose}></div>
      
      {/* Toast Notification */}
      {showToast && (
        <div className={`fixed top-4 right-4 z-60 flex items-center p-4 rounded-lg shadow-lg border transform transition-all duration-300 ${
          toastType === 'success' 
            ? 'bg-green-50 border-green-200 text-green-800' 
            : 'bg-red-50 border-red-200 text-red-800'
        }`}>
          {toastType === 'success' ? (
            <CheckCircle className="w-5 h-5 mr-2" />
          ) : (
            <XCircle className="w-5 h-5 mr-2" />
          )}
          <span className="text-sm font-medium">{toastMessage}</span>
          <button 
            onClick={() => setShowToast(false)}
            className="ml-4 text-gray-400 hover:text-gray-600"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Loader */}
      {loading && (
        <Loader 
          type="wave"
          message="Creating Account..."
          subMessage="This will only take a moment"
        />
      )}

      {/* Drawer */}
      <div className="absolute right-0 top-0 h-full w-full max-w-[450px] bg-white shadow-xl">
        <form onSubmit={handleSubmit}>
          {/* Header */}
          <div className="flex items-center justify-between pl-4 pr-4 pt-2">
            <h2 className="text-md font-bold text-gray-900">New account</h2>
            <button
              type="button"
              onClick={onClose}
              className="p-1 hover:bg-gray-100 rounded-sm transition-colors"
              disabled={loading}
            >
              <X className="w-5 h-5 text-gray-600" />
            </button>
          </div>

          {/* Content */}
          <div className="h-full overflow-y-auto">
            <div className="pl-4 pr-4 pt-2 space-y-2">
              {/* Account Number & Name */}
              <div className='grid grid-cols-2 gap-4'>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Account number*
                  </label>
                  <input
                    type="text"
                    placeholder="1001"
                    value={formData.accountNumber}
                    onChange={(e) => handleChange('accountNumber', e.target.value)}
                    className="w-full pl-2 px-1 py-1 text-[13px] border border-gray-300 rounded-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                    required
                    disabled={loading}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Account name*
                  </label>
                  <input
                    type="text"
                    placeholder="Checking Account"
                    value={formData.accountName}
                    onChange={(e) => handleChange('accountName', e.target.value)}
                    className="w-full pl-2 px-1 py-1 text-[13px] border border-gray-300 rounded-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                    required
                    disabled={loading}
                  />
                </div>
              </div>

              {/* Account Type & Subtype */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Account type*
                  </label>
                  <select
                    value={formData.accountType}
                    onChange={(e) => handleChange('accountType', e.target.value)}
                    className="w-full px-1 py-1 text-[13px] border border-gray-300 rounded-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                    required
                    disabled={loading}
                  >
                    <option value="">Select account type</option>
                    {accountTypeOptions.map(option => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Detail type*
                  </label>
                  <select
                    value={formData.accountSubtype}
                    onChange={(e) => handleChange('accountSubtype', e.target.value)}
                    className="w-full px-1 py-1 text-[13px] border border-gray-300 rounded-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                    disabled={!formData.accountType || loading}
                    required
                  >
                    <option value="">Select detail type</option>
                    {(detailTypes[formData.accountType] || []).map(type => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Subaccount Checkbox */}
              <div className="flex items-center">
                <input
                  type="checkbox"
                  checked={formData.isSubaccount}
                  onChange={(e) => handleChange('isSubaccount', e.target.checked)}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded-sm"
                  disabled={loading}
                />
                <label className="ml-2 text-sm text-gray-700">
                  Make this a subaccount
                </label>
              </div>

              {/* Parent Account (if subaccount) */}
              {formData.isSubaccount && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Parent Account
                  </label>
                  <input
                    type="text"
                    placeholder="Select parent account"
                    value={formData.parentAccountId}
                    onChange={(e) => handleChange('parentAccountId', e.target.value)}
                    className="w-full pl-2 px-1 py-1 text-[13px] border border-gray-300 rounded-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                    disabled={loading}
                  />
                </div>
              )}

              {/* Opening Balance */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Opening balance
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    value={formData.openingBalance}
                    onChange={(e) => handleChange('openingBalance', e.target.value)}
                    className="w-full pl-2 px-1 py-1 text-[13px] border border-gray-300 rounded-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                    disabled={loading}
                  />
                  <p className="text-blue-600 hover:text-blue-800 cursor-pointer text-xs mt-1">
                    More info on opening balances
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    As of
                  </label>
                  <input
                    type="date"
                    value={formData.asOfDate}
                    onChange={(e) => handleChange('asOfDate', e.target.value)}
                    className="w-full pl-2 px-1 py-1 text-[13px] border border-gray-300 rounded-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                    disabled={loading}
                  />
                  <p className='text-xs mt-1'>
                    We'll start tracking from {new Date(formData.asOfDate).toLocaleDateString()} <br /> onwards.
                  </p>
                </div>
              </div>

              {/* Description */}
              <div className='pb-2'>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description
                </label>
                <textarea
                  placeholder="Add description for this account"
                  value={formData.description}
                  onChange={(e) => handleChange('description', e.target.value)}
                  rows="1"
                  className="w-full pl-2 px-1 py-1 text-[14px] border border-gray-300 rounded-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  disabled={loading}
                />
              </div>

              {/* Divider */}
              <div className="relative -mx-4 border-t border-gray-200"></div>

              {/* Balance Sheet Section - Only show when account type is selected */}
              {formData.accountType && (
                <div className="">
                  <div className="flex items-center justify-between mb-3 border-b pb-2">
                    <div>
                      <h3 className="text-sm font-semibold text-gray-900">Balance Sheet</h3>
                      <p className="text-xs text-gray-600">
                        Active accounts as of {new Date().toLocaleDateString()}
                      </p>
                    </div>
                    <span className="text-xs bg-blue-600 text-white px-2 py-1 rounded-sm cursor-default">
                      NEW ACCOUNT PREVIEW
                    </span>
                  </div>
                  
                  {/* Dynamic Balance Sheet Data */}
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between items-center">
                      <span className="font-medium text-gray-700">Cash on Hand</span>
                      <span className="text-gray-600">0</span>
                    </div>
                    {formData.accountName && (
                      <div className="flex justify-between items-center ml-4 border-l-2 border-blue-500 pl-2">
                        <span className="text-blue-600 font-medium">{formData.accountName}</span>
                        <span className="text-blue-600 font-medium">
                          {formData.openingBalance ? `$${parseFloat(formData.openingBalance).toLocaleString()}` : '$0.00'}
                        </span>
                      </div>
                    )}
                    <div className="flex justify-between items-center">
                      <span className="font-medium text-gray-700">Checking</span>
                      <span className="text-gray-600">{formData.openingBalance ? `$${parseFloat(formData.openingBalance).toLocaleString()}` : '$0.00'}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Footer */}
          <div className="absolute bottom-0 left-0 right-0 p-2 border-t border-gray-200 bg-white">
            <div className="flex items-center justify-end space-x-3">
              <button
                type="button"
                onClick={onClose}
                className="py-1.5 px-4 border border-gray-300 text-gray-700 rounded-sm hover:bg-gray-50 focus:outline-none focus:ring-1 focus:ring-blue-500 text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={loading}
              >
                Cancel
              </button>
              <button 
                type="submit"
                className="bg-green-600 text-white py-1.5 px-4 rounded-sm hover:bg-green-700 focus:outline-none focus:ring-1 focus:ring-blue-500 text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Saving...
                  </>
                ) : (
                  'Save'
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ChartOfAccountDrawer;