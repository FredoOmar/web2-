import React, { useState, useEffect } from 'react';
import { categoryService } from '../../services/categoryService';
import './CategoryManager.css';

const CategoryManager = () => {
  const [categories, setCategories] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    type: 'expense',
    color: '#4361ee'
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      const data = await categoryService.getCategories();
      setCategories(data);
    } catch (error) {
      console.error('Erreur lors du chargement des catégories:', error);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      if (editingCategory) {
        await categoryService.updateCategory(editingCategory.id, formData);
      } else {
        await categoryService.createCategory(formData);
      }

      setShowForm(false);
      setEditingCategory(null);
      setFormData({ name: '', type: 'expense', color: '#4361ee' });
      loadCategories();
    } catch (error) {
      setError(error.response?.data?.error || 'Erreur lors de la sauvegarde');
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = (category) => {
    setEditingCategory(category);
    setFormData({
      name: category.name,
      type: category.type,
      color: category.color
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer cette catégorie ?')) {
      try {
        await categoryService.deleteCategory(id);
        loadCategories();
      } catch (error) {
        setError(error.response?.data?.error || 'Erreur lors de la suppression');
      }
    }
  };

  const expenseCategories = categories.filter(cat => cat.type === 'expense');
  const incomeCategories = categories.filter(cat => cat.type === 'income');

  return (
    <div className="category-manager">
      <div className="category-header">
        <h1>Gestion des Catégories</h1>
        <button
          onClick={() => setShowForm(true)}
          className="btn btn-primary"
        >
          + Nouvelle Catégorie
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {/* Formulaire */}
      {showForm && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="category-form">
              <h3>{editingCategory ? 'Modifier la catégorie' : 'Nouvelle catégorie'}</h3>
              
              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <label htmlFor="name">Nom</label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    className="form-input"
                    placeholder="Nom de la catégorie"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="type">Type</label>
                  <select
                    id="type"
                    name="type"
                    value={formData.type}
                    onChange={handleChange}
                    required
                    className="form-select"
                  >
                    <option value="expense">Dépense</option>
                    <option value="income">Revenu</option>
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="color">Couleur</label>
                  <div className="color-input">
                    <input
                      type="color"
                      id="color"
                      name="color"
                      value={formData.color}
                      onChange={handleChange}
                      className="form-color"
                    />
                    <span className="color-value">{formData.color}</span>
                  </div>
                </div>

                <div className="form-actions">
                  <button
                    type="button"
                    onClick={() => {
                      setShowForm(false);
                      setEditingCategory(null);
                      setFormData({ name: '', type: 'expense', color: '#4361ee' });
                    }}
                    className="btn btn-secondary"
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="btn btn-primary"
                  >
                    {isLoading ? 'Enregistrement...' : (editingCategory ? 'Modifier' : 'Ajouter')}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Liste des catégories */}
      <div className="categories-grid">
        <div className="category-section">
          <h2>Catégories de Dépenses</h2>
          <div className="categories-list">
            {expenseCategories.map(category => (
              <div key={category.id} className="category-item">
                <div className="category-color" style={{ backgroundColor: category.color }}></div>
                <span className="category-name">{category.name}</span>
                {category.user_id && (
                  <div className="category-actions">
                    <button
                      onClick={() => handleEdit(category)}
                      className="btn btn-sm btn-secondary"
                      title="Modifier"
                    >
                      ✏️
                    </button>
                    <button
                      onClick={() => handleDelete(category.id)}
                      className="btn btn-sm btn-error"
                      title="Supprimer"
                    >
                      🗑️
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="category-section">
          <h2>Catégories de Revenus</h2>
          <div className="categories-list">
            {incomeCategories.map(category => (
              <div key={category.id} className="category-item">
                <div className="category-color" style={{ backgroundColor: category.color }}></div>
                <span className="category-name">{category.name}</span>
                {category.user_id && (
                  <div className="category-actions">
                    <button
                      onClick={() => handleEdit(category)}
                      className="btn btn-sm btn-secondary"
                      title="Modifier"
                    >
                      ✏️
                    </button>
                    <button
                      onClick={() => handleDelete(category.id)}
                      className="btn btn-sm btn-error"
                      title="Supprimer"
                    >
                      🗑️
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="category-note">
        <p>ℹ️ Les catégories par défaut (sans boutons d'action) ne peuvent pas être modifiées ou supprimées.</p>
      </div>
    </div>
  );
};

export default CategoryManager;