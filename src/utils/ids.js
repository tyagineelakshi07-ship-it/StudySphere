// Creates a unique id such as "1765350000000-k3j9a2"
export function makeId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}
