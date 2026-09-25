// Dependencies
import { Routes, Route } from 'react-router-dom'

// Pages
import SignupPage from './pages/SignupPage'
import LoginPage from './pages/LoginPage'
import AccountRecovery from './pages/AccountRecovery'
import UpdatePassword from './pages/UpdatePassword'

function App() {
  return (
    <div>
      <Routes>
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/account_recovery" element={<AccountRecovery />} />
        <Route path="/update_password" element={<UpdatePassword />} />
      </Routes>
    </div>
  )
}

export default App
