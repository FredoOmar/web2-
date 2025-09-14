import React from 'react';
import { formatAriary, formatDate } from '../../utils/formatters';
import './Incomes.css';

const IncomeItem = ({ income, onEdit, onDelete }) => {
  const handleEdit = () => {
    onEdit(income);
  };

  const handleDelete = () => {
    onDelete(income.id);
  };

  return (
    <div className="income-item">
      <div className="income-info">
        <div className="income-main">
          <h4 className="income-description">
            {income.description || 'Revenu sans description'}
          </h4>
          <span className="income-category" style={{ color: income.category_color }}>
            {income.category_name}
          </span>
        </div>
        
        <div className="income-details">
          <span className="income-date">{formatDate(income.date)}</span>
          <span className="income-amount">{formatAriary(income.amount)}</span>
        </div>
      </div>

      <div className="income-actions">
        <button
          onClick={handleEdit}
          className="btn btn-sm btn-secondary"
          title="Modifier"
        >
          ✏️
        </button>
        <button
          onClick={handleDelete}
          className="btn btn-sm btn-error"
          title="Supprimer"
        >
          🗑️
        </button>
      </div>
    </div>
  );
};

export default IncomeItem;