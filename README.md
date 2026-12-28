# Time4Padel frontend

React app for booking padel courts in Sarajevo: browse venues, reserve a court, and create or
join public matches. Built with React 18 and Vite.

Live app: https://d2nhpn6s9y1vyq.cloudfront.net (create an account with any email address)

Backend and AWS infrastructure: [time4padel-aws](https://github.com/mujkanovic01/time4padel-aws)

## Run it locally

Needs Node.js 18 or newer.

```bash
npm install
cp .env.example .env.local
npm run dev
```

`VITE_API_BASE` in `.env.local` is the address of the API, without `/api` at the end.

## Deploy

`deploy.sh` builds the app, uploads it to S3 and refreshes CloudFront. It needs AWS credentials for
the account that runs the backend.

```bash
AWS_PROFILE=yourprofile ./deploy.sh
```

## Structure

- `src/App.jsx`: which page is showing
- `src/session.jsx`: sign-in state and the player's data
- `src/api.js`: calls to the backend
- `src/pages.jsx`, `src/venues.jsx`, `src/reservation.jsx`, `src/auth.jsx`: the pages
- `src/components.jsx`, `src/shell.jsx`: shared components, header and sidebar
