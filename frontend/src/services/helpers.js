// Fonctions utilitaires pour les services

// Gérer les erreurs d'API
export const handleApiError = (error) => {
  if (error.response) {
    // Le serveur a répondu avec un code d'erreur
    throw new Error(error.response.data.error || 'Erreur serveur');
  } else if (error.request) {
    // La requête a été faite mais aucune réponse n'a été reçue
    throw new Error('Aucune réponse du serveur');
  } else {
    // Une erreur s'est produite lors de la configuration de la requête
    throw new Error('Erreur de configuration de la requête');
  }
};

// Valider les données avant envoi
export const validateData = (data, rules) => {
  const errors = {};
  
  Object.keys(rules).forEach(key => {
    const rule = rules[key];
    const value = data[key];
    
    if (rule.required && (!value && value !== 0)) {
      errors[key] = `${key} est requis`;
    }
    
    if (rule.minLength && value && value.length < rule.minLength) {
      errors[key] = `${key} doit contenir au moins ${rule.minLength} caractères`;
    }
    
    if (rule.maxLength && value && value.length > rule.maxLength) {
      errors[key] = `${key} ne doit pas dépasser ${rule.maxLength} caractères`;
    }
    
    if (rule.minValue && value && value < rule.minValue) {
      errors[key] = `${key} doit être au moins ${rule.minValue}`;
    }
    
    if (rule.maxValue && value && value > rule.maxValue) {
      errors[key] = `${key} ne doit pas dépasser ${rule.maxValue}`;
    }
    
    if (rule.pattern && value && !rule.pattern.test(value)) {
      errors[key] = `${key} a un format invalide`;
    }
  });
  
  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};

// Formater les données pour l'API
export const formatForApi = (data, mappings = {}) => {
  const formatted = { ...data };
  
  // Appliquer les mappings de clés
  Object.keys(mappings).forEach(key => {
    if (formatted[key] !== undefined) {
      formatted[mappings[key]] = formatted[key];
      delete formatted[key];
    }
  });
  
  // Convertir les nombres
  Object.keys(formatted).forEach(key => {
    if (typeof formatted[key] === 'string' && !isNaN(formatted[key]) && formatted[key] !== '') {
      formatted[key] = parseFloat(formatted[key]);
    }
  });
  
  return formatted;
};