    import React, { useState, useEffect } from 'react';
    import { expenseService } from '../../services/expenseService';
    import { incomeService } from '../../services/incomeService';
    import BudgetAlert from './BudgetAlert';
    import MonthlySummary from './MonthlySummary';
    import ExpenseChart from './ExpenseChart';
    import { formatAriary } from '../../utils/formatters';
    import './Dashboard.css';

    const Dashboard = () => {
    const [stats, setStats] = useState({
        totalIncome: 0,
        totalExpense: 0,
        balance: 0
    });
    const [isLoading, setIsLoading] = useState(true);
    const [alerts, setAlerts] = useState([]);

    useEffect(() => {
        loadDashboardData();
    }, []);

    const loadDashboardData = async () => {
        try {
        setIsLoading(true);
        
        const currentDate = new Date();
        const firstDay = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1)
            .toISOString().split('T')[0];
        const lastDay = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0)
            .toISOString().split('T')[0];

        const [incomeSummary, expenseSummary, budgetAlerts] = await Promise.all([
            incomeService.getSummary({ start_date: firstDay, end_date: lastDay }),
            expenseService.getSummary({ start_date: firstDay, end_date: lastDay }),
            fetchBudgetAlerts()
        ]);

        setStats({
            totalIncome: incomeSummary.total_amount || 0,
            totalExpense: expenseSummary.total_amount || 0,
            balance: (incomeSummary.total_amount || 0) - (expenseSummary.total_amount || 0)
        });

        setAlerts(budgetAlerts);
        } catch (error) {
        console.error('Erreur lors du chargement du dashboard:', error);
        } finally {
        setIsLoading(false);
        }
    };

    const fetchBudgetAlerts = async () => {
        // Simulation d'alertes - à remplacer par un appel API réel
        return [
        {
            type: 'warning',
            message: 'Vous avez dépensé 75% de votre budget nourriture ce mois-ci',
            category: 'Nourriture'
        },
        {
            type: 'info', 
            message: 'Votre solde est positif ce mois-ci',
            category: 'Général'
        }
        ];
    };

    if (isLoading) {
        return <div className="loading">Chargement du dashboard...</div>;
    }

    return (
        <div className="dashboard">
        <h1>Tableau de Bord</h1>
        
        {/* Alertes de budget */}
        {alerts.length > 0 && (
            <div className="alerts-section">
            <h2>Alertes</h2>
            {alerts.map((alert, index) => (
                <BudgetAlert
                key={index}
                type={alert.type}
                message={alert.message}
                category={alert.category}
                />
            ))}
            </div>
        )}
        
        {/* Statistiques principales */}
        <div className="stats-grid">
            <div className="stat-card income">
            <h3>Revenus</h3>
            <div className="stat-amount">{formatAriary(stats.totalIncome)}</div>
            </div>
            
            <div className="stat-card expense">
            <h3>Dépenses</h3>
            <div className="stat-amount">{formatAriary(stats.totalExpense)}</div>
            </div>
            
            <div className={`stat-card balance ${stats.balance >= 0 ? 'positive' : 'negative'}`}>
            <h3>Solde</h3>
            <div className="stat-amount">{formatAriary(stats.balance)}</div>
            </div>
        </div>
        
        {/* Graphique et résumé */}
        <div className="dashboard-content">
            <div className="chart-section">
            <h2>Répartition des Dépenses</h2>
            <ExpenseChart />
            </div>
            
            <div className="summary-section">
            <h2>Résumé Mensuel</h2>
            <MonthlySummary />
            </div>
        </div>
        </div>
    );
    };

    export default Dashboard;