// Mirrors the Persevex coursework rule: round 5% commission per line in paise.
// The database RPC is authoritative; this helper is used for arithmetic tests only.
export function calculateLineCommissionPaise(lineSubtotalPaise) {
  if (!Number.isSafeInteger(lineSubtotalPaise) || lineSubtotalPaise < 0) {
    throw new TypeError("Line subtotal must be a non-negative safe integer in paise.");
  }
  return Math.round((lineSubtotalPaise * 5) / 100);
}

export function calculateVendorAmountPaise(lineSubtotalPaise) {
  return lineSubtotalPaise - calculateLineCommissionPaise(lineSubtotalPaise);
}
