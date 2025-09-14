// src/contexts/AppContext.jsx
import { createContext, useContext } from 'react'; // eslint-disable-line no-unused-vars

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  // Votre logique ici
  const value = {
    // vos valeurs
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
};

// Export séparé pour le hook
// export const useApp = () => useContext(AppContext);