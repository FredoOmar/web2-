import api from './api';

// Service pour les dépenses
export const expenseService = {
  // Récupérer les dépenses
  getExpenses: (page = 1, filters = {}) => {
    const params = new URLSearchParams({ page, ...filters });
    return api.get(`/expenses?${params}`)
      .then(response => response.data);
  },
  
  // Récupérer une dépense spécifique
  getExpense: (id) => {
    return api.get(`/expenses/${id}`)
      .then(response => response.data);
  },
  
  // Créer une dépense
  createExpense: (expenseData) => {
    return api.post('/expenses', expenseData)
      .then(response => response.data);
  },
  
  // Mettre à jour une dépense
  updateExpense: (id, expenseData) => {
    return api.put(`/expenses/${id}`, expenseData)
      .then(response => response.data);
  },
  
  // Supprimer une dépense
  deleteExpense: (id) => {
    return api.delete(`/expenses/${id}`)
      .then(response => response.data);
  },
  
  // Récupérer le résumé des dépenses
  getSummary: (filters = {}) => {
    const params = new URLSearchParams(filters);
    return api.get(`/expenses/summary?${params}`)
      .then(response => response.data);
  },
  
  // Récupérer les dépenses par catégorie
  getByCategory: (filters = {}) => {
    const params = new URLSearchParams(filters);
    return api.get(`/expenses/by-category?${params}`)
      .then(response => response.data);
  }
};