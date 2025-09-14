import React from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { AppProvider } from './contexts/AppContext'
import { AuthProvider } from './contexts/AuthContext'
import { useAuth } from './hooks/useAuth'

// Composants de layout
import Layout from './components/Layout/Layout'
import ThemeToggle from './components/Common/ThemeToggle'

// Pages d'authentification
import Login from './components/Auth/Login'
import Signup from './components/Auth/Singup'


// Pages principales
import Dashboard from './components/Dashboard/Dashboard'
import ExpenseList from './components/Expenses/ExpenseList'
import IncomeList from './components/Incomes/IncomeList'
import CategoryManager from './components/Categories/CategoryManager'
import IncomeForm from './components/Incomes/IncomeForm'
import ExpenseForm from './components/Expenses/ExpenceForm'
import Profile from './components/User/Profile'

// Composants communs
import LoadingSpinner from './components/Common/LoadingSpinner'

// Composant de route privée
const PrivateRoute = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth();
  
  if (isLoading) {
    return <LoadingSpinner />;
  }
  
  return isAuthenticated ? children : <Navigate to="/login" />;
};

// Composant de route publique
const PublicRoute = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth();
  
  if (isLoading) {
    return <LoadingSpinner />;
  }
  
  return !isAuthenticated ? children : <Navigate to="/dashboard" />;
};

function App() {
  return (
    <AppProvider>
      <AuthProvider>
        <Router>
          <div className="app" data-theme="light">
            <Routes>
              {/* Routes publiques */}
              <Route path="/login" element={
                <PublicRoute>
                  <Login />
                </PublicRoute>
              } />
              <Route path="/signup" element={
                <PublicRoute>
                  <Signup />
                </PublicRoute>
              } />
              
              {/* Routes protégées */}
              <Route path="/" element={
                <PrivateRoute>
                  <Layout />
                </PrivateRoute>
              }>
                <Route index element={<Navigate to="/dashboard" />} />
                <Route path="dashboard" element={<Dashboard />} />
                <Route path="expenses" element={<ExpenseList />} />
                <Route path="incomes" element={<IncomeList />} />
                <Route path="categories" element={<CategoryManager />} />
                <Route path="profile" element={<Profile />} />
              </Route>
              
              {/* Route par défaut */}
              <Route path="*" element={<Navigate to="/dashboard" />} />
            </Routes>
            
            <ThemeToggle />
          </div>
        </Router>
      </AuthProvider>
    </AppProvider>
  )
}

export default App