# FlowDesk — Freelancer CRM

FlowDesk is a full-stack SaaS CRM for freelancers, agencies, and creators to manage clients, projects, invoices, leads, files, and deadlines.

## Tech Stack

| Layer | Technologies |
|-------|-------------|
| Frontend | React, Vite, TailwindCSS, Zustand, Axios, Framer Motion, React Router |
| Backend | Node.js, Express, MongoDB, Mongoose, JWT, Socket.IO |
| Services | Cloudinary, Nodemailer, OpenAI, PDFKit |

## Project Structure

```
flowdesk/
├── client/          # React + Vite frontend
├── server/          # Express API + Socket.IO
├── render.yaml      # Render deployment config
└── README.md
```

## Getting Started

### Prerequisites

- Node.js 18+
- MongoDB Atlas account (or local MongoDB)

### Backend

```bash
cd server
cp .env.example .env
# Edit .env with your credentials
npm install
npm run dev
```

Server runs at `http://localhost:5000`

### Frontend

```bash
cd client
cp .env.example .env
npm install
npm run dev
```

App runs at `http://localhost:5173`

## Environment Variables

### Server (`server/.env`)

See `server/.env.example` for all required variables including MongoDB, JWT, Cloudinary, email, and OpenAI.

### Client (`client/.env`)

```
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
VITE_GOOGLE_CLIENT_ID=your_google_client_id
```

## Features

- **Authentication** — Register, login, JWT, Google OAuth, password reset, role-based access (freelancer/client)
- **Dashboard** — Interactive stats cards, upcoming deadlines, recent activity
- **Clients** — CRUD, archive, tags, communication logs
- **Projects** — Kanban board (dnd-kit), progress tracking, time tracking
- **Invoices** — PDF generation, email send, partial payments, reminders
- **Leads** — Pipeline stages, drag-and-drop, AI follow-up suggestions
- **Files** — Cloudinary upload, versioning, delivery confirmation
- **Revisions** — Request tracking, approval workflow, revision limits
- **Calendar** — Project deadlines, invoice due dates, follow-ups
- **Analytics** — Revenue charts, lead conversion, productivity score
- **Real-time** — Socket.IO notifications for deadlines, payments, revisions
- **Client Portal** — Separate login for clients to view projects and invoices
- **AI** — Email drafting, follow-up suggestions, contract generation (OpenAI)

## Deployment

### Frontend (Vercel)

1. Connect repo to Vercel
2. Set root directory to `client`
3. Add env vars: `VITE_API_URL`, `VITE_SOCKET_URL`
4. Deploy — `vercel.json` handles SPA routing

### Backend (Render)

1. Connect repo to Render
2. Use `render.yaml` or create a Web Service pointing to `server/`
3. Set all env vars from `server/.env.example`
4. Health check: `/health`

### Database

Use MongoDB Atlas — add connection string to `MONGO_URI`.

## API Overview

| Route | Description |
|-------|-------------|
| `/api/auth` | Authentication |
| `/api/clients` | Client management |
| `/api/projects` | Projects + Kanban |
| `/api/invoices` | Invoicing + PDF |
| `/api/leads` | Lead pipeline |
| `/api/files` | File uploads |
| `/api/revisions` | Revision tracking |
| `/api/notifications` | In-app notifications |
| `/api/analytics` | Business analytics |
| `/api/calendar` | Calendar events |
| `/api/dashboard` | Dashboard stats + search |
| `/api/time-entries` | Time tracking |

## License

MIT
