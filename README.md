# WorkshopHub — Discover. Host. Learn.

A full-stack MERN workshop discovery, hosting, and booking marketplace with three role-based portals (**Attendee**, **Host**, **Admin**), atomic seat capacity management, automated waitlists, real-time Socket.IO updates, and external tech event synchronization.

## Tech Stack

- **Frontend:** React 19, Vite, React Router DOM, Tailwind CSS v4, Axios, React Hook Form, Zod, Recharts, Lucide React, Socket.IO Client, `qrcode.react`
- **Backend:** Node.js, Express 5, MongoDB & Mongoose, JWT + HTTP-only cookies, `bcryptjs`, Socket.IO, `node-cron`, Cheerio, Zod, Nodemailer (optional SMTP)

## Setup Instructions

1. **Install dependencies:**
   ```bash
   npm install
   cd client && npm install && cd ..
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env` and update values as needed:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://127.0.0.1:27017/workshophub
   USE_IN_MEMORY_DB=auto
   JWT_SECRET=your-long-random-secret
   ADMIN_EMAIL=admin@workshophub.com
   ADMIN_PASSWORD=Admin@WorkshopHub2026!
   ```
   > **Note:** If a local MongoDB server is not running on `127.0.0.1:27017` and `USE_IN_MEMORY_DB=auto` (development mode), the server automatically starts an embedded `MongoMemoryServer` instance and seeds initial data.

3. **Run the application:**
   - **Backend (API + Socket.IO):**
     ```bash
     npm run dev
     ```
   - **Frontend (Vite Dev Server):**
     ```bash
     cd client && npm run dev
     ```
   - Open `http://localhost:5173`.

4. **Run End-to-End Integration Tests:**
   ```bash
   node tests/e2e.test.js
   ```

## Seeded Demo Accounts

| Role | Email | Password | Portal |
|---|---|---|---|
| **Admin** | `admin@workshophub.com` | `Admin@WorkshopHub2026!` | `/admin/login` |
| **Host** | `host@workshophub.com` | `Host@1234` | `/host/login` |
| **Attendee** | `attendee@workshophub.com` | `Attendee@1234` | `/attendee/login` |

## Key Features

- **Public Marketplace:** Home feed (Upcoming, Trending, Free, Bengaluru, Online, Categories, Recently Discovered), advanced search/filtering/sorting/pagination, and live workshop detail pages.
- **Role-Based Portals:** Separate login/registration for Attendees and Hosts, plus a protected Admin Console (no public admin registration).
- **Atomic Seat Booking & Capacity:** Prevents overselling on concurrent last-seat requests, blocks reducing capacity below confirmed bookings, and restores seats on cancellation.
- **Automated Waitlist:** When a workshop is full, attendees can join the waitlist; cancellations automatically offer the released seat to the next person in queue with an expiration window.
- **Real-Time Socket.IO:** Live seat counts, host capacity updates, and in-app notifications.
- **External Event Discovery:** Modular adapters (`GDG Community`, `Public Tech Communities`) with deduplication, `node-cron` scheduling, sync logs, and admin moderation.
