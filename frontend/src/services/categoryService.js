import api from './api';

// Service pour les catégories
export const categoryService = {
  // Récupérer les catégories
  getCategories: (type) => {
    const params = new URLSearchParams();
    if (type) params.append('type', type);
    
    return api.get(`/categories?${params}`)
      .then(response => response.data);
  },
  
  // Créer une catégorie
  createCategory: (categoryData) => {
    return api.post('/categories', categoryData)
      .then(response => response.data);
  },
  
  // Mettre à jour une catégorie
  updateCategory: (id, categoryData) => {
    return api.put(`/categories/${id}`, categoryData)
      .then(response => response.data);
  },
  
  // Supprimer une catégorie
  deleteCategory: (id) => {
    return api.delete(`/categories/${id}`)
      .then(response => response.data);
  }
};