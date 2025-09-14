    export const formatAriary = (amount) => {
    if (!amount && amount !== 0) return '0 Ar';
    
    const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
    
    if (numAmount >= 1000000) {
        return (numAmount / 1000000).toFixed(1).replace(/\.0$/, '') + 'M Ar';
    } else if (numAmount >= 1000) {
        return (numAmount / 1000).toFixed(1).replace(/\.0$/, '') + 'k Ar';
    }
    return `${numAmount} Ar`;
    };

    export const parseFormattedAriary = (formattedAmount) => {
    if (!formattedAmount) return 0;
    
    if (formattedAmount.includes('M')) {
        return parseFloat(formattedAmount.replace('M Ar', '').replace('M', '')) * 1000000;
    } else if (formattedAmount.includes('k')) {
        return parseFloat(formattedAmount.replace('k Ar', '').replace('k', '')) * 1000;
    }
    return parseFloat(formattedAmount.replace(' Ar', ''));
    };

    export const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('fr-FR', options);
    };

    export const formatDateForInput = (dateString) => {
    if (!dateString) return '';
    
    const date = new Date(dateString);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    
    return `${year}-${month}-${day}`;
    };