    import React, { useState } from 'react';
    import { useAuth } from '../../hooks/useAuth';
    import './Auth.css';

    const Signup = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const { signup, loading, error } = useAuth();

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (password !== confirmPassword) {
        alert('Les mots de passe ne correspondent pas');
        return;
        }
        try {
        await signup(email, password);
        } catch (err) {
        console.error('Erreur lors de l\'inscription:', err);
        }
    };

    return (
        <div className="auth-container">
        <form onSubmit={handleSubmit} className="auth-form">
            <h2>Créer un compte</h2>
            {error && <div className="error">{error}</div>}
            <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            />
            <input
            type="password"
            placeholder="Mot de passe"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            />
            <input
            type="password"
            placeholder="Confirmer le mot de passe"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
            />
            <button type="submit" disabled={loading}>
            {loading ? 'Création...' : 'Créer un compte'}
            </button>
        </form>
        </div>
    );
    };

    export default Signup;