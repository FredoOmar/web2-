import api from './api';

// Service pour les revenus
export const incomeService = {
  // Récupérer les revenus
  getIncomes: (page = 1, filters = {}) => {
    const params = new URLSearchParams({ page, ...filters });
    return api.get(`/incomes?${params}`)
      .then(response => response.data);
  },
  
  // Récupérer un revenu spécifique
  getIncome: (id) => {
    return api.get(`/incomes/${id}`)
      .then(response => response.data);
  },
  
  // Créer un revenu
  createIncome: (incomeData) => {
    return api.post('/incomes', incomeData)
      .then(response => response.data);
  },
  
  // Mettre à jour un revenu
  updateIncome: (id, incomeData) => {
    return api.put(`/incomes/${id}`, incomeData)
      .then(response => response.data);
  },
  
  // Supprimer un revenu
  deleteIncome: (id) => {
    return api.delete(`/incomes/${id}`)
      .then(response => response.data);
  },
  
  // Récupérer le résumé des revenus
  getSummary: (filters = {}) => {
    const params = new URLSearchParams(filters);
    return api.get(`/incomes/summary?${params}`)
      .then(response => response.data);
  },
  
  // Récupérer les revenus par catégorie
  getByCategory: (filters = {}) => {
    const params = new URLSearchParams(filters);
    return api.get(`/incomes/by-category?${params}`)
      .then(response => response.data);
  }
};