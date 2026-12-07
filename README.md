# JUST IKSS Fajr Campaign

A web-based Fajr and daily worship habit-tracking platform for students of **Jashore University of Science and Technology (JUST)**, organized by the **Islamic Knowledge Seekers Society (IKSS)**.

The platform helps participants build consistency in daily Salah, Quran recitation, and Hadith reading through a simple daily checklist, automatic point calculation, progress history, and a global leaderboard. Administrators can manage campaign dates, monitor participation, and review individual progress.

<p align="center">
  <img src="public/images/logo.jpg" alt="JUST IKSS Logo" width="110" />
</p>

<p align="center">
  <a href="https://ikss-fajar-campaign.vercel.app/">Live Website</a> ·
  <a href="https://github.com/just-abir/IKSS_Fajar_Campaign">Source Code</a>
</p>

![JUST Campus](public/images/campus-wide.png)

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Activity and Point System](#activity-and-point-system)
- [User Roles](#user-roles)
- [Technology Stack](#technology-stack)
- [Application Routes](#application-routes)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Admin Account Setup](#admin-account-setup)
- [Available Scripts](#available-scripts)
- [Deployment](#deployment)
- [Important Notes](#important-notes)

## Overview

JUST IKSS Fajr Campaign is a full-stack web application designed to support a campus-wide spiritual habit campaign. Participants can record their daily prayers and learning activities, follow their progress, and compare their points on the leaderboard.

The application includes a participant area and a separate admin dashboard. Campaign dates and activation status are managed by the administrator, while the activity list and point rules are defined in the application.

## Features

### Participant Features

- **Account registration and login** using email and password.
- **Daily activity checklist** for five daily prayers, Quran recitation, and Hadith reading.
- **Salah status tracking** with separate options for prayer with Jamaat or without Jamaat.
- **Automatic point calculation** whenever the daily checklist is updated.
- **Daily and campaign progress** with points, completion progress, and current rank.
- **Activity history** to review previously submitted daily records.
- **Profile management** for personal and student information.
- **Global leaderboard** showing participant ranks and total points.
- **Leaderboard PDF export** for downloading the current ranking.
- **Prayer time panel** showing calculated Salah times, the next prayer countdown, and selected prohibited prayer-time windows.

### Admin Features

- **Admin dashboard** with participant statistics, submitted activity logs, and total points.
- **Campaign management** to update the campaign title, start date, end date, and active status.
- **Fixed activity configuration** so the predefined activity list is not editable from the admin dashboard.
- **Participant directory** with search by name, email, student ID, or department.
- **Participant progress inspection** with profile information and daily activity history.
- **Leaderboard access** to monitor participant rankings.

### Campaign Rules

- Participants can update the current day's checklist while the campaign is active.
- Previous days' records are saved and locked against retroactive changes.
- Activity updates are disabled before the campaign starts, after it ends, or when an administrator closes it.
- Participants with equal total points share the same rank.
- Campaign dates and daily date calculations use the configured campaign timezone (default: Asia/Dhaka).

## Activity and Point System

The application currently includes seven predefined daily activities.

| Activity | Completion | Points |
| --- | --- | ---: |
| Fajr | Without Jamaat | 1 |
| Fajr | With Jamaat | 2 |
| Dhuhr | Without Jamaat | 1 |
| Dhuhr | With Jamaat | 2 |
| Asr | Without Jamaat | 1 |
| Asr | With Jamaat | 2 |
| Maghrib | Without Jamaat | 1 |
| Maghrib | With Jamaat | 2 |
| Isha | Without Jamaat | 1 |
| Isha | With Jamaat | 2 |
| Quran Recitation | Completed | 1 |
| Hadith Reading | Completed | 1 |

**Maximum possible score: 12 points per day.**

Salah earns 1 point when performed without Jamaat and 2 points when performed with Jamaat. Quran recitation and Hadith reading each earn 1 point when completed.

## User Roles

| Role | Access |
| --- | --- |
| Participant | Daily checklist, dashboard, history, profile, and global leaderboard |
| Admin | Admin dashboard, campaign settings, participant monitoring, and leaderboard |

New registrations are assigned the participant role. The initial admin account is seeded by the application using the admin environment variables described below.

## Technology Stack

| Category | Technologies |
| --- | --- |
| Framework | Next.js 16 (App Router) |
| Frontend | React 19 |
| Styling | Tailwind CSS 4 |
| Database | MongoDB |
| ODM | Mongoose |
| Authentication | JWT with Jose |
| Password Hashing | bcryptjs |
| Icons | Lucide React |
| Prayer Time Calculation | Adhan |
| PDF Export | jsPDF, jsPDF-AutoTable |
| Code Quality | ESLint |

## Application Routes

| Route | Description |
| --- | --- |
| `/` | Campaign landing page |
| `/register` | Participant registration |
| `/login` | Login |
| `/dashboard` | Participant daily checklist and progress |
| `/history` | Participant activity history |
| `/leaderboard` | Global leaderboard |
| `/profile` | Participant profile |
| `/admin` | Admin dashboard |

### API Endpoints

| Method | Endpoint | Purpose |
| --- | --- | --- |
| POST | `/api/auth/register` | Register a participant |
| POST | `/api/auth/login` | Authenticate a user |
| POST | `/api/auth/logout` | End the current session |
| GET | `/api/auth/me` | Get the current user and campaign status |
| GET, PUT | `/api/activities` | Read activity records and update today's checklist |
| GET | `/api/leaderboard` | Get the global leaderboard |
| PUT | `/api/profile` | Update participant profile |
| GET | `/api/admin/overview` | Get admin statistics and participant list |
| PUT | `/api/admin/campaign` | Update campaign settings |
| GET | `/api/admin/participants/[id]` | Get a participant's details and activity history |

## Project Structure

```text
IKSS_Fajar_Campaign/
├── public/
│   └── images/                 # Logo and campus images
├── src/
│   ├── app/
│   │   ├── admin/              # Admin dashboard
│   │   ├── api/                # Next.js route handlers
│   │   │   ├── activities/
│   │   │   ├── admin/
│   │   │   ├── auth/
│   │   │   ├── leaderboard/
│   │   │   └── profile/
│   │   ├── dashboard/          # Participant dashboard
│   │   ├── history/             # Activity history
│   │   ├── leaderboard/         # Global leaderboard
│   │   ├── login/               # Login page
│   │   ├── profile/             # Profile page
│   │   ├── register/             # Registration page
│   │   ├── globals.css
│   │   ├── layout.js
│   │   └── page.js              # Landing page
│   ├── components/              # Shared UI components
│   ├── lib/
│   │   ├── auth.js              # Session and authentication helpers
│   │   ├── campaign.js          # Campaign and points logic
│   │   ├── constants.js         # Activity and point constants
│   │   └── mongodb.js           # MongoDB connection
│   └── models/
│       ├── ActivityLog.js       # Daily activity records
│       ├── Campaign.js          # Campaign configuration
│       └── User.js              # User accounts and profiles
├── .gitignore
├── eslint.config.mjs
├── jsconfig.json
├── next.config.mjs
├── package-lock.json
└── package.json
```

## Getting Started

### Prerequisites

Make sure you have the following installed:

- [Node.js](https://nodejs.org/) (a current LTS release is recommended)
- npm
- A MongoDB database, such as a MongoDB Atlas cluster

### 1. Clone the repository

```bash
git clone https://github.com/just-abir/IKSS_Fajar_Campaign.git
cd IKSS_Fajar_Campaign
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env.local` file in the project root and add the variables listed in the [Environment Variables](#environment-variables) section.

At minimum, configure `MONGODB_URI` and a strong `JWT_SECRET`.

### 4. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 5. Create your production build

```bash
npm run build
npm run start
```

## Environment Variables

Create a `.env.local` file in the root directory:

```env
# Database
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-url>/<database-name>

# Authentication
JWT_SECRET=replace-with-a-long-random-secret

# Initial admin account
ADMIN_NAME=Campaign Admin
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=replace-with-a-strong-password

# Campaign date calculation
CAMPAIGN_TIMEZONE=Asia/Dhaka

# Prayer time display (defaults shown are for Dhaka)
NEXT_PUBLIC_PRAYER_LAT=23.8103
NEXT_PUBLIC_PRAYER_LNG=90.4125
NEXT_PUBLIC_PRAYER_CITY=Dhaka
```

| Variable | Required | Description |
| --- | --- | --- |
| `MONGODB_URI` | Yes | MongoDB connection string |
| `JWT_SECRET` | Yes | Secret used to sign and verify session tokens |
| `ADMIN_NAME` | No | Name for the initial admin account |
| `ADMIN_EMAIL` | No | Email for the initial admin account |
| `ADMIN_PASSWORD` | No | Password for the initial admin account |
| `CAMPAIGN_TIMEZONE` | No | Timezone used for campaign dates; defaults to `Asia/Dhaka` |
| `NEXT_PUBLIC_PRAYER_LAT` | No | Latitude used for prayer-time calculation |
| `NEXT_PUBLIC_PRAYER_LNG` | No | Longitude used for prayer-time calculation |
| `NEXT_PUBLIC_PRAYER_CITY` | No | City label shown in the prayer-time panel |

> **Important:** Set your own strong `JWT_SECRET` and admin credentials before deploying. Do not commit `.env.local` or expose database credentials in source control.

## Admin Account Setup

On registration or login, the application checks whether an admin account exists. If none exists, it creates one using `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD`.

Configure these variables before the first deployment or first authentication request. The application contains development fallback values, so relying on those defaults in a public deployment is not recommended. If an admin already exists, changing the environment variables will not automatically replace that account's credentials.

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Build the application for production |
| `npm run start` | Start the production server |
| `npm run lint` | Run ESLint |

## Deployment

The application can be deployed to a platform that supports Next.js, such as [Vercel](https://vercel.com/).

General deployment steps:

1. Import this GitHub repository into your deployment platform.
2. Add the environment variables from the [Environment Variables](#environment-variables) section to the project settings.
3. Make sure the MongoDB database accepts connections from the deployed application.
4. Deploy the project and open the generated URL.

**Live application:** [ikss-fajar-campaign.vercel.app](https://ikss-fajar-campaign.vercel.app/)

## Important Notes

- The campaign activity list and point rules are currently defined in `src/lib/constants.js`; they are not configurable through the admin dashboard.
- Participants can update only the current day's checklist. Earlier daily records are read-only.
- The leaderboard is available to authenticated users.
- Prayer times are calculated in the browser using the configured coordinates and the Adhan library. The current calculation uses the Karachi method and Hanafi madhab.
- This repository does not include an `.env.example` file. Use the template above to create your local `.env.local` file.

---

<p align="center">
  Developed for the JUST Islamic Knowledge Seekers Society (IKSS).
</p>
