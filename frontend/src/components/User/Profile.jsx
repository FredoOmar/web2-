    import React, { useState, useEffect } from 'react';
    import { useAuth } from '../../hooks/useAuth';
    import { useApp } from '../../contexts/AppContext';
    import { authService } from '../../services/authService';
    import './Profile.css';

    const Profile = () => {
    const { user, updateProfile } = useAuth();
    const { theme, currency, changeCurrency } = useApp();
    const [formData, setFormData] = useState({
        username: '',
        email: '',
        currency: 'MGA',
        theme: 'light'
    });
    const [passwordData, setPasswordData] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    });
    const [isLoading, setIsLoading] = useState(false);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [activeTab, setActiveTab] = useState('profile');

    useEffect(() => {
        if (user) {
        setFormData({
            username: user.username || '',
            email: user.email || '',
            currency: currency,
            theme: theme
        });
        }
    }, [user, currency, theme]);

    const handleProfileChange = (e) => {
        setFormData({
        ...formData,
        [e.target.name]: e.target.value
        });
    };

    const handlePasswordChange = (e) => {
        setPasswordData({
        ...passwordData,
        [e.target.name]: e.target.value
        });
    };

    const handleProfileSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');
        setMessage('');

        try {
        const result = await updateProfile(formData);
        
        if (result.success) {
            setMessage('Profil mis à jour avec succès');
            changeCurrency(formData.currency);
        } else {
            setError(result.error);
        }
        } catch (error) { // eslint-disable-line no-unused-vars
        setError('Erreur lors de la mise à jour du profil');
        } finally {
        setIsLoading(false);
        }
    };

    const handlePasswordSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');
        setMessage('');

        if (passwordData.newPassword !== passwordData.confirmPassword) {
        setError('Les mots de passe ne correspondent pas');
        setIsLoading(false);
        return;
        }

        if (passwordData.newPassword.length < 6) {
        setError('Le nouveau mot de passe doit contenir au moins 6 caractères');
        setIsLoading(false);
        return;
        }

        try {
        await authService.changePassword(
            passwordData.currentPassword,
            passwordData.newPassword
        );
        
        setMessage('Mot de passe mis à jour avec succès');
        setPasswordData({
            currentPassword: '',
            newPassword: '',
            confirmPassword: ''
        });
        } catch (error) {
        setError(error.response?.data?.error || 'Erreur lors du changement de mot de passe');
        } finally {
        setIsLoading(false);
        }
    };

    return (
        <div className="profile">
        <h1>Mon Profil</h1>

        <div className="profile-tabs">
            <button
            className={`tab ${activeTab === 'profile' ? 'active' : ''}`}
            onClick={() => setActiveTab('profile')}
            >
            Informations personnelles
            </button>
            <button
            className={`tab ${activeTab === 'password' ? 'active' : ''}`}
            onClick={() => setActiveTab('password')}
            >
            Changer le mot de passe
            </button>
        </div>

        {message && <div className="alert alert-success">{message}</div>}
        {error && <div className="alert alert-error">{error}</div>}

        {activeTab === 'profile' && (
            <div className="profile-section">
            <form onSubmit={handleProfileSubmit} className="profile-form">
                <div className="form-group">
                <label htmlFor="username">Nom d'utilisateur</label>
                <input
                    type="text"
                    id="username"
                    name="username"
                    value={formData.username}
                    onChange={handleProfileChange}
                    required
                    className="form-input"
                />
                </div>

                <div className="form-group">
                <label htmlFor="email">Email</label>
                <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleProfileChange}
                    required
                    className="form-input"
                />
                </div>

                <div className="form-group">
                <label htmlFor="currency">Devise</label>
                <select
                    id="currency"
                    name="currency"
                    value={formData.currency}
                    onChange={handleProfileChange}
                    className="form-select"
                >
                    <option value="MGA">Ariary Malgache (MGA)</option>
                    <option value="EUR">Euro (EUR)</option>
                    <option value="USD">Dollar US (USD)</option>
                </select>
                </div>

                <div className="form-group">
                <label htmlFor="theme">Thème</label>
                <select
                    id="theme"
                    name="theme"
                    value={formData.theme}
                    onChange={handleProfileChange}
                    className="form-select"
                >
                    <option value="light">Clair</option>
                    <option value="dark">Sombre</option>
                </select>
                </div>

                <button
                type="submit"
                disabled={isLoading}
                className="btn btn-primary"
                >
                {isLoading ? 'Enregistrement...' : 'Mettre à jour'}
                </button>
            </form>
            </div>
        )}

        {activeTab === 'password' && (
            <div className="profile-section">
            <form onSubmit={handlePasswordSubmit} className="profile-form">
                <div className="form-group">
                <label htmlFor="currentPassword">Mot de passe actuel</label>
                <input
                    type="password"
                    id="currentPassword"
                    name="currentPassword"
                    value={passwordData.currentPassword}
                    onChange={handlePasswordChange}
                    required
                    className="form-input"
                />
                </div>

                <div className="form-group">
                <label htmlFor="newPassword">Nouveau mot de passe</label>
                <input
                    type="password"
                    id="newPassword"
                    name="newPassword"
                    value={passwordData.newPassword}
                    onChange={handlePasswordChange}
                    required
                    className="form-input"
                    minLength="6"
                />
                </div>

                <div className="form-group">
                <label htmlFor="confirmPassword">Confirmer le nouveau mot de passe</label>
                <input
                    type="password"
                    id="confirmPassword"
                    name="confirmPassword"
                    value={passwordData.confirmPassword}
                    onChange={handlePasswordChange}
                    required
                    className="form-input"
                    minLength="6"
                />
                </div>

                <button
                type="submit"
                disabled={isLoading}
                className="btn btn-primary"
                >
                {isLoading ? 'Enregistrement...' : 'Changer le mot de passe'}
                </button>
            </form>
            </div>
        )}
        </div>
    );
    };

    export default Profile;