// Only destinations belonging to a known protected route may be restored.
export function getSafeReturnPath(value) {
  if (typeof value !== 'string' || !/^\/profile\/?(?:[?#]|$)/.test(value) || value.includes('\\') || [...value].some(char => char.charCodeAt(0) < 32)) return '/profile'
  return value
}
