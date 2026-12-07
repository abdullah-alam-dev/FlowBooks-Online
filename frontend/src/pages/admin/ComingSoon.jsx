import React from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Sparkles } from 'lucide-react'

// Placeholder for admin screens that are on the roadmap but not built yet.
// The data behind them is already available through the API and Aria.
function ComingSoon({ title }) {
  const location = useLocation()
  const segment = location.pathname.split('/').filter(Boolean).pop() || ''
  const heading = title || segment.charAt(0).toUpperCase() + segment.slice(1)

  return (
    <div className="max-w-xl mx-auto mt-16 text-center bg-white border border-slate-200 rounded-sm p-8">
      <h1 className="text-xl font-semibold text-slate-900">{heading}</h1>
      <p className="mt-3 text-sm text-slate-600">
        This screen is on the roadmap. In the meantime you can ask Aria about it, for example
        "show my unpaid invoices" or "who owes me the most?".
      </p>
      <Link
        to="/admin/aria"
        className="inline-flex items-center mt-6 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-sm hover:bg-blue-700"
      >
        <Sparkles className="w-4 h-4 mr-2" />
        Ask Aria
      </Link>
    </div>
  )
}

export default ComingSoon
