import React from 'react';
import { formatAriary } from '../../utils/formatters';

const MonthlySummary = () => {
  // Données simulées pour le résumé
  const summaryData = [
    { category: 'Revenus totaux', amount: 500000, type: 'income' },
    { category: 'Dépenses totales', amount: 300000, type: 'expense' },
    { category: 'Économies', amount: 200000, type: 'saving' }
  ];

  return (
    <div className="monthly-summary">
      {summaryData.map((item, index) => (
        <div key={index} className="summary-item">
          <span className="summary-category">{item.category}</span>
          <span className={`summary-amount ${item.type}`}>
            {formatAriary(item.amount)}
          </span>
        </div>
      ))}
    </div>
  );
};

export default MonthlySummary;