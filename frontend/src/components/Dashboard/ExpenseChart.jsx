import React from 'react';

const ExpenseChart = () => {
  // Données simulées pour le graphique
  const chartData = [
    { name: 'Nourriture', value: 150000, color: '#4cc9f0' },
    { name: 'Transport', value: 50000, color: '#f72585' },
    { name: 'Logement', value: 200000, color: '#7209b7' },
    { name: 'Loisirs', value: 75000, color: '#4361ee' },
    { name: 'Autres', value: 25000, color: '#f77f00' }
  ];

  const total = chartData.reduce((sum, item) => sum + item.value, 0);

  return (
    <div className="expense-chart">
      <div className="chart-bars">
        {chartData.map((item, index) => {
          const percentage = total > 0 ? (item.value / total) * 100 : 0;
          return (
            <div key={index} className="chart-item">
              <div className="bar-container">
                <div
                  className="bar"
                  style={{
                    height: `${percentage}%`,
                    backgroundColor: item.color
                  }}
                ></div>
              </div>
              <span className="category-name">{item.name}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ExpenseChart;