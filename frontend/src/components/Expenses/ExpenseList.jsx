import React, { useState, useEffect, useCallback } from 'react';
import { useExpense } from "../../hooks/useExpense";
import ExpenseItem from "./ExpenseItem";
import ExpenseForm from "./ExpenseForm";
import "./Expenses.css";

const ExpenseList = () => {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { getExpenses, deleteExpense, updateExpense } = useExpense();

  // Mémorisez fetchExpenses avec useCallback
  const fetchExpenses = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const expensesData = await getExpenses();
      setExpenses(expensesData);
    } catch (err) {
      setError('Erreur lors du chargement des dépenses');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [getExpenses]);

  // Mémorisez la fonction de suppression
  const handleDeleteExpense = useCallback(async (id) => {
    try {
      await deleteExpense(id);
      await fetchExpenses(); // Rechargez la liste après suppression
    } catch (err) {
      setError('Erreur lors de la suppression');
      console.error(err);
    }
  }, [deleteExpense, fetchExpenses]);

  // Mémorisez la fonction de mise à jour
  const handleUpdateExpense = useCallback(async (id, data) => {
    try {
      await updateExpense(id, data);
      await fetchExpenses(); // Rechargez la liste après mise à jour
    } catch (err) {
      setError('Erreur lors de la mise à jour');
      console.error(err);
    }
  }, [updateExpense, fetchExpenses]);

  // Chargez les dépenses au montage du composant
  useEffect(() => {
    fetchExpenses();
  }, [fetchExpenses]);

  if (loading) return <div className="loading">Chargement...</div>;
  if (error) return <div className="error">{error}</div>;

  return (
    <div className="expense-list">
      <h2>Mes Dépenses</h2>
      <ExpenseForm onExpenseAdded={fetchExpenses} />
      
      {expenses.length === 0 ? (
        <p>Aucune dépense enregistrée</p>
      ) : (
        <div className="expenses-container">
          {expenses.map(expense => (
            <ExpenseItem 
              key={expense.id} 
              expense={expense} 
              onUpdate={handleUpdateExpense}
              onDelete={handleDeleteExpense}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default ExpenseList;