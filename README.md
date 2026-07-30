# Job Portal — Backend API

Express + MongoDB REST API for an AI-powered job portal.

## Tech Stack

- Node.js + Express
- MongoDB + Mongoose
- JWT Authentication
- Cloudinary (file storage)
- Groq API (AI job description)
- node-cron (background jobs)
- RemoteOK API (external job aggregation)

## Getting Started

### Prerequisites
- Node.js v18+
- MongoDB Atlas account
- Cloudinary account
- Groq API key

### Installation

```bash
# Install dependencies
npm install

# Copy env file
cp .env.example .env

# Fill in your values in .env

# Seed admin account (run once)
npm run seed

# Start development server
npm run dev
```

## Environment Variables

See `.env.example` for all required variables.

## API Modules

| Module | Base Route | Description |
|---|---|---|
| Auth | /api/v1/auth | Signup, login, refresh, logout |
| User | /api/v1/user | Candidate profile + resume |
| Jobs | /api/v1/jobs | Job listing, feed, AI description |
| Applications | /api/v1/applications | Apply, track, status updates |
| Saved Jobs | /api/v1/saved | Bookmark jobs |
| Notifications | /api/v1/notifications | In-app notifications |
| Recruiter | /api/v1/recruiter | Dashboard + job management |
| Admin | /api/v1/admin | Platform moderation |

## Background Jobs

| Job | Schedule | Description |
|---|---|---|
| syncExternalJobs | Every 6 hours | Fetches jobs from RemoteOK |
| expireJobs | Every hour | Marks expired jobs |

## Roles

| Role | Access |
|---|---|
| user | Browse jobs, apply, track |
| recruiter | Post jobs, manage applications |
| admin | Full platform control |

## Default Admin

After running seed script:
- Email: admin@jobportal.com
- Password: Admin@12345
- Change password after first login