// Only destinations belonging to a known application route may be restored.
export function getSafeReturnPath(value) {
  if (typeof value !== 'string' || !/^\/(?:profile|admin|(?:booking|stays)\/[a-z0-9-]+)\/?(?:[?#]|$)/.test(value) || value.includes('\\') || [...value].some(char => char.charCodeAt(0) < 32)) return '/profile'
  return value
}
