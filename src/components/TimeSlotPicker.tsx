import { useEffect, useState } from 'react'
import { api, type TimeSlot, type TimeSlotWeek } from '../api/client'
import { formatDay, formatSlot, formatTimes } from '../format'

interface Props {
  simulatorId: string
  /** Change this to load the free times again. */
  reloadKey: string
  selected: TimeSlot | null
  onSelect: (slot: TimeSlot | null) => void
}

/** Lets people choose a free slot. The API decides which days and slots there are. */
export function TimeSlotPicker({ simulatorId, reloadKey, selected, onSelect }: Props) {
  // undefined asks the API for the first week
  const [from, setFrom] = useState<string | undefined>(undefined)
  const [week, setWeek] = useState<TimeSlotWeek | null>(null)
  const [pickedDate, setPickedDate] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let outdated = false
    api
      .getFreeTimeSlots(simulatorId, from)
      .then((loaded) => {
        if (outdated) return
        setWeek(loaded)
        setError(null)
      })
      .catch((e: Error) => {
        if (!outdated) setError(e.message)
      })
    return () => {
      outdated = true
    }
  }, [simulatorId, from, reloadKey])

  function showWeek(newFrom: string) {
    setFrom(newFrom)
    setPickedDate(null)
    onSelect(null)
  }

  function pickDate(date: string) {
    setPickedDate(date)
    onSelect(null)
  }

  if (error) return <p className="error">Cannot load free times: {error}</p>
  if (!week) return <p className="muted">Loading free times…</p>

  const { previousFrom, nextFrom, timeZone, days } = week
  const day = days.find((d) => d.date === pickedDate) ?? days.find((d) => d.freeSlots.length > 0)

  return (
    <fieldset className="slots">
      <legend>Free times</legend>
      <div className="week-nav">
        <button
          type="button"
          className="plain"
          disabled={!previousFrom}
          onClick={() => previousFrom && showWeek(previousFrom)}
        >
          Earlier
        </button>
        <button type="button" className="plain" disabled={!nextFrom} onClick={() => nextFrom && showWeek(nextFrom)}>
          Later
        </button>
      </div>
      <div className="days">
        {days.map((d) => {
          const label = formatDay(d.date)
          return (
            <button
              key={d.date}
              type="button"
              className="choice"
              aria-pressed={d.date === day?.date}
              disabled={d.freeSlots.length === 0}
              onClick={() => pickDate(d.date)}
            >
              {label.weekday}
              <small>{label.date}</small>
            </button>
          )
        })}
      </div>
      {day ? (
        <div className="times">
          {day.freeSlots.map((slot) => (
            <button
              key={slot.startUtc}
              type="button"
              className="choice"
              aria-pressed={slot.startUtc === selected?.startUtc}
              onClick={() => onSelect(slot)}
            >
              {formatTimes(slot, timeZone)}
            </button>
          ))}
        </div>
      ) : (
        <p className="muted">No free times these days.</p>
      )}
      {selected && <p className="muted">Chosen: {formatSlot(selected, timeZone)}</p>}
    </fieldset>
  )
}
