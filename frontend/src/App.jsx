import React from 'react'
import { Route, Routes } from 'react-router-dom'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import Dashboard from './pages/admin/Dashboard'
import DashbaordLayout from './pages/admin/DashbaordLayout'
import Invoices from './pages/admin/Invoices'
import Transactions from './pages/admin/Transactions'
import AriaPage from './pages/admin/AriaPage'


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
        </Route>
        {/* User Management */}
        <Route path='/register' element={<RegisterPage />} />
        <Route path='/login' element={<LoginPage />} />
      </Routes>
    </>
  )
}

export default App
