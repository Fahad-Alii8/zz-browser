# ZZ Browser

A mini web browser built with **Next.js, React, NestJS, TypeScript, and MongoDB**.

## Features

- Custom website addresses
- Internal page navigation
- Back and forward navigation
- Scroll position restoration
- Browsing history with page navigation
- Full-text website search
- Publish pages using custom addresses and HTML
- Broken link handling
- HTML sanitization for user-submitted content

## Tech Stack

- **Frontend:** Next.js, React, Tailwind CSS
- **Backend:** NestJS, TypeScript
- **Database:** MongoDB, Mongoose
- **Data Fetching:** TanStack Query

## Prerequisites

- Node.js 20+
- npm 10+
- Docker Desktop (for MongoDB)

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/Fahad-Alii8/zz-browser.git
cd zz-browser
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure Environment

**Backend — `apps/api/.env`:**

```bash
cp apps/api/.env.example apps/api/.env
```

**Frontend — `apps/web/.env.local`:**

```bash
cp apps/web/.env.example apps/web/.env.local
```

Default configuration:

- MongoDB: `mongodb://localhost:27017/smallweb`
- Backend: `http://localhost:4000`

### 4. Start MongoDB

```bash
docker compose up -d
```

### 5. Seed the database

```bash
npm run seed
```

### 6. Start the backend

```bash
npm run dev:api
```

### 7. Start the frontend

Open another terminal:

```bash
npm run dev:web
```

## Available Commands

| Command                | Description       |
| ---------------------- | ----------------- |
| `docker compose up -d` | Start MongoDB     |
| `npm run seed`         | Seed initial data |
| `npm run dev:api`      | Start backend     |
| `npm run dev:web`      | Start frontend    |

## Project Structure

```text
zz-browser/
├── apps/
│   ├── api/              # NestJS backend
│   └── web/              # Next.js frontend
├── docker-compose.yml
├── package.json
└── README.md
```

## Author

**Muhammad Fahad Ali**

[GitHub Repository](https://github.com/Fahad-Alii8/zz-browser)
