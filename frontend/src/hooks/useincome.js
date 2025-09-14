    import { useState, useEffect } from 'react'; // eslint-disable-line no-unused-vars
    import { incomeService } from '../services/incomeService';
    
    export const useIncome = () => {
    const [incomes, setIncomes] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);
    const [pagination, setPagination] = useState({
        page: 1,
        totalPages: 1,
        total: 0
    });

    const fetchIncomes = async (page = 1, filters = {}) => {
        try {
        setIsLoading(true);
        setError(null);
        
        const response = await incomeService.getIncomes(page, filters);
        
        setIncomes(response.incomes);
        setPagination({
            page: response.page,
            totalPages: response.totalPages,
            total: response.total
        });
        
        return response;
        } catch (err) {
        setError(err.response?.data?.error || 'Erreur lors de la récupération des revenus');
        throw err;
        } finally {
        setIsLoading(false);
        }
    };

    const createIncome = async (incomeData) => {
        try {
        setIsLoading(true);
        setError(null);
        
        const response = await incomeService.createIncome(incomeData);
        
        setIncomes(prev => [response.income, ...prev]);
        
        return response;
        } catch (err) {
        setError(err.response?.data?.error || 'Erreur lors de la création du revenu');
        throw err;
        } finally {
        setIsLoading(false);
        }
    };

    const updateIncome = async (id, incomeData) => {
        try {
        setIsLoading(true);
        setError(null);
        
        const response = await incomeService.updateIncome(id, incomeData);
        
        setIncomes(prev => prev.map(income => 
            income.id === id ? response.income : income
        ));
        
        return response;
        } catch (err) {
        setError(err.response?.data?.error || 'Erreur lors de la mise à jour du revenu');
        throw err;
        } finally {
        setIsLoading(false);
        }
    };

    const deleteIncome = async (id) => {
        try {
        setIsLoading(true);
        setError(null);
        
        await incomeService.deleteIncome(id);
        
        setIncomes(prev => prev.filter(income => income.id !== id));
        
        return { success: true };
        } catch (err) {
        setError(err.response?.data?.error || 'Erreur lors de la suppression du revenu');
        throw err;
        } finally {
        setIsLoading(false);
        }
    };

    const getSummary = async (filters = {}) => {
        try {
        setIsLoading(true);
        setError(null);
        
        const response = await incomeService.getSummary(filters);
        
        return response;
        } catch (err) {
        setError(err.response?.data?.error || 'Erreur lors de la récupération du résumé');
        throw err;
        } finally {
        setIsLoading(false);
        }
    };

    const getByCategory = async (filters = {}) => {
        try {
        setIsLoading(true);
        setError(null);
        
        const response = await incomeService.getByCategory(filters);
        
        return response;
        } catch (err) {
        setError(err.response?.data?.error || 'Erreur lors de la récupération des revenus par catégorie');
        throw err;
        } finally {
        setIsLoading(false);
        }
    };

    return {
        incomes,
        isLoading,
        error,
        pagination,
        fetchIncomes,
        createIncome,
        updateIncome,
        deleteIncome,
        getSummary,
        getByCategory
    };
    };