import React, { createContext, useState, useEffect } from 'react';

// Création du contexte
const AuthContext = createContext();

// Provider
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Vérifier l'état de connexion au chargement
  useEffect(() => {
    const checkAuthStatus = () => {
      try {
        const token = localStorage.getItem('token');
        const userData = localStorage.getItem('user');
        
        if (token && userData) {
          setUser(JSON.parse(userData));
        }
      } catch (err) {
        console.error('Error checking auth status:', err);
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      } finally {
        setLoading(false);
      }
    };

    checkAuthStatus();
  }, []);

  // Fonction de connexion
  const login = async (email, password) => {
    try {
      setLoading(true);
      setError('');
      
      // Simulation - à remplacer par un appel API réel
       console.log('Login avec:', email, password);
      
      // Données simulées pour le moment
      const mockUser = { 
        id: 1, 
        email: email,
        name: 'Utilisateur Test'
      };
      
      setUser(mockUser);
      localStorage.setItem('token', 'mock-jwt-token');
      localStorage.setItem('user', JSON.stringify(mockUser));
      
      return mockUser;
      
    } catch (err) {
      const errorMessage = err.message || 'Erreur de connexion';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Fonction d'inscription
  const signup = async (email, password) => {
    try {
      setLoading(true);
      setError('');
      
      // Simulation - à remplacer par un appel API réel
      console.log('Signup avec:', email, password);
      
      // Données simulées pour le moment
      const mockUser = { 
        id: 1, 
        email: email,
        name: 'Nouvel Utilisateur'
      };
      
      setUser(mockUser);
      localStorage.setItem('token', 'mock-jwt-token');
      localStorage.setItem('user', JSON.stringify(mockUser));
      
      return mockUser;
      
    } catch (err) {
      const errorMessage = err.message || "Erreur lors de l'inscription";
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Fonction de déconnexion
  const logout = () => {
    setUser(null);
    setError('');
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  };

  // Valeur du contexte
  const value = {
    user,
    loading,
    error,
    login,
    signup,
    logout,
    setError
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

// Export par défaut
export default AuthContext;