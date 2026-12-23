import type { TimeSlot } from './api/client'

/** A slot as date and times, in the clubhouse's time zone and not the visitor's. */
export function formatSlot(slot: TimeSlot, timeZone: string): string {
  const date = new Intl.DateTimeFormat('da-DK', { dateStyle: 'medium', timeZone }).format(new Date(slot.startUtc))
  return `${date}, ${formatTimes(slot, timeZone)}`
}

export function formatTimes(slot: TimeSlot, timeZone: string): string {
  const time = new Intl.DateTimeFormat('da-DK', { timeStyle: 'short', timeZone })
  return `${time.format(new Date(slot.startUtc))} to ${time.format(new Date(slot.endUtc))}`
}

export function formatPlayers(players: number): string {
  return `${players} ${players === 1 ? 'player' : 'players'}`
}

/**
 * The time on the clock in the clubhouse, as minutes since a date started.
 * More than 24 hours if it is after midnight, on the day after that date.
 */
export function minutesIntoDate(date: string, utc: string, timeZone: string): number {
  // The Swedish format is 2027-01-04 10:00.
  const [localDate, time] = new Intl.DateTimeFormat('sv-SE', { dateStyle: 'short', timeStyle: 'short', timeZone })
    .format(new Date(utc))
    .split(' ')
  return (Date.parse(`${localDate}T${time}Z`) - Date.parse(`${date}T00:00Z`)) / 60_000
}

const weekday = new Intl.DateTimeFormat('en-GB', { weekday: 'short', timeZone: 'UTC' })
const dayAndMonth = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' })

/** Formats a date without a time, such as 2027-01-04. */
export function formatDay(date: string): { weekday: string; date: string } {
  const day = new Date(`${date}T00:00:00Z`)
  return { weekday: weekday.format(day), date: dayAndMonth.format(day) }
}

const longDate = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })

export function formatLongDate(date: string): string {
  return longDate.format(new Date(`${date}T00:00:00Z`))
}
