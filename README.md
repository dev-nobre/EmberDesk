<div align="center">

<img src="https://img.shields.io/badge/Status-In%20Development-f97316?style=flat-square" />
<img src="https://img.shields.io/badge/Version-0.1.0-853DD8?style=flat-square" />
<img src="https://img.shields.io/badge/License-MIT-22c55e?style=flat-square" />

<br/><br/>

# 🔥 EmberDesk

**A modern SaaS helpdesk and ticketing system built for IT support teams.**

EmberDesk is a full-stack, multi-tenant platform that centralizes IT support operations — from ticket management and asset tracking to team collaboration and client portal integration.

<br/>

[![React](https://img.shields.io/badge/React-20232A?style=flat-square&logo=react&logoColor=61DAFB)](https://react.dev)
[![Node.js](https://img.shields.io/badge/Node.js-43853D?style=flat-square&logo=node.js&logoColor=white)](https://nodejs.org)
[![MongoDB](https://img.shields.io/badge/MongoDB-4EA94B?style=flat-square&logo=mongodb&logoColor=white)](https://mongodb.com)
[![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vitejs.dev)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=flat-square&logo=tailwind-css&logoColor=white)](https://tailwindcss.com)

</div>

---

## Overview

EmberDesk is designed for IT companies that manage support for multiple clients. It provides a centralized environment where teams can open, track, respond to, and resolve tickets — all organized by client, branch, and category.

The system supports a hierarchical multi-tenant model: one IT company can serve multiple clients, each with their own branches, agents, assets, and ticket history. Everything is isolated per company, with granular role-based access control.

---

## Features

**Ticket Management**

- Open, assign, respond to, and resolve tickets
- Priority levels: Low, Medium, High, Critical
- Hierarchical categories with default priority suggestions
- Full comment thread per ticket
- Customer satisfaction rating after resolution
- Full-text search across title, description, and requester

**Team & Access Control**

- Roles: `super_admin`, `admin`, `agent`
- Multi-tenant: each company has its own isolated environment
- Agents assignable to specific clients and branches
- Branch and group-based organization (optional)

**Client Management**

- Multi-client support with branch hierarchy
- Client portal via App Client (desktop agent)
- Asset tracking per client with hardware specs
- Automatic token generation for App Client integration

**Knowledge Base**

- Hierarchical pages and folders
- Markdown editor with rich text support
- Image upload, code blocks, and inline media

**Reporting & Insights**

- Daily resolved ticket counter (resets at midnight)
- Ticket volume by status, priority, and client
- Agent performance tracking _(coming soon)_

**Additional Modules**

- Asset management with status tracking (Operational, Maintenance, Retired)
- Notification center
- Company settings with API token for App Client
- Group and branch-based filtering across all entities

---

## Tech Stack

| Layer    | Technology                                        |
| -------- | ------------------------------------------------- |
| Frontend | React 18, Vite, Tailwind CSS, React Router, Axios |
| Backend  | Node.js, Express, Mongoose                        |
| Database | MongoDB Atlas                                     |
| Auth     | JWT (JSON Web Tokens)                             |
| Icons    | Lucide React                                      |

---

## Project Structure

```
EmberDesk/
├── frontend/          # React + Vite application
│   └── src/
│       ├── components/
│       ├── contexts/
│       ├── hooks/
│       ├── pages/
│       └── services/
└── backend/           # Node.js + Express API
    └── src/
        ├── controllers/
        ├── middleware/
        ├── models/
        └── routes/
```

---

## Getting Started

### Prerequisites

- Node.js 18+
- MongoDB Atlas account (or local MongoDB)

### Installation

```bash
# Clone the repository
git clone https://github.com/dev-nobre/EmberDesk.git
cd EmberDesk

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### Environment Setup

Create a `.env` file inside `/backend`:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
```

### Running

```bash
# Start the backend (from /backend)
npm run dev

# Start the frontend (from /frontend)
npm run dev
```

Frontend runs on `http://localhost:5173`  
Backend runs on `http://localhost:5000`

### Seed default categories

After registering your company, seed the default ticket categories:

```bash
POST /api/categories/seed
Authorization: Bearer <your_token>
```

---

## Roadmap

- [x] Multi-tenant authentication (JWT)
- [x] Role-based access control
- [x] Ticket CRUD with comments and ratings
- [x] Customer and asset management
- [x] Hierarchical categories with priority suggestions
- [x] Branch and group organization
- [ ] Knowledge base with Markdown editor
- [ ] Reports and analytics dashboard
- [ ] Notification system
- [ ] App Client (desktop agent for end users)
- [ ] Light mode
- [ ] Mobile responsive layout
- [ ] Email notifications

---

## License

This project is licensed under the MIT License.

---

<div align="center">

Built by [Gustavo Nobre](https://github.com/dev-nobre)

</div>
