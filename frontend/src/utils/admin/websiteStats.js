export const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
export const reportingTimezone = 'Asia/Taipei'

function counts(value, length) {
  if (!Array.isArray(value) || (length && value.length !== length) || !value.every((n) => Number.isInteger(n) && n >= 0)) throw new Error('Unexpected website statistics response.')
  return value
}

export function normalizeWebsiteStats(raw) {
  if (raw?.site_key !== 'adamtseng' || !Number.isInteger(raw.year) || !Number.isInteger(raw.month) || raw.month < 1 || raw.month > 12 || !raw.pages || typeof raw.pages !== 'object' || Array.isArray(raw.pages) || !raw.pages.total) throw new Error('Unexpected website statistics response.')
  const days = new Date(Date.UTC(raw.year, raw.month, 0)).getUTCDate()
  const pages = Object.fromEntries(Object.entries(raw.pages).map(([path, page]) => {
    if (!page || !Number.isInteger(page.yearly) || page.yearly < 0) throw new Error('Unexpected website statistics response.')
    const daily = counts(page.daily)
    if (daily.length > days) throw new Error('Unexpected website statistics response.')
    return [path, { yearly: page.yearly, monthly: counts(page.monthly, 12), daily }]
  }))
  return { year: raw.year, month: raw.month, pages }
}

export function todayInReportingTimezone(now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-US', { timeZone: reportingTimezone, year: 'numeric', month: 'numeric', day: 'numeric' }).formatToParts(now)
  const value = Object.fromEntries(parts.map((part) => [part.type, Number(part.value)]))
  return { year: value.year, month: value.month, day: value.day }
}

export function observedCounts(stats, today, period) {
  const values = stats.pages.total[period]
  if (stats.year > today.year || (stats.year === today.year && stats.month > today.month)) return []
  if (period === 'monthly') return values.map((value, index) => stats.year === today.year && index + 1 > today.month ? null : value)
  if (stats.year === today.year && stats.month === today.month) return values.slice(0, today.day)
  return values
}

export function pagePerformance(stats, period) {
  const index = stats.month - 1
  const total = period === 'yearly' ? stats.pages.total.yearly : stats.pages.total.monthly[index]
  return Object.entries(stats.pages).filter(([path]) => path !== 'total').map(([path, page]) => {
    const views = period === 'yearly' ? page.yearly : page.monthly[index]
    return { path, views, percent: total ? Math.min(100, views / total * 100) : 0 }
  }).sort((a, b) => b.views - a.views || a.path.localeCompare(b.path))
}
