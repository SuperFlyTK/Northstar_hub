# Northstar Hub

Northstar Hub is a full-stack web application for personal planning and everyday operations. It helps users organize projects, track tasks, manage priorities, and keep important work visible in one clean workspace.

## What the product does

Northstar Hub is designed for people who want one reliable system for:

- personal admin
- household planning
- health routines
- finances and recurring payments
- side projects and focused work

Instead of keeping everything in separate notes and apps, users can group work into projects and manage actionable tasks inside each one.

## Core Features

- secure registration and login
- profile page with saved preferences
- project creation, editing, and deletion
- task creation, editing, deletion, and status progression
- task search by keyword
- filtering by status, priority, and project
- pagination using `page` and `limit`
- responsive layout for desktop, tablet, and mobile
- admin overview page
- saved theme and filter settings in local storage

## Stack

- HTML
- CSS
- JavaScript
- Node.js
- Express.js
- MongoDB + Mongoose
- JWT authentication
- bcrypt password hashing

## Data Model

### User
- fullName
- username
- email
- phone
- password
- role
- themePreference

### Project
- name
- description
- color
- category
- status
- owner

### Task
- title
- description
- status
- priority
- dueDate
- estimatedHours
- project
- owner

## Setup

1. Install dependencies:

```bash
npm install
```

2. Configure `.env` from `.env.example`

3. Optional local demo mode:

```env
USE_MEMORY_DEMO=true
```

4. Start the app:

```bash
npm start
```

5. Open:

```text
http://localhost:10000
```

## Demo Accounts

- Admin: `admin@northstar.demo` / `Admin123!`
- Member: `member@northstar.demo` / `User123!`

## API Overview

### Authentication
- `POST /api/auth/register`
- `POST /api/auth/login`

### Profile
- `GET /api/profile`
- `PUT /api/profile`

### Projects
- `POST /api/projects`
- `GET /api/projects`
- `PUT /api/projects/:id`
- `DELETE /api/projects/:id`

### Tasks
- `POST /api/tasks`
- `GET /api/tasks`
- `PUT /api/tasks/:id`
- `DELETE /api/tasks/:id`

### Admin
- `GET /api/admin/overview`

## Deployment

The project includes `render.yaml` for Render deployment.

Required environment variables:

- `MONGO_URI`
- `USE_MEMORY_DEMO`
- `JWT_SECRET`
- `JWT_EXPIRES_IN`
- `DEFAULT_ADMIN_EMAIL`
- `DEFAULT_ADMIN_PASSWORD`
- `DEFAULT_ADMIN_PHONE`
- `DEFAULT_USER_EMAIL`
- `DEFAULT_USER_PASSWORD`
- `DEFAULT_USER_PHONE`

## Notes

- The app can run with a real MongoDB connection or local in-memory demo mode.
- The interface is intentionally simple, fast, and practical for daily use.
