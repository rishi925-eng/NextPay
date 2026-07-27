export const RATES = {
  INR: { symbol: '₹', rate: 1, name: 'Indian Rupee' },
  USD: { symbol: '$', rate: 0.012, name: 'US Dollar' },
  EUR: { symbol: '€', rate: 0.011, name: 'Euro' },
  GBP: { symbol: '£', rate: 0.0094, name: 'British Pound' }
};

export const formatCurrency = (amountInINR, currency = 'INR') => {
  const curr = RATES[currency] || RATES.INR;
  const converted = Number(amountInINR) * curr.rate;
  return `${curr.symbol}${converted.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}`;
};
