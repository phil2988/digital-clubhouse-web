# The Digital Clubhouse – Web

React + TypeScript (Vite) frontend for The Digital Clubhouse. Talks to [`digital-clubhouse-api`](../digital-clubhouse-api).

## Run it

Needs Node.js 22+. Start the API first (http://localhost:5041), then:

```bash
npm install
npm run dev
```

Open http://localhost:5173.

The API URL comes from `VITE_API_URL` (see `.env.example`, default in `.env.development`).

## Free times

The booking form shows the free time slots the API returns. Slot length, opening hours and time zone are set in the API (`TimeSlots` in its `appsettings.json`), so nothing needs to change here.

## Who sees what

The page has a bar with tabs:

- **Home** (the default) shows what the clubhouse is like, lists the golf simulators from the API and leads to booking. The drawings are SVG in the code, so there are no image files or licences to keep track of.
- **New booking** is for everyone, with or without an account.
- **All bookings** only appears for administrators. It is a calendar of one week, Monday to Sunday, with who booked each time slot, how many players and which simulator. Click a booking to see its details or cancel it. The API README explains how to create the first administrator.
- **Profile** shows logged-in users their details and their own bookings, and they can cancel the upcoming ones. Guests log in or sign up here.

## Scripts

- `npm run dev` – dev server
- `npm run build` – type check + production build to `dist/`
- `npm run lint` – lint with oxlint

## Layout

```
src/
  api/client.ts    Typed API calls
  components/      TabBar, HomePage, ClubhouseScene, BookingForm, TimeSlotPicker, ProfileView, AuthForm, BookingCalendar, BookingList
  format.ts        Date formatting
  App.tsx          Page
```
