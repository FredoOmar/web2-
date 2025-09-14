import React, { useState, useEffect } from 'react';
import { useIncome } from '../../hooks/useIncome';
import IncomeItem from './IncomeItem';
import IncomeForm from './IncomeForm';
import { formatAriary } from '../../utils/formatters';
import './Incomes.css';

const IncomeList = () => {
  const { incomes, isLoading, fetchIncomes, createIncome, updateIncome, deleteIncome } = useIncome();
  const [showForm, setShowForm] = useState(false);
  const [editingIncome, setEditingIncome] = useState(null);
  const [filters, setFilters] = useState({
    category_id: '',
    start_date: '',
    end_date: ''
  });
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    fetchIncomes(currentPage, filters);
  }, [currentPage, filters]);

  const handleCreateIncome = async (incomeData) => {
    await createIncome(incomeData);
    setShowForm(false);
  };

  const handleEditIncome = async (incomeData) => {
    await updateIncome(editingIncome.id, incomeData);
    setEditingIncome(null);
  };

  const handleDeleteIncome = async (id) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer ce revenu ?')) {
      await deleteIncome(id);
    }
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
    setCurrentPage(1);
  };

  const totalAmount = incomes.reduce((sum, income) => sum + income.amount, 0);

  if (isLoading && incomes.length === 0) {
    return <div className="loading">Chargement des revenus...</div>;
  }

  return (
    <div className="income-list">
      <div className="income-header">
        <h1>Mes Revenus</h1>
        <button
          onClick={() => setShowForm(true)}
          className="btn btn-primary"
        >
          + Nouveau Revenu
        </button>
      </div>

      {/* Filtres */}
      <div className="filters">
        <div className="filter-group">
          <label>Catégorie</label>
          <select
            name="category_id"
            value={filters.category_id}
            onChange={handleFilterChange}
            className="form-select"
          >
            <option value="">Toutes les catégories</option>
            <option value="9">Salaire</option>
            <option value="10">Freelance</option>
            <option value="11">Investissement</option>
            <option value="12">Cadeau</option>
            <option value="13">Autres revenus</option>
          </select>
        </div>

        <div className="filter-group">
          <label>Date de début</label>
          <input
            type="date"
            name="start_date"
            value={filters.start_date}
            onChange={handleFilterChange}
            className="form-input"
          />
        </div>

        <div className="filter-group">
          <label>Date de fin</label>
          <input
            type="date"
            name="end_date"
            value={filters.end_date}
            onChange={handleFilterChange}
            className="form-input"
          />
        </div>
      </div>

      {/* Résumé */}
      <div className="income-summary">
        <h3>Total: {formatAriary(totalAmount)}</h3>
        <span>{incomes.length} revenu(s)</span>
      </div>

      {/* Formulaire */}
      {(showForm || editingIncome) && (
        <div className="modal-overlay">
          <div className="modal">
            <IncomeForm
              income={editingIncome}
              onSubmit={editingIncome ? handleEditIncome : handleCreateIncome}
              onCancel={() => {
                setShowForm(false);
                setEditingIncome(null);
              }}
            />
          </div>
        </div>
      )}

      {/* Liste des revenus */}
      <div className="incomes-container">
        {incomes.length === 0 ? (
          <div className="empty-state">
            <p>Aucun revenu enregistré</p>
          </div>
        ) : (
          incomes.map(income => (
            <IncomeItem
              key={income.id}
              income={income}
              onEdit={setEditingIncome}
              onDelete={handleDeleteIncome}
            />
          ))
        )}
      </div>

      {/* Pagination */}
      <div className="pagination">
        <button
          onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
          disabled={currentPage === 1}
          className="btn btn-secondary"
        >
          Précédent
        </button>
        
        <span>Page {currentPage}</span>
        
        <button
          onClick={() => setCurrentPage(prev => prev + 1)}
          className="btn btn-secondary"
        >
          Suivant
        </button>
      </div>
    </div>
  );
};

export default IncomeList;