import ChartOfAccountDrawer from '@/components/Chart of accounts/ChartOfAccountDrawer';
import { ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import React, { useState, useEffect } from 'react';
import { LuMessageSquareMore } from "react-icons/lu";

function Transactions() {
    const [activeTab, setActiveTab] = useState('bank-transactions');
    const [isDrawerOpen, setIsDrawerOpen] = useState(false);
    const [accounts, setAccounts] = useState([]);
    const [loading, setLoading] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;

    const tabs = [
        { id: 'bank-transactions', label: 'Bank transactions' },
        { id: 'app-transactions', label: 'App transactions' },
        { id: 'receipts', label: 'Receipts' },
        { id: 'reconcile', label: 'Reconcile' },
        { id: 'rules', label: 'Rules' },
        { id: 'chart-of-accounts', label: 'Chart of accounts' }
    ];

    // Fetch accounts from API
    const fetchAccounts = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem('auth_token');
            const response = await fetch(`${import.meta.env.VITE_BASE_URL}/accounts`, {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            if (response.ok) {
                const result = await response.json();
                if (result.success) {
                    setAccounts(result.data || []);
                } else {
                    console.error('Failed to fetch accounts:', result.error);
                }
            } else {
                console.error('HTTP error:', response.status);
            }
        } catch (error) {
            console.error('Error fetching accounts:', error);
        } finally {
            setLoading(false);
        }
    };

    // Handle account creation callback
    const handleAccountCreated = (newAccount) => {
        // Refresh the accounts list
        fetchAccounts();
    };

    // Fetch accounts when component mounts and when activeTab changes to chart-of-accounts
    useEffect(() => {
        if (activeTab === 'chart-of-accounts') {
            fetchAccounts();
        }
    }, [activeTab]);

    // Calculate pagination
    const totalItems = accounts.length;
    const totalPages = Math.ceil(totalItems / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = Math.min(startIndex + itemsPerPage, totalItems);
    const currentAccounts = accounts.slice(startIndex, endIndex);

    // Format currency
    const formatCurrency = (amount) => {
        if (!amount) return '$0.00';
        const number = typeof amount === 'string' ? parseFloat(amount) : amount;
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        }).format(number);
    };

    // Format account type for display
    const formatAccountType = (type) => {
        return type
            .toLowerCase()
            .split('_')
            .map(word => word.charAt(0).toUpperCase() + word.slice(1))
            .join(' ');
    };

    const renderContent = () => {
        switch (activeTab) {
            case 'bank-transactions':
                return (
                    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                        <h2 className="text-xl font-semibold mb-4">Bank Transactions</h2>
                        <p className="text-gray-600">Bank transactions content goes here...</p>
                    </div>
                );
            case 'app-transactions':
                return (
                    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                        <h2 className="text-xl font-semibold mb-4">App Transactions</h2>
                        <p className="text-gray-600">App transactions content goes here...</p>
                    </div>
                );
            case 'receipts':
                return (
                    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                        <h2 className="text-xl font-semibold mb-4">Receipts</h2>
                        <p className="text-gray-600">Receipts content goes here...</p>
                    </div>
                );
            case 'reconcile':
                return (
                    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                        <h2 className="text-xl font-semibold mb-4">Reconcile</h2>
                        <p className="text-gray-600">Reconcile content goes here...</p>
                    </div>
                );
            case 'rules':
                return (
                    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                        <h2 className="text-xl font-semibold mb-4">Rules</h2>
                        <p className="text-gray-600">Rules content goes here...</p>
                    </div>
                );
            case 'chart-of-accounts':
                return (
                    <div className="bg-white">
                        {/* Chart of Accounts Content */}
                        <div className='flex items-center justify-between'>
                            <div className="">
                                <h2 className="text-[23px] pl-2 font-semibold text-gray-800">Chart of accounts</h2>
                            </div>
                            <div className='flex items-center gap-2'>
                                <div className='pr-4'>
                                    <span className='flex items-center gap-2 text-[14px]'>
                                        <LuMessageSquareMore className='w-6 h-6' />
                                        Feedback
                                    </span>
                                </div>
                                <div>
                                    <button className='rounded-sm border border-gray-600 text-sm w-28 h-7 hover:bg-gray-100'>
                                        Run report
                                    </button>
                                </div>
                                <div>
                                    <button
                                        onClick={() => setIsDrawerOpen(true)}
                                        className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-sm hover:bg-green-700 transition-colors text-sm font-medium"
                                    >
                                        New
                                        <div className="w-px h-4 bg-white/30"></div>
                                        <ChevronDown className="w-4 h-4" />
                                    </button>

                                    {/* Drawer */}
                                    <ChartOfAccountDrawer
                                        isOpen={isDrawerOpen}
                                        onClose={() => setIsDrawerOpen(false)}
                                        onAccountCreated={handleAccountCreated}
                                    />
                                </div>
                            </div>
                        </div>
                        <div>
                            <span className='flex items-center text-[13px] text-blue-600 mt-2 ml-4'>
                                <ChevronLeft className='w-4 h-4' />
                                All lists
                            </span>
                        </div>
                        <div className="flex items-center gap-2 bg-white p-4 ">
                            {/* Batch Actions Dropdown */}
                            <div className="relative">
                                <button className="flex items-center gap-2 w-32 p-1 border border-gray-300 rounded-sm hover:bg-gray-50 transition-colors text-[13px] font-medium text-gray-700">
                                    Batch actions
                                    <ChevronDown className="w-4 h-4 text-gray-500" />
                                </button>
                            </div>

                            {/* Search Input */}
                            <div className="relative">
                                <input
                                    type="text"
                                    placeholder="Filter by name or num!"
                                    className="w-[180px] p-1 border border-gray-300 rounded-sm text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                />
                            </div>

                            {/* All Dropdown */}
                            <div className="relative">
                                <select className="w-36 p-1 border border-gray-300 rounded-sm text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white text-gray-700">
                                    <option>All</option>
                                    <option>Active</option>
                                    <option>Inactive</option>
                                </select>
                            </div>
                        </div>

                        {/* Loading State */}
                        {loading && (
                            <div className="flex justify-center items-center p-8">
                                <div className="text-gray-600">Loading accounts...</div>
                            </div>
                        )}

                        {/* Accounts Table */}
                        {!loading && (
                            <>
                                {/* Pagination */}
                                <div className="bg-white px-4 py-2">
                                    <div className="flex items-center justify-between">
                                        <div className="text-sm text-gray-700">
                                            Showing <span className="font-medium">{startIndex + 1}</span> to{' '}
                                            <span className="font-medium">{endIndex}</span> of{' '}
                                            <span className="font-medium">{totalItems}</span> accounts
                                        </div>
                                        <div className="flex items-center space-x-2">
                                            <button
                                                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                                                disabled={currentPage === 1}
                                                className={`p-1 ${currentPage === 1 ? 'text-gray-400 cursor-not-allowed' : 'text-gray-600 hover:text-gray-800'}`}
                                            >
                                                <ChevronLeft className="w-4 h-4" />
                                            </button>
                                            <span className="text-sm text-gray-700">
                                                Page <span className="font-medium">{currentPage}</span> of{' '}
                                                <span className="font-medium">{totalPages}</span>
                                            </span>
                                            <button
                                                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                                                disabled={currentPage === totalPages}
                                                className={`p-1 ${currentPage === totalPages ? 'text-gray-400 cursor-not-allowed' : 'text-gray-600 hover:text-gray-800'}`}
                                            >
                                                <ChevronRight className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </div>
                                </div>

                                {/* Table */}
                                <div className="bg-white overflow-hidden">
                                    <table className="min-w-full divide-y divide-gray-600">
                                        <thead className="bg-white">
                                            <tr>
                                                <th className="px-2 py-1 text-left text-xs font-semibold text-gray-700 border-r border-gray-400">
                                                    <input
                                                        type="checkbox"
                                                        className="h-3 w-3 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                                                    />
                                                </th>
                                                <th className="px-2 py-1 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider border-r border-gray-400">
                                                    ACCOUNT ID
                                                </th>
                                                <th className="px-2 py-1 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider border-r border-gray-400">
                                                    NAME
                                                </th>
                                                <th className="px-2 py-1 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider border-r border-gray-400">
                                                    ACCOUNT TYPE
                                                </th>
                                                <th className="px-2 py-1 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider border-r border-gray-400">
                                                    DETAIL TYPE
                                                </th>
                                                <th className="px-2 py-1 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider border-r border-gray-400">
                                                    FLOWBOOKS BALANCE
                                                </th>
                                                <th className="px-2 py-1 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                                                    ACTION
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="bg-white divide-y divide-gray-400">
                                            {currentAccounts.length > 0 ? (
                                                currentAccounts.map((account, index) => (
                                                    <tr key={account.id} className="hover:bg-gray-50">
                                                        <td className="px-2 h-10 border-r border-gray-200 whitespace-nowrap text-[13px] text-gray-500">
                                                            <input
                                                                type="checkbox"
                                                                className="h-3 w-3 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                                                            />
                                                        </td>
                                                        <td className="px-2 h-10 border-r border-gray-200 whitespace-nowrap text-[13px] font-medium text-gray-900">
                                                            {account.account_number}
                                                        </td>
                                                        <td className="px-2 h-10 border-r border-gray-200 whitespace-nowrap text-[13px] font-medium text-gray-900">
                                                            {account.account_name}
                                                        </td>
                                                        <td className="px-2 h-10 border-r border-gray-200 whitespace-nowrap text-[13px] text-gray-500">
                                                            {formatAccountType(account.account_type)}
                                                        </td>
                                                        <td className="px-2 h-10 border-r border-gray-200 whitespace-nowrap text-[13px] text-gray-500">
                                                            {account.account_subtype || '-'}
                                                        </td>
                                                        <td className="px-2 h-10 border-r border-gray-200 whitespace-nowrap text-[13px] text-gray-500 text-right">
                                                            {formatCurrency(account.balance)}
                                                        </td>
                                                        <td className="px-2 h-10 whitespace-nowrap text-[13px] text-blue-600 hover:text-blue-800 cursor-pointer">
                                                            <button className='flex items-center gap-4'>
                                                                View Register
                                                                <ChevronDown className='w-5 h-5' />
                                                            </button>
                                                        </td>
                                                    </tr>
                                                ))
                                            ) : (
                                                <tr>
                                                    <td colSpan="7" className="px-2 py-4 text-center text-gray-500">
                                                        No accounts found. Create your first account by clicking the "New" button.
                                                    </td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </>
                        )}
                    </div>
                );
            default:
                return (
                    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                        <p className="text-gray-600">Select a tab to view content</p>
                    </div>
                );
        }
    };

    return (
        <div className="min-h-screen">
            {/* Main Header */}
            <div className="mb-6">
                <h1 className="text-xl font-semibold text-gray-900">Transactions</h1>
            </div>

            {/* Navigation Tabs */}
            <div className="mb-4">
                <div className="flex space-x-5 border-b border-gray-200">
                    {tabs.map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`pb-1 text-[15px] transition-all ${activeTab === tab.id
                                ? 'text-black font-semibold border-b-2 border-blue-600'
                                : 'text-gray-500 hover:text-gray-900'
                                }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* Dynamic Content */}
            {renderContent()}
        </div>
    );
}

export default Transactions;