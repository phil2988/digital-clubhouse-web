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

## Scripts

- `npm run dev` – dev server
- `npm run build` – type check + production build to `dist/`
- `npm run lint` – lint with oxlint

## Layout

```
src/
  api/client.ts    Typed API calls
  components/      BookingForm, BookingList
  App.tsx          Page
```
