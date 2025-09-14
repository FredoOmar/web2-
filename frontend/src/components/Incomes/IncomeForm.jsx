import React, { useState, useEffect } from 'react';
import { categoryService } from '../../services/categoryService';
import { formatAriary } from '../../utils/formatters';
import './Incomes.css';

const IncomeForm = ({ income, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    amount: '',
    description: '',
    category_id: '',
    date: new Date().toISOString().split('T')[0]
  });
  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    loadCategories();
    
    if (income) {
      setFormData({
        amount: income.amount.toString(),
        description: income.description || '',
        category_id: income.category_id.toString(),
        date: income.date
      });
    }
  }, [income]);

  const loadCategories = async () => {
    try {
      const data = await categoryService.getCategories('income');
      setCategories(data);
      
      if (data.length > 0 && !formData.category_id) {
        setFormData(prev => ({ ...prev, category_id: data[0].id.toString() }));
      }
    } catch (error) {
      console.error('Erreur lors du chargement des catégories:', error);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleAmountChange = (e) => {
    let value = e.target.value.replace(/[^0-9.]/g, '');
    
    if (value.toLowerCase().includes('k')) {
      value = (parseFloat(value) * 1000).toString();
    } else if (value.toLowerCase().includes('m')) {
      value = (parseFloat(value) * 1000000).toString();
    }
    
    setFormData(prev => ({ ...prev, amount: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const submitData = {
        ...formData,
        amount: parseFloat(formData.amount),
        category_id: parseInt(formData.category_id)
      };

      await onSubmit(submitData);
    } catch (error) {
      setError(error.response?.data?.error || 'Erreur lors de la sauvegarde');
    } finally {
      setIsLoading(false);
    }
  };

  const displayAmount = formData.amount ? formatAriary(parseFloat(formData.amount)) : '';

  return (
    <div className="income-form">
      <h3>{income ? 'Modifier le revenu' : 'Nouveau revenu'}</h3>
      
      {error && <div className="alert alert-error">{error}</div>}
      
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="amount">Montant (Ar)</label>
          <input
            type="text"
            id="amount"
            name="amount"
            value={formData.amount}
            onChange={handleAmountChange}
            required
            className="form-input"
            placeholder="Ex: 150000 ou 150k"
          />
          {formData.amount && (
            <div className="amount-preview">
              Aperçu: {displayAmount}
            </div>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="description">Description</label>
          <input
            type="text"
            id="description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            className="form-input"
            placeholder="Description du revenu"
          />
        </div>

        <div className="form-group">
          <label htmlFor="category_id">Catégorie</label>
          <select
            id="category_id"
            name="category_id"
            value={formData.category_id}
            onChange={handleChange}
            required
            className="form-select"
          >
            <option value="">Sélectionner une catégorie</option>
            {categories.map(category => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="date">Date</label>
          <input
            type="date"
            id="date"
            name="date"
            value={formData.date}
            onChange={handleChange}
            required
            className="form-input"
          />
        </div>

        <div className="form-actions">
          <button
            type="button"
            onClick={onCancel}
            className="btn btn-secondary"
          >
            Annuler
          </button>
          <button
            type="submit"
            disabled={isLoading}
            className="btn btn-primary"
          >
            {isLoading ? 'Enregistrement...' : (income ? 'Modifier' : 'Ajouter')}
          </button>
        </div>
      </form>
    </div>
  );
};

export default IncomeForm;