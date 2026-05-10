const pricing = {
  'Compute VM': 3000, // ₹ per month
  Storage: 500,
  Database: 4000,
  Network: 1000,
};

export const calculateCost = (resourceType, usageEstimate, duration) => {
  if (!resourceType || !usageEstimate || !duration) return 0;
  const base = pricing[resourceType] || 0;
  return Math.round(base * (usageEstimate / 100) * duration);
};

export const getCostCategory = (cost) => {
  if (cost > 7000) return 'High';
  if (cost >= 2000) return 'Medium';
  return 'Low';
};