import React from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import Dashboard from './pages/admin/Dashboard'
import DashbaordLayout from './pages/admin/DashbaordLayout'
import Invoices from './pages/admin/Invoices'
import Transactions from './pages/admin/Transactions'
import AriaPage from './pages/admin/AriaPage'
import ComingSoon from './pages/admin/ComingSoon'


function App() {
  return (
    <>
      <Routes>
        {/* 🧑‍💼 ADMIN ROUTES */}
        <Route path="/admin" element={<DashbaordLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="invoices" element={<Invoices />} />
          <Route path="chartofaccounts" element={<Transactions />} />
          <Route path="aria" element={<AriaPage />} />
          {/* Sidebar items whose screens are not built yet */}
          <Route path="*" element={<ComingSoon />} />
        </Route>
        {/* User Management */}
        <Route path='/register' element={<RegisterPage />} />
        <Route path='/login' element={<LoginPage />} />
        <Route path='/' element={<Navigate to='/login' replace />} />
        <Route path='*' element={<Navigate to='/login' replace />} />
      </Routes>
    </>
  )
}

export default App
