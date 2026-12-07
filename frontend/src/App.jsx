import React from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import DashbaordLayout from './pages/admin/DashbaordLayout'
import Invoices from './pages/admin/Invoices'
import Transactions from './pages/admin/Transactions'
import ComingSoon from './pages/admin/ComingSoon'
import AriaHome from './pages/AriaHome'
import { HOME_PATH, isSignedIn } from './lib/session'


function App() {
  return (
    <>
      <Routes>
        {/* 🧑‍💼 ADMIN ROUTES */}
        <Route path="/admin" element={<DashbaordLayout />}>
          {/* Aria is the home screen; the sample dashboard was removed */}
          <Route index element={<Navigate to={HOME_PATH} replace />} />
          <Route path="invoices" element={<Invoices />} />
          <Route path="chartofaccounts" element={<Transactions />} />
          <Route path="aria" element={<Navigate to={HOME_PATH} replace />} />
          {/* Sidebar items whose screens are not built yet */}
          <Route path="*" element={<ComingSoon />} />
        </Route>
        {/* User Management */}
        <Route path='/register' element={<RegisterPage />} />
        <Route path='/login' element={<LoginPage />} />
        <Route path='/aria' element={<AriaHome />} />
        <Route path='/' element={<Navigate to={isSignedIn() ? HOME_PATH : '/login'} replace />} />
        <Route path='*' element={<Navigate to={isSignedIn() ? HOME_PATH : '/login'} replace />} />
      </Routes>
    </>
  )
}

export default App
