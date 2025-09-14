import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useApp } from '../../contexts/AppContext';
import './Layout.css';

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useApp();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => {
    return location.pathname === path ? 'active' : '';
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <div className="navbar-brand">
          <Link to="/dashboard">💰 Finances</Link>
        </div>

        <button
          className="navbar-toggle"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
        >
          ☰
        </button>

        <div className={`navbar-menu ${isMenuOpen ? 'active' : ''}`}>
          <div className="navbar-nav">
            <Link to="/dashboard" className={`nav-link ${isActive('/dashboard')}`}>
              Dashboard
            </Link>
            <Link to="/expenses" className={`nav-link ${isActive('/expenses')}`}>
              Dépenses
            </Link>
            <Link to="/incomes" className={`nav-link ${isActive('/incomes')}`}>
              Revenus
            </Link>
            <Link to="/categories" className={`nav-link ${isActive('/categories')}`}>
              Catégories
            </Link>
          </div>

          <div className="navbar-user">
            <span className="user-greeting">Bonjour, {user?.username}</span>
            
            <div className="navbar-actions">
              <button
                onClick={toggleTheme}
                className="btn btn-sm btn-secondary"
                title="Changer le thème"
              >
                {theme === 'light' ? '🌙' : '☀️'}
              </button>
              
              <Link to="/profile" className="btn btn-sm btn-secondary">
                Profil
              </Link>
              
              <button
                onClick={handleLogout}
                className="btn btn-sm btn-error"
              >
                Déconnexion
              </button>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;