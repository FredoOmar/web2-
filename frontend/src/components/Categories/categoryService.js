import api from './api';

export const categoryService = {
  getCategories: (type) => {
    const params = new URLSearchParams();
    if (type) params.append('type', type);
    
    return api.get(`/categories?${params}`)
      .then(response => response.data);
  },
  
  createCategory: (categoryData) => {
    return api.post('/categories', categoryData)
      .then(response => response.data);
  },
  
  updateCategory: (id, categoryData) => {
    return api.put(`/categories/${id}`, categoryData)
      .then(response => response.data);
  },
  
  deleteCategory: (id) => {
    return api.delete(`/categories/${id}`)
      .then(response => response.data);
  }
};