# FoodHub — Real-world full-stack portal

## Stack
- Frontend: React + Vite
- Backend: Node.js + Express
- Database: SQLite (`better-sqlite3`)
- Authentication: JWT + bcrypt password hashing
- Persistent cart: browser localStorage
- Persistent users, restaurants, foods and orders: SQLite database

## Run

### Terminal 1 — backend
```cmd
cd FoodHub-RealWorld\backend
npm install
copy .env.example .env
npm run dev
```

### Terminal 2 — frontend
```cmd
cd FoodHub-RealWorld\frontend
npm install
npm run dev
```
Open the Vite address shown by the frontend terminal.

The database file `backend/foodhub.db` is created automatically and survives refreshes/restarts.

## Owner-only demo accounts
These are deliberately not displayed inside the portal.

Admin:
`admin@foodhub.com`
`FH@Admin2026`

Customer:
`customer@foodhub.com`
`FH@Customer2026`

Approved delivery partner:
`arun@example.com`
`FH@Delivery2026`

Pending delivery applicant:
`rahul@example.com`
`delivery123`

## Implemented
- Persistent registration and login
- Customer account creation
- Delivery partner registration -> pending -> admin approval -> login access
- Admin dashboard
- Food add/remove
- Restaurant add/remove
- Customer listing
- Delivery approval
- Customer cart + address + order creation
- Customer order history
- Delivery dashboard and delivery status
- Admin order overview
- JWT protected API routes
- bcrypt password hashing
- SQLite persistence

## Production hardening still recommended
Before public deployment: use a strong secret in `.env`, HTTPS, rate limiting, validation, image storage/CDN, payment provider such as Razorpay/Stripe with server-side verification, email/SMS/OTP, proper delivery assignment workflow, restaurant-owner accounts, audit logs, backups, monitoring and deployment-specific CORS.
