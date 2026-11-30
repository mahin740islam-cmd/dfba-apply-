export const BRANCHES = ['Bashabo', 'Siddheshwari']
export const VERSIONS = ['Bangla', 'English']
export const LEVELS = ['HSC', 'SSC']
export const YEARS = [2026, 2027, 2028, 2029, 2030]
// HSC + 2027 -> "HSC 27"
export const batchLabel = (level, year) => (level && year ? `${level} ${String(year).slice(-2)}` : '')
