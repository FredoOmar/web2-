    import { useState, useEffect } from 'react';// eslint-disable-line no-unused-vars
    import { expenseService } from '../services/expenseService';

    export const useExpense = () => {
    const [expenses, setExpenses] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);
    const [pagination, setPagination] = useState({
        page: 1,
        totalPages: 1,
        total: 0
    });

    // Récupérer les dépenses
    const fetchExpenses = async (page = 1, filters = {}) => {
        try {
        setIsLoading(true);
        setError(null);
        
        const response = await expenseService.getExpenses(page, filters);
        
        setExpenses(response.expenses);
        setPagination({
            page: response.page,
            totalPages: response.totalPages,
            total: response.total
        });
        
        return response;
        } catch (err) {
        setError(err.response?.data?.error || 'Erreur lors de la récupération des dépenses');
        throw err;
        } finally {
        setIsLoading(false);
        }
    };

    // Créer une dépense
    const createExpense = async (expenseData) => {
        try {
        setIsLoading(true);
        setError(null);
        
        const response = await expenseService.createExpense(expenseData);
        
        // Ajouter la nouvelle dépense à la liste
        setExpenses(prev => [response.expense, ...prev]);
        
        return response;
        } catch (err) {
        setError(err.response?.data?.error || 'Erreur lors de la création de la dépense');
        throw err;
        } finally {
        setIsLoading(false);
        }
    };

    // Mettre à jour une dépense
    const updateExpense = async (id, expenseData) => {
        try {
        setIsLoading(true);
        setError(null);
        
        const response = await expenseService.updateExpense(id, expenseData);
        
        // Mettre à jour la dépense dans la liste
        setExpenses(prev => prev.map(expense => 
            expense.id === id ? response.expense : expense
        ));
        
        return response;
        } catch (err) {
        setError(err.response?.data?.error || 'Erreur lors de la mise à jour de la dépense');
        throw err;
        } finally {
        setIsLoading(false);
        }
    };

    // Supprimer une dépense
    const deleteExpense = async (id) => {
        try {
        setIsLoading(true);
        setError(null);
        
        await expenseService.deleteExpense(id);
        
        // Supprimer la dépense de la liste
        setExpenses(prev => prev.filter(expense => expense.id !== id));
        
        return { success: true };
        } catch (err) {
        setError(err.response?.data?.error || 'Erreur lors de la suppression de la dépense');
        throw err;
        } finally {
        setIsLoading(false);
        }
    };

    // Récupérer le résumé des dépenses
    const getSummary = async (filters = {}) => {
        try {
        setIsLoading(true);
        setError(null);
        
        const response = await expenseService.getSummary(filters);
        
        return response;
        } catch (err) {
        setError(err.response?.data?.error || 'Erreur lors de la récupération du résumé');
        throw err;
        } finally {
        setIsLoading(false);
        }
    };

    // Récupérer les dépenses par catégorie
    const getByCategory = async (filters = {}) => {
        try {
        setIsLoading(true);
        setError(null);
        
        const response = await expenseService.getByCategory(filters);
        
        return response;
        } catch (err) {
        setError(err.response?.data?.error || 'Erreur lors de la récupération des dépenses par catégorie');
        throw err;
        } finally {
        setIsLoading(false);
        }
    };

    return {
        expenses,
        isLoading,
        error,
        pagination,
        fetchExpenses,
        createExpense,
        updateExpense,
        deleteExpense,
        getSummary,
        getByCategory
    };
    };