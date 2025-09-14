import React from 'react';
import { useApp } from '../../contexts/AppContext';

const ThemeToggle = () => {
  const { theme, toggleTheme } = useApp();
  
  return (
    <button className="theme-toggle" onClick={toggleTheme}>
      {theme === 'light' ? '🌙' : '☀️'}
    </button>
  );
};

export default ThemeToggle;