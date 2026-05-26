import { Routes, Route, Navigate } from 'react-router-dom'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import Study from './pages/Study'

function App() {
  const token = localStorage.getItem('token')
  return (
    <div className="min-h-screen bg-gray-950">
      <Routes>
        <Route path="/login" element={token ? <Navigate to="/" /> : <Login />} />
        <Route path="/register" element={token ? <Navigate to="/" /> : <Register />} />
        <Route path="/" element={token ? <Dashboard /> : <Navigate to="/login" />} />
        <Route path="/study/:id" element={token ? <Study /> : <Navigate to="/login" />} />
      </Routes>
    </div>
  )
}

export default App
