import React, { useState, useEffect } from "react";
import {
  LayoutDashboard,
  FileText,
  Users,
  CreditCard,
  BarChart3,
  Settings,
  Bell,
  Search,
  ChevronDown,
  Menu,
  X,
  Building,
  LogOut,
  HelpCircle,
  Plus,
  TrendingUp,
  DollarSign,
  Download,
  Zap,
  Target,
  Award,
  Filter,
  BarChart4,
  Clock,
  UserRound,
  MonitorIcon,
  AppWindow,
  LucideLayoutDashboard,
  ChevronRight,
  Laptop,
  FileCheck,
  List,
  Tag,
  Wallet,
  Receipt,
  CheckCircle,
  Smartphone,
  Shield,
  MessageCircle,
  Eye,
  ChevronLeft,
  BanknoteIcon,
  SmartphoneIcon,
  FileTextIcon,
  Calculator,
  ZapIcon
} from "lucide-react";
import { Link, Navigate, Outlet, useLocation, useNavigate } from "react-router-dom";

// The signed-in company, saved by the login page
const readStoredUser = () => {
  try {
    return JSON.parse(localStorage.getItem("user")) || {};
  } catch {
    return {};
  }
};
import { GoGear, GoSidebarCollapse } from "react-icons/go";
import { Sparkles } from "lucide-react";
import AriaWidget from "../../components/aria/AriaWidget";

