// Fonction pour formater les montants en Ariary
function formatCurrency(amount) {
  if (amount === null || amount === undefined) return '0 Ar';
  
  const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
  
  if (numAmount >= 1000000) {
    return (numAmount / 1000000).toFixed(1).replace(/\.0$/, '') + 'M Ar';
  } else if (numAmount >= 1000) {
    return (numAmount / 1000).toFixed(1).replace(/\.0$/, '') + 'k Ar';
  }
  return `${numAmount} Ar`;
}

// Fonction pour parser les montants formatés
function parseFormattedCurrency(formattedAmount) {
  if (!formattedAmount) return 0;
  
  if (formattedAmount.includes('M')) {
    return parseFloat(formattedAmount.replace('M Ar', '').replace('M', '')) * 1000000;
  } else if (formattedAmount.includes('k')) {
    return parseFloat(formattedAmount.replace('k Ar', '').replace('k', '')) * 1000;
  }
  return parseFloat(formattedAmount.replace(' Ar', ''));
}

// Validation d'email
function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

// Générer une couleur aléatoire
function getRandomColor() {
  const colors = [
    '#4361ee', '#3a0ca3', '#7209b7', '#f72585', 
    '#4cc9f0', '#4895ef', '#560bad', '#f77f00',
    '#4ade80', '#a855f7', '#f97316', '#ec4899',
    '#06d6a0', '#ef476f', '#118ab2', '#073b4c'
  ];
  return colors[Math.floor(Math.random() * colors.length)];
}

// Formater la date
function formatDate(dateString) {
  const options = { year: 'numeric', month: 'short', day: 'numeric' };
  return new Date(dateString).toLocaleDateString('fr-FR', options);
}

// Obtenir les dates du mois en cours
function getCurrentMonthDates() {
  const currentDate = new Date();
  const firstDay = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1)
    .toISOString().split('T')[0];
  const lastDay = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0)
    .toISOString().split('T')[0];
  
  return { firstDay, lastDay };
}

// Obtenir la période en fonction d'un sélecteur
function getDateRange(period) {
  const currentDate = new Date();
  let firstDay, lastDay;
  
  switch (period) {
    case 'week':
      const dayOfWeek = currentDate.getDay();
      const diff = currentDate.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1);
      firstDay = new Date(currentDate.setDate(diff)).toISOString().split('T')[0];
      lastDay = new Date(currentDate.setDate(diff + 6)).toISOString().split('T')[0];
      break;
    case 'month':
      firstDay = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1)
        .toISOString().split('T')[0];
      lastDay = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0)
        .toISOString().split('T')[0];
      break;
    case 'quarter':
      const quarter = Math.floor(currentDate.getMonth() / 3);
      firstDay = new Date(currentDate.getFullYear(), quarter * 3, 1)
        .toISOString().split('T')[0];
      lastDay = new Date(currentDate.getFullYear(), quarter * 3 + 3, 0)
        .toISOString().split('T')[0];
      break;
    case 'year':
      firstDay = new Date(currentDate.getFullYear(), 0, 1)
        .toISOString().split('T')[0];
      lastDay = new Date(currentDate.getFullYear(), 11, 31)
        .toISOString().split('T')[0];
      break;
    default:
      // Par défaut, le mois en cours
      firstDay = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1)
        .toISOString().split('T')[0];
      lastDay = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0)
        .toISOString().split('T')[0];
  }
  
  return { firstDay, lastDay };
}

module.exports = {
  formatCurrency,
  parseFormattedCurrency,
  isValidEmail,
  getRandomColor,
  formatDate,
  getCurrentMonthDates,
  getDateRange
};