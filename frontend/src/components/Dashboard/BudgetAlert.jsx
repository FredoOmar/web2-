import React from 'react';
import './Dashboard.css';

const BudgetAlert = ({ type, message, category }) => {
  const alertClass = `budget-alert budget-alert-${type}`;
  
  return (
    <div className={alertClass}>
      <div className="alert-icon">
        {type === 'danger' && '⚠️'}
        {type === 'warning' && '⚠️'}
        {type === 'info' && 'ℹ️'}
        {type === 'success' && '✅'}
      </div>
      <div className="alert-content">
        <span className="alert-category">{category}</span>
        <p className="alert-message">{message}</p>
      </div>
    </div>
  );
};

export default BudgetAlert;