// Enterprise-style DashboardLayout
const DashboardLayout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [settingsMenuOpen, setSettingsMenuOpen] = useState(false);
  const [transactionsMenuOpen, setTransactionsMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  // Update navigation based on current route
  const navigation = [
    { name: "Dashboard", href: "/admin", icon: LucideLayoutDashboard, current: location.pathname === "/admin" },
    { name: "Invoices", href: "/admin/invoices", icon: FileText, current: location.pathname === "/admin/invoices" },
    { name: "Customers", href: "/admin/customers", icon: Users, current: location.pathname === "/admin/customers" },
    { name: "Transactions", href: "/admin/chartofaccounts", icon: UserRound, current: location.pathname === "/admin/chartofaccounts" },
    { name: "Expenses", href: "/admin/expenses", icon: CreditCard, current: location.pathname === "/admin/expenses" },
    { name: "Reports", href: "/admin/reports", icon: BarChart3, current: location.pathname === "/admin/reports" },
    { name: "Settings", href: "/admin/settings", icon: Settings, current: location.pathname === "/admin/settings" },
    { name: "Aria AI", href: "/admin/aria", icon: Sparkles, current: location.pathname === "/admin/aria" },
  ];

  // Transactions menu items
  const transactionsMenuItems = [
    {
      name: "Bank transactions",
      href: "/admin/bank-transactions",
      icon: BanknoteIcon,
      current: location.pathname === "/admin/bank-transactions",
      badge: null
    },
    {
      name: "App transactions",
      href: "/admin/app-transactions",
      icon: SmartphoneIcon,
      current: location.pathname === "/admin/app-transactions",
      badge: "25"
    },
    {
      name: "Receipts",
      href: "/admin/receipts",
      icon: FileTextIcon,
      current: location.pathname === "/admin/receipts",
      badge: null
    },
    {
      name: "Reconcile",
      href: "/admin/reconcile",
      icon: Calculator,
      current: location.pathname === "/admin/reconcile",
      badge: null
    },
    {
      name: "Rules",
      href: "/admin/rules",
      icon: ZapIcon,
      current: location.pathname === "/admin/rules",
      badge: null
    },
    {
      name: "Chart of accounts",
      href: "/admin/chartofaccounts",
      icon: BarChart4,
      current: location.pathname === "/admin/chartofaccounts",
      badge: null
    }
  ];

  // Settings menu sections
  const settingsSections = [
    {
      title: "YOUR COMPANY",
      items: [
        { name: "Account and settings", icon: Settings },
        { name: "Manage users", icon: Users },
        { name: "Custom form styles", icon: FileText },
        {
          name: "Chart of accounts",
          href: "/admin/chartofaccounts",
          icon: BarChart4,
          current: location.pathname === "/admin/chartofaccounts"
        },
        { name: "Get the desktop app", icon: Download },
        { name: "Additional info", icon: Info }
      ]
    },
    {
      title: "Lists",
      items: [
        { name: "All lists", icon: List },
        { name: "Products and services", icon: Package },
        { name: "Recurring transactions", icon: Clock },
        { name: "Attachments", icon: Paperclip },
        { name: "Custom fields", icon: Settings },
        { name: "Tags", icon: Tag },
        { name: "Rules", icon: Zap }
      ]
    },
    {
      title: "Tools",
      items: [
        { name: "Order checks", icon: FileCheck },
        { name: "Import data", icon: Download },
        { name: "Import desktop data", icon: Laptop },
        { name: "Export data", icon: Upload },
        { name: "Reconcile", icon: CheckCircle },
        { name: "Budgeting", icon: Target },
        { name: "Audit log", icon: FileText },
        { name: "SmartLook", icon: Eye },
        { name: "Resolution center", icon: MessageCircle }
      ]
    },
    {
      title: "Profile",
      items: [
        { name: "Subscriptions and billing", icon: CreditCard },
        { name: "Feedback", icon: MessageCircle },
        { name: "Privacy", icon: Shield },
        { name: "Switch company", icon: Building }
      ]
    }
  ];

  // Handle settings menu item click
  const handleSettingsItemClick = (item) => {
    if (item.href) {
      navigate(item.href);
      setSettingsMenuOpen(false);
    }
  };

  // Handle transactions menu item click
  const handleTransactionsItemClick = (item) => {
    if (item.href) {
      navigate(item.href);
      setTransactionsMenuOpen(false);
    }
  };

  // Close mobile sidebar when route changes (adjusting state during render,
  // as React recommends, instead of in an effect)
  const [sidebarPath, setSidebarPath] = useState(location.pathname);
  if (sidebarPath !== location.pathname) {
    setSidebarPath(location.pathname);
    setSidebarOpen(false);
  }

  // Close menus when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (settingsMenuOpen && !event.target.closest('.settings-menu')) {
        setSettingsMenuOpen(false);
      }
      if (userMenuOpen && !event.target.closest('.user-menu')) {
        setUserMenuOpen(false);
      }
      if (transactionsMenuOpen && !event.target.closest('.transactions-menu')) {
        setTransactionsMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [settingsMenuOpen, userMenuOpen, transactionsMenuOpen]);

  // The admin area needs a signed-in user
  if (!localStorage.getItem("auth_token")) {
    return <Navigate to="/login" replace />;
  }

  const currentUser = readStoredUser();
  const displayName = currentUser.company_name || currentUser.email || "My company";
  const initials = displayName.trim().slice(0, 2).toUpperCase();

  const handleSignOut = () => {
    localStorage.removeItem("auth_token");
    localStorage.removeItem("user");
    navigate("/login", { replace: true });
  };

  return (
    <div className="min-h-screen bg-white text-slate-800 font-montserrat flex">
      {/* Mobile sidebar overlay */}
      <div className={`${sidebarOpen ? "fixed inset-0 z-40 lg:hidden" : "hidden"}`}>
        <div className="absolute inset-0 bg-black/40" onClick={() => setSidebarOpen(false)} />
        <aside className="absolute inset-y-0 left-0 w-72 bg-white shadow-xl flex flex-col">
          <div className="flex items-center justify-between px-6 h-20 border-b border-slate-200">
            <div className="flex items-center">
              <Building className="w-7 h-7 text-blue-600" />
              <span className="ml-3 text-lg font-semibold">FlowBooks</span>
            </div>
            <button
              onClick={() => setSidebarOpen(false)}
              className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
            >
              <X className="w-5 h-5 text-slate-600" />
            </button>
          </div>

          <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
            {navigation.map((item) => (
              <Link
                key={item.name}
                to={item.href}
                className={`flex items-center space-x-3 px-3 py-2.5 rounded-sm text-sm font-medium transition-all duration-200 ${item.current
                    ? "bg-blue-50 text-blue-600 border border-blue-200 shadow-sm rounded-sm"
                    : "text-slate-700 hover:bg-slate-50 hover:text-slate-900 border border-transparent"
                  }`}
              >
                <item.icon className="w-5 h-5" />
                <span>{item.name}</span>
              </Link>
            ))}

            <div className="mt-6 p-3 rounded-lg bg-slate-50 border border-slate-200">
              <p className="text-xs font-semibold text-slate-700 mb-3">Quick Actions</p>
              <div className="grid grid-cols-2 gap-2">
                <button className="flex items-center justify-center gap-2 px-2 py-2 text-xs rounded bg-white border border-slate-300 hover:bg-slate-50 transition-colors">
                  <Plus className="w-4 h-4" />
                  Invoice
                </button>
                <button className="flex items-center justify-center gap-2 px-2 py-2 text-xs rounded bg-white border border-slate-300 hover:bg-slate-50 transition-colors">
                  <Users className="w-4 h-4" />
                  Client
                </button>
              </div>
            </div>
          </nav>

          <div className="p-4 border-t border-slate-200">
            <div className="rounded-lg p-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold">Forecast Accuracy</p>
                  <p className="text-sm font-bold">+87%</p>
                </div>
                <Award className="w-5 h-5" />
              </div>
              <button className="mt-3 w-full bg-white/20 py-2 rounded text-xs font-medium hover:bg-white/30 transition-colors">
                Upgrade
              </button>
            </div>
          </div>
        </aside>
      </div>

      {/* Desktop sidebar - Fixed height */}
      <div className={`hidden lg:flex lg:flex-col lg:fixed lg:inset-y-0 lg:z-30 transition-all duration-300 ${sidebarCollapsed ? 'w-16' : 'w-44'
        }`}>
        <aside className="flex flex-col flex-1 min-h-0 bg-black border-r border-slate-200">
          {/* Logo Section */}
          <div className="flex items-center justify-between h-14 px-4 border-b border-slate-200">
            {!sidebarCollapsed && (
              <span className="text-md font-semibold text-white">
                FlowBooks<span className="text-blue-400 text-xs">Online</span>
              </span>
            )}
            <button
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              className="p-1 text-gray-400 hover:text-white transition-colors"
            >
              {sidebarCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
            </button>
          </div>

          {/* Navigation Section - Scrollable if needed */}
          <div className="flex-1 flex flex-col min-h-0">
            <nav className="flex-1 pt-2 overflow-y-auto">
              {navigation.map((item) => (
                <div key={item.name} className="relative">
                  {item.name === "Transactions" ? (
                    <button
                      onClick={() => setTransactionsMenuOpen(!transactionsMenuOpen)}
                      className={`flex items-center justify-between w-full px-3 py-2 rounded-sm text-sm font-medium transition-all duration-200 ${item.current
                          ? "text-blue-400"
                          : "text-gray-50 hover:text-blue-200"
                        } ${sidebarCollapsed ? 'justify-center' : ''}`}
                      title={sidebarCollapsed ? item.name : ''}
                    >
                      {sidebarCollapsed ? (
                        <item.icon className="w-5 h-5" />
                      ) : (
                        <>
                          <span>{item.name}</span>
                          <ChevronRight className="w-4 h-4" />
                        </>
                      )}
                    </button>
                  ) : (
                    <Link
                      to={item.href}
                      className={`flex items-center px-3 py-2 rounded-sm text-sm font-medium transition-all duration-200 ${item.current
                          ? "text-blue-400"
                          : "text-gray-50 hover:text-blue-200"
                        } ${sidebarCollapsed ? 'justify-center' : ''}`}
                      title={sidebarCollapsed ? item.name : ''}
                    >
                      {sidebarCollapsed ? (
                        <item.icon className="w-5 h-5" />
                      ) : (
                        <span>{item.name}</span>
                      )}
                    </Link>
                  )}
                </div>
              ))}
            </nav>
          </div>
        </aside>
      </div>

      {/* Main content area */}
      <div className={`flex-1 flex flex-col transition-all duration-300 ${sidebarCollapsed ? 'lg:ml-16' : 'lg:ml-44'
        }`}>
        {/* Topbar - Fixed */}
        <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-sm ">
          <div className="flex items-center justify-between h-12 px-2 lg:px-3">
            {/* Left section */}
            <div className="flex items-center">
              <button
                onClick={() => setSidebarOpen(true)}
                className="p-2 rounded-sm lg:hidden text-slate-600 hover:bg-slate-100 transition-colors"
              >
                <Menu className="w-5 h-5" />
              </button>

              {/* Sidebar Collapse Button for desktop */}
              <button
                onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
                className="hidden lg:flex p-2 text-slate-600 hover:bg-slate-100 rounded-sm transition-colors ml-2"
                title={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
              >
                <GoSidebarCollapse className="w-5 h-5" />
              </button>
            </div>

            {/* Right section */}
            <div className="flex items-center space-x-3">
              <button className="relative p-2 text-slate-600 hover:bg-slate-100 rounded-sm transition-colors">
                <Bell className="w-5 h-5" />
                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
              </button>

              <button className="p-2 text-slate-600 hover:bg-slate-100 rounded-sm transition-colors">
                <HelpCircle className="w-5 h-5" />
              </button>

              {/* Settings Gear Button */}
              <div className="relative settings-menu">
                <button
                  onClick={() => setSettingsMenuOpen(!settingsMenuOpen)}
                  className="p-2 text-slate-600 hover:bg-slate-100 rounded-sm transition-colors"
                >
                  <GoGear className="w-5 h-5" />
                </button>

                {/* Settings Popup Menu */}
                {settingsMenuOpen && (
                  <div className="absolute right-0 mt-2 w-80 bg-white shadow-xl border border-slate-200 rounded-sm py-3 z-50 max-h-96 overflow-y-auto">
                    {/* Settings Sections */}
                    {settingsSections.map((section, index) => (
                      <div key={section.title} className={index > 0 ? "border-t border-slate-200 pt-3" : ""}>
                        <h3 className="px-4 py-2 text-xs font-semibold text-slate-500 uppercase tracking-wide">
                          {section.title}
                        </h3>
                        <div className="space-y-1">
                          {section.items.map((item) => (
                            <button
                              key={item.name}
                              onClick={() => handleSettingsItemClick(item)}
                              className={`flex items-center justify-between w-full px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 transition-colors text-left ${item.current ? 'bg-blue-50 text-blue-600' : ''
                                }`}
                            >
                              <div className="flex items-center">
                                <span>{item.name}</span>
                              </div>
                              <ChevronRight className="w-4 h-4 text-slate-400" />
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}

                    {/* Footer Section */}
                    <div className="border-t border-slate-100 pt-3 mt-3">
                      <div className="px-4 py-2">
                        <p className="text-xs text-slate-500 mb-2">
                          You're viewing QuickBooks in Business view. Find out more
                        </p>
                        <button className="flex items-center text-sm text-blue-600 hover:text-blue-700 font-medium">
                          <MonitorIcon className="w-4 h-4 mr-2" />
                          Switch to Accountant view
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Transactions Popup Menu */}
              {transactionsMenuOpen && (
                <div className="absolute p-2 -left-5 top-44 mt-2 w-48 bg-black shadow-xl border border-slate-200 rounded-sm z-50 transactions-menu">

                  {/* Menu Items */}
                  <div className="space-y-1 py-1">
                    {/* Transactions Section */}
                    <div className="px-2">
                      <button
                        onClick={() => handleTransactionsItemClick(transactionsMenuItems[0])}
                        className={`flex items-center justify-between w-full px-3 py-1 text-sm text-slate-700 hover:text-blue-400 transition-colors rounded-md ${transactionsMenuItems[0].current ? 'bg-blue-50 text-blue-600' : ''
                          }`}
                      >
                        <div className="flex items-center text-gray-50 hover:text-blue-400">
                          <span>Bank transactions</span>
                        </div>
                      </button>
                    </div>

                    {/* Advanced Account Section */}
                    <div className="px-2">

                      <button
                        onClick={() => handleTransactionsItemClick(transactionsMenuItems[1])}
                        className={`flex items-center justify-between w-full pl-3 pr-3 py-1 text-sm text-slate-700 hover:hover:text-blue-400 transition-colors rounded-md ${transactionsMenuItems[1].current ? 'bg-blue-50 text-blue-600' : ''
                          }`}
                      >
                        <div className="flex items-center text-gray-50 hover:text-blue-400">

                          <span>App transactions</span>
                        </div>
                      </button>
                    </div>

                    {/* Sales Section */}
                    <div className="px-2">
                      <button
                        onClick={() => handleTransactionsItemClick(transactionsMenuItems[2])}
                        className={`flex items-center justify-between w-full pl-3 pr-3 py-1 text-sm text-slate-700 hover:text-blue-400 transition-colors rounded-md ${transactionsMenuItems[2].current ? 'bg-blue-50 text-blue-600' : ''
                          }`}
                      >
                        <div className="flex items-center text-gray-50 hover:text-blue-400">
                          <span>Receipts</span>
                        </div>
                      </button>
                    </div>

                    {/* Expenses Section */}
                    <div className="px-2">
                      <button
                        onClick={() => handleTransactionsItemClick(transactionsMenuItems[3])}
                        className={`flex items-center justify-between w-full pl-3 pr-3 py-1 text-sm text-slate-700 hover:text-blue-400 transition-colors rounded-md ${transactionsMenuItems[3].current ? 'bg-blue-50 text-blue-600' : ''
                          }`}
                      >
                        <div className="flex items-center text-gray-50 hover:text-blue-400">

                          <span>Reconcile</span>
                        </div>
                      </button>
                    </div>

                    {/* Customers & Loads Section */}
                    <div className="px-2">
                      <button
                        onClick={() => handleTransactionsItemClick(transactionsMenuItems[4])}
                        className={`flex items-center justify-between w-full pl-3 pr-3 py-1 text-sm text-slate-700 hover:text-blue-400 transition-colors rounded-md ${transactionsMenuItems[4].current ? 'bg-blue-50 text-blue-600' : ''
                          }`}
                      >
                        <div className="flex items-center text-gray-50 hover:text-blue-400">

                          <span>Rules</span>
                        </div>
                      </button>
                    </div>

                    {/* Reports Section */}
                    <div className="px-2">
                      <button
                        onClick={() => handleTransactionsItemClick(transactionsMenuItems[5])}
                        className={`flex items-center justify-between w-full pl-3 pr-3 py-1 text-sm text-slate-700 hover:text-blue-400 transition-colors rounded-md ${transactionsMenuItems[5].current ? '' : ''
                          }`}
                      >
                        <div className="flex items-center text-gray-50 hover:text-blue-400">

                          <span>Chart of accounts</span>
                        </div>
                      </button>
                    </div>

                  </div>


                </div>
              )}

              {/* User Menu */}
              <div className="relative user-menu">
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center space-x-3 p-2 rounded-sm transition-colors"
                >
                  <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white font-semibold text-sm">
                    {initials}
                  </div>
                </button>

                {userMenuOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-white shadow-xl border border-slate-200 rounded-sm py-2 z-50">
                    <div className="px-4 py-3 border-b border-slate-200">
                      <p className="text-sm font-semibold text-slate-900">{displayName}</p>
                      <p className="text-sm text-slate-500">{currentUser.email}</p>
                    </div>
                    <Link
                      to="/admin/settings"
                      className="flex items-center px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 transition-colors"
                      onClick={() => setUserMenuOpen(false)}
                    >
                      <Settings className="w-4 h-4 mr-3" />
                      Account Settings
                    </Link>
                    <Link
                      to="/admin/company"
                      className="flex items-center px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 transition-colors"
                      onClick={() => setUserMenuOpen(false)}
                    >
                      <Building className="w-4 h-4 mr-3" />
                      Company Profile
                    </Link>
                    <div className="border-t border-slate-200 my-1"></div>
                    <button onClick={handleSignOut} className="flex items-center w-full px-4 py-2 text-sm text-red-600 hover:bg-slate-50 transition-colors">
                      <LogOut className="w-4 h-4 mr-3" />
                      Sign out
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* Main content - Scrollable */}
        <main className="flex-1 overflow-auto">
          <div className="min-h-[calc(100vh-140px)] px-2 py-3 lg:px-4">
            <Outlet />
            {children}
          </div>

          {/* Footer - Fixed at bottom */}
          <footer className="bg-white border-t border-slate-200 py-2 px-6">
            <div className="flex flex-col sm:flex-row justify-between items-center">
              <div className="mb-3 sm:mb-0">
                <p className="text-sm text-slate-600">
                  © {new Date().getFullYear()} FlowBooks Online. All rights reserved.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6">
                <Link
                  to="/privacy"
                  className="text-sm text-slate-600 hover:text-blue-600 transition-colors"
                >
                  Privacy Policy
                </Link>
                <Link
                  to="/terms"
                  className="text-sm text-slate-600 hover:text-blue-600 transition-colors"
                >
                  Terms of Service
                </Link>
                <Link
                  to="/contact"
                  className="text-sm text-slate-600 hover:text-blue-600 transition-colors"
                >
                  Contact Us
                </Link>
              </div>
            </div>
          </footer>
        </main>
      </div>

      {/* Aria AI assistant — floating on every admin screen except its own full page */}
      {location.pathname !== "/admin/aria" && <AriaWidget />}
    </div>
  );
};

// Missing icon components (only the ones that aren't imported from lucide-react)
const Info = ({ className }) => <div className={className}>ℹ️</div>;
const Package = ({ className }) => <div className={className}>📦</div>;
const Paperclip = ({ className }) => <div className={className}>📎</div>;
const Upload = ({ className }) => <div className={className}>📤</div>;

export default DashboardLayout;