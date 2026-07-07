# ATC Payment Collection Portal

A modern payment collection portal for **Agarwal Taxcon Pvt. Ltd.** telecallers to generate UPI QR codes and payment links, share via WhatsApp, and track collections in real-time.

## Features

- **Admin Dashboard** — Daily/weekly/monthly collections, telecaller management, export reports
- **Telecaller Dashboard** — Quick payment request creation with QR + payment link
- **WhatsApp Integration** — One-click payment message sharing
- **Payment Tracking** — Pending, Paid, Failed, Expired statuses with webhooks
- **PDF Receipts** — Professional receipts with download and WhatsApp sharing
- **Excel/PDF Export** — Admin report exports with filters
- **Notifications** — Real-time alerts on successful payments

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React + Vite + Tailwind CSS |
| Backend | Node.js + Express |
| Database | Firebase Firestore |
| Auth | Firebase Authentication |
| Payments | Razorpay Payment Links API |
| QR | Dynamic UPI QR generation |

## Quick Start

### 1. Backend

```bash
cd backend
cp .env.example .env
# Edit .env with your Firebase and Razorpay credentials
npm run dev
```

API runs at `http://localhost:5000`

### 2. Frontend

```bash
cd frontend
cp .env.example .env
# Edit .env with Firebase client config
npm run dev
```

App runs at `http://localhost:5173`

### Demo Mode (No Firebase)

Without Firebase credentials, the app runs in demo mode:

- **Admin:** `admin@agarwaltaxcon.com` / `admin123`
- **Telecaller:** `telecaller@agarwaltaxcon.com` / `tele123`

Payments are stored in-memory on the backend.

## Firebase Setup

1. Create a Firebase project at [console.firebase.google.com](https://console.firebase.google.com)
2. Enable **Authentication** (Email/Password)
3. Create a **Firestore** database
4. Generate a **Service Account** key for the backend
5. Add a web app for frontend Firebase config
6. Set custom claims for roles via the admin user management panel

### Firestore Collections

- `users` — Telecaller and admin accounts
- `payments` — Payment requests and status
- `notifications` — Payment alerts

## Razorpay Setup

1. Create account at [razorpay.com](https://razorpay.com)
2. Get API keys from Dashboard → Settings → API Keys
3. Set up webhook at `https://your-domain/api/webhooks/razorpay`
4. Enable events: `payment_link.paid`, `payment_link.expired`, `payment.failed`

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Health check |
| GET | `/api/auth/me` | Current user profile |
| GET/POST | `/api/users` | Manage telecallers (admin) |
| POST | `/api/payments` | Create payment request |
| GET | `/api/payments` | List payments with filters |
| GET | `/api/dashboard/stats` | Dashboard statistics |
| GET | `/api/reports/export/excel` | Export Excel report |
| GET | `/api/reports/export/pdf` | Export PDF report |
| GET | `/api/reports/receipt/:id` | Download PDF receipt |
| POST | `/api/webhooks/razorpay` | Razorpay webhook handler |

## Project Structure

```
atc-payment-portal/
├── backend/
│   └── src/
│       ├── config/       # Firebase, Razorpay
│       ├── middleware/    # Auth, role checks
│       ├── routes/        # API routes
│       ├── services/      # Business logic
│       └── utils/         # Helpers
├── frontend/
│   └── src/
│       ├── components/    # UI components
│       ├── context/       # Auth context
│       ├── pages/         # Route pages
│       ├── config/        # Firebase, API
│       └── utils/         # Formatters, WhatsApp
└── README.md
```

## Future Integrations (Architecture Ready)

- Sensy / WATI / WhatsApp Cloud API
- AI Chatbot
- CRM Integration
- Auto reminders for pending payments
- Google Sheets sync
- Generic webhook support (`/api/webhooks/generic`)

## Theme

| Color | Hex | Usage |
|-------|-----|-------|
| Primary | `#0F172A` | Sidebar, headings |
| Accent | `#2563EB` | Buttons, links |
| Success | `#22C55E` | Paid status |
| Danger | `#EF4444` | Failed status |