import { ChevronDown, DollarSign, Download, Filter, Plus } from 'lucide-react'
import React from 'react'

function Dashboard() {

    // sample KPI values (would come from props / API in real app)
  const KPIs = [
    { id: 1, title: "MRR", value: "$36,421", change: "+6.8%", color: "text-green-500" },
    { id: 2, title: "ARR", value: "$437k", change: "+9.2%", color: "text-green-500" },
    { id: 3, title: "Open Invoices", value: "122", change: "-3%", color: "text-orange-400" },
    { id: 4, title: "Days Sales Outstanding", value: "34d", change: "-1d", color: "text-slate-500" },
  ];
  return (
    <>
        <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-2xl font-bold text-slate-800">Enterprise Dashboard</h2>
              <p className="text-sm text-slate-500">High-level finance and sales overview</p>
            </div>

            <div className="flex items-center space-x-3">
              <div className="flex items-center gap-2 bg-white border rounded-sm px-3 py-2 text-sm">
                <Filter className="w-4 h-4 text-slate-500" />
                <span className="text-slate-600">This month</span>
                <ChevronDown className="w-4 h-4 text-slate-500" />
              </div>

              <button className="flex items-center px-4 py-2 bg-white border rounded-sm text-sm hover:bg-slate-50">
                <Download className="w-4 h-4 mr-2" /> Export
              </button>

              <button className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-sm hover:bg-blue-700 text-sm">
                <Plus className="w-4 h-4 mr-2" /> New Invoice
              </button>
            </div>
          </div>

          {/* KPIs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {KPIs.map((k) => (
              <div key={k.id} className="bg-white p-5 rounded-sm border shadow-sm">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-slate-500">{k.title}</p>
                    <p className="text-2xl font-bold text-slate-800 mt-1">{k.value}</p>
                    <div className={`mt-2 text-sm font-medium ${k.color}`}>{k.change}</div>
                  </div>
                  <div className="p-3 rounded-lg bg-slate-50">
                    <DollarSign className="w-6 h-6 text-blue-600" />
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
            {/* Revenue Forecast (large) */}
            <div className="lg:col-span-2 bg-white rounded-sm border p-6 shadow-sm">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-slate-800">Revenue Forecast</h3>
                  <p className="text-sm text-slate-500 mt-1">Projected revenue and variance vs target</p>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="text-sm text-slate-500">Target: <span className="font-semibold text-slate-800">$500k</span></div>
                  <div className="px-3 py-2 bg-slate-50 rounded-lg text-sm">Last 30d</div>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 bg-white rounded-sm border">
                  <p className="text-xs text-slate-500">This month</p>
                  <p className="text-lg font-bold text-slate-800 mt-2">$36,421</p>
                  <p className="text-sm text-green-500 mt-1">+6.8% vs prior</p>
                </div>
                <div className="p-4 bg-white rounded-sm border">
                  <p className="text-xs text-slate-500">QTD</p>
                  <p className="text-lg font-bold text-slate-800 mt-2">$110,234</p>
                  <p className="text-sm text-green-500 mt-1">+9.2% vs target</p>
                </div>
                <div className="p-4 bg-white rounded-sm border">
                  <p className="text-xs text-slate-500">Forecast</p>
                  <p className="text-lg font-bold text-slate-800 mt-2">$476,000</p>
                  <p className="text-sm text-orange-400 mt-1">-4.8% gap to goal</p>
                </div>
              </div>

              <div className="mt-6 h-64 rounded-sm border border-slate-100 bg-gradient-to-b from-white to-slate-50 flex items-center justify-center text-slate-400">Chart placeholder (use Recharts/Chart.js)</div>

              <div className="mt-6 flex items-center justify-between">
                <div className="text-sm text-slate-600">Forecast confidence: <span className="font-semibold text-slate-800">High</span></div>
                <div className="flex items-center space-x-2">
                  <button className="px-3 py-2 bg-white border rounded-sm text-sm">Refresh</button>
                  <button className="px-3 py-2 bg-blue-600 text-white rounded-sm text-sm">Export</button>
                </div>
              </div>
            </div>

            {/* Funnel + Activity (right column) */}
            <div className="space-y-6">
              <div className="bg-white rounded-sm border p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-semibold text-slate-800">Sales Funnel</h4>
                  <div className="text-xs text-slate-500">Last 30 days</div>
                </div>
                <div className="mt-4 space-y-3">
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-3">
                      <div className="w-2 h-2 rounded-full bg-slate-300" />
                      <div>Lead</div>
                    </div>
                    <div className="font-semibold">1,432</div>
                  </div>

                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-3">
                      <div className="w-2 h-2 rounded-full bg-blue-300" />
                      <div>Qualified</div>
                    </div>
                    <div className="font-semibold">842</div>
                  </div>

                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-3">
                      <div className="w-2 h-2 rounded-full bg-green-300" />
                      <div>Proposal</div>
                    </div>
                    <div className="font-semibold">234</div>
                  </div>

                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-3">
                      <div className="w-2 h-2 rounded-full bg-indigo-300" />
                      <div>Closed</div>
                    </div>
                    <div className="font-semibold">98</div>
                  </div>
                </div>

                <div className="mt-4 h-28 rounded-lg bg-slate-50 flex items-center justify-center text-slate-400">Funnel chart</div>
              </div>

              <div className="bg-white rounded-sm border p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-semibold text-slate-800">Recent Activity</h4>
                  <div className="text-xs text-slate-500">Today</div>
                </div>
                <ol className="mt-4 space-y-3">
                  <li className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center text-blue-600">A</div>
                    <div className="flex-1">
                      <div className="text-sm font-medium">Invoice paid</div>
                      <div className="text-xs text-slate-500">Invoice #3245 was paid by Acme Inc. — 2h ago</div>
                    </div>
                  </li>

                  <li className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-full bg-green-50 flex items-center justify-center text-green-600">B</div>
                    <div className="flex-1">
                      <div className="text-sm font-medium">New customer</div>
                      <div className="text-xs text-slate-500">Acquired: Brightside Co — 6h ago</div>
                    </div>
                  </li>

                  <li className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-full bg-orange-50 flex items-center justify-center text-orange-600">C</div>
                    <div className="flex-1">
                      <div className="text-sm font-medium">Overdue invoice</div>
                      <div className="text-xs text-slate-500">Invoice #3210 — 3 days overdue</div>
                    </div>
                  </li>
                </ol>
              </div>
            </div>
          </div>

          {/* Detailed sections */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-8">
            <div className="lg:col-span-2 bg-white rounded-sm border p-6 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h4 className="text-lg font-semibold">Accounts Receivable</h4>
                <div className="text-sm text-slate-500">Updated 2h ago</div>
              </div>

              <div className="overflow-auto">
                <table className="min-w-full text-sm">
                  <thead>
                    <tr className="text-left text-slate-500 border-b">
                      <th className="py-2">Invoice</th>
                      <th className="py-2">Customer</th>
                      <th className="py-2">Due</th>
                      <th className="py-2">Amount</th>
                      <th className="py-2">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b">
                      <td className="py-3">#3245</td>
                      <td className="py-3">Acme Inc.</td>
                      <td className="py-3">2025-11-10</td>
                      <td className="py-3">$4,500.00</td>
                      <td className="py-3 text-green-600">Paid</td>
                    </tr>
                    <tr className="border-b">
                      <td className="py-3">#3240</td>
                      <td className="py-3">Brightside Co</td>
                      <td className="py-3">2025-11-12</td>
                      <td className="py-3">$1,250.00</td>
                      <td className="py-3 text-slate-600">Pending</td>
                    </tr>
                    <tr className="border-b">
                      <td className="py-3">#3210</td>
                      <td className="py-3">Gamma LLC</td>
                      <td className="py-3">2025-11-05</td>
                      <td className="py-3">$3,200.00</td>
                      <td className="py-3 text-orange-500">Overdue</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div className="bg-white rounded-sm border p-6 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h4 className="text-lg font-semibold">Tasks & Alerts</h4>
                <button className="text-sm text-slate-500">Manage</button>
              </div>

              <ul className="space-y-3">
                <li className="flex items-start gap-3">
                  <input type="checkbox" className="mt-1" />
                  <div>
                    <p className="text-sm font-medium">Review overdue invoices</p>
                    <p className="text-xs text-slate-500">Prioritize collections</p>
                  </div>
                </li>

                <li className="flex items-start gap-3">
                  <input type="checkbox" className="mt-1" />
                  <div>
                    <p className="text-sm font-medium">Approve refund request</p>
                    <p className="text-xs text-slate-500">Refund #987</p>
                  </div>
                </li>

                <li className="flex items-start gap-3">
                  <input type="checkbox" className="mt-1" />
                  <div>
                    <p className="text-sm font-medium">Set up automated reminders</p>
                    <p className="text-xs text-slate-500">For invoices 30d</p>
                  </div>
                </li>
              </ul>

              <div className="mt-4 border-t pt-4">
                <h5 className="text-sm font-semibold mb-2">System Health</h5>
                <div className="flex items-center justify-between text-sm text-slate-600">
                  <div>API</div>
                  <div className="text-green-500 font-semibold">Operational</div>
                </div>
                <div className="flex items-center justify-between text-sm text-slate-600 mt-1">
                  <div>Payments</div>
                  <div className="text-green-500 font-semibold">Operational</div>
                </div>
              </div>
            </div>
          </div>

    </>
  )
}

export default Dashboard
