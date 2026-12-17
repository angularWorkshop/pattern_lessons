export function toDecimal(amountCents: number): string {
  return (amountCents / 100).toFixed(2);
}

export function formatAmount(amountCents: number): string {
  return `${toDecimal(amountCents)} USD`;
}
