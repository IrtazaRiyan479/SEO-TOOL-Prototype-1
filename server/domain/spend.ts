export function spendHardStop(spent: number, cap: number) {
  return spent >= cap;
}

export function spendWarning(spent: number, cap: number) {
  if (cap <= 0) return false;
  return spent / cap >= 0.8;
}
