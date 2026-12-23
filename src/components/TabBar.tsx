export type Tab = 'home' | 'booking' | 'profile' | 'allBookings'

interface Props {
  active: Tab
  isAdmin: boolean
  onSelect: (tab: Tab) => void
}

export function TabBar({ active, isAdmin, onSelect }: Props) {
  const tabs: { id: Tab; label: string }[] = [
    { id: 'home', label: 'Home' },
    { id: 'booking', label: 'New booking' },
  ]
  if (isAdmin) tabs.push({ id: 'allBookings', label: 'All bookings' })
  tabs.push({ id: 'profile', label: 'Profile' }) // always the last one

  return (
    <nav className="tabs" aria-label="Main">
      {tabs.map(({ id, label }) => (
        <button key={id} aria-current={id === active ? 'page' : undefined} onClick={() => onSelect(id)}>
          {label}
        </button>
      ))}
    </nav>
  )
}
