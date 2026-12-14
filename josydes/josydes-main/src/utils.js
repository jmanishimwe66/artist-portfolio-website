export const priceRwf = (price) =>
  price && typeof price === 'object' ? Number(price.rwf || 0) : Number(price || 0);

export const money = (price) => {
  const val = priceRwf(price);
  return val === 0 ? 'Free' : 'FRw ' + Math.round(val).toLocaleString('en-US');
};
