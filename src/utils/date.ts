export function localDateKey(date = new Date()) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function mondayOf(date = new Date()) {
  const monday = new Date(date)
  monday.setHours(0, 0, 0, 0)
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7))
  return monday
}

export function weekKey(date = new Date()) {
  return localDateKey(mondayOf(date))
}

export function dateForWeekDay(week: string, day: number) {
  const monday = new Date(`${week}T12:00:00`)
  const offset = day === 0 ? 6 : day - 1
  monday.setDate(monday.getDate() + offset)
  return localDateKey(monday)
}

export function isDateInWeek(dateKey: string, week: string) {
  const start = new Date(`${week}T00:00:00`)
  const end = new Date(start)
  end.setDate(end.getDate() + 7)
  const value = new Date(`${dateKey}T12:00:00`)
  return value >= start && value < end
}
