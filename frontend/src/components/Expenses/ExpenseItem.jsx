import React from 'react';
import { formatAriary, formatDate } from '../../utils/formatters';
import './Expenses.css';

const ExpenseItem = ({ expense, onEdit, onDelete }) => {
  const handleEdit = () => {
    onEdit(expense);
  };

  const handleDelete = () => {
    onDelete(expense.id);
  };

  return (
    <div className="expense-item">
      <div className="expense-info">
        <div className="expense-main">
          <h4 className="expense-description">
            {expense.description || 'Dépense sans description'}
          </h4>
          <span className="expense-category" style={{ color: expense.category_color }}>
            {expense.category_name}
          </span>
        </div>
        
        <div className="expense-details">
          <span className="expense-date">{formatDate(expense.date)}</span>
          <span className="expense-amount">{formatAriary(expense.amount)}</span>
        </div>
      </div>

      <div className="expense-actions">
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

export default ExpenseItem;