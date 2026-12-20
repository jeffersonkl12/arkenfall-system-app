const MAX_INITIALS = 2

export function createInitials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, MAX_INITIALS)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
}
