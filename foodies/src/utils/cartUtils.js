export const DELIVERY_FEE = 10;

export function calculateCartTotals(items = []) {
  const subtotal = items.reduce(
    (sum, item) => sum + Number(item.price || 0) * item.quantity,
    0,
  );
  const deliveryFee = subtotal > 0 ? DELIVERY_FEE : 0;
  return {
    subtotal,
    deliveryFee,
    total: subtotal + deliveryFee,
  };
}

export function getCartItemCount(items = []) {
  return items.reduce((count, item) => count + item.quantity, 0);
}