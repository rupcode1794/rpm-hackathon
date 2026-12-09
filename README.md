# Remote Patient Monitoring (RPM) System

> **Status (Dec 2026):** The backend has been ported from JavaScript to TypeScript on the `ts-migration` branch. The port is complete and passes `tsc`, but full testing and hardening are still pending. `main` still holds the original JavaScript version, so `ts-migration` will only be merged once the testing below is done.

A full-stack Remote Patient Monitoring system, built during a hackathon and now being hardened.
Wearable devices send patient vitals to the backend, which stores them, authenticates patients and devices, and serves the data to a React dashboard together with ML anomaly-detection results.

---

## 🌟 Key Features

- JWT authentication for patients, stored in an httpOnly cookie, with protected routes
- Device authentication with API keys: each device is assigned to one patient, and the patient for a reading always comes from the authenticated device, never from the request body
- Vitals ingestion with validation against physically possible ranges, so abnormal readings are still stored
- Storage and retrieval of ML anomaly-detection results (the model itself is not part of this backend yet)
- Rate-limited auth and device endpoints, centralized error handling, and startup validation of required environment variables
- React dashboard for monitoring
- Postman collection for API testing

---

## 🛠️ Tech Stack

### Frontend
- React (Vite)
- Context API for state management
- Component-based architecture

### Backend
- Node.js and Express 5
- TypeScript (compiled with `tsc`, run in development with `tsx`)
- MongoDB with Mongoose
- JWT authentication with bcryptjs password hashing
- express-rate-limit

### Tooling
- Git and GitHub
- Postman
- Environment-based configuration

---

## 🧭 How it works

- **Patients** register and log in with a phone number and password. The server sets a JWT in an httpOnly cookie, which protected routes read.
- **Devices** don't use cookies. They authenticate with the `x-device-id` and `x-api-key` headers, and a device must be assigned to a patient before its readings are accepted.
- **ML results** are stored per patient and shown on the dashboard graph.

| Route | Who calls it |
|---|---|
| `POST /api/auth/register`, `POST /api/auth/login` | patient |
| `POST /api/auth/logout`, `GET /api/auth/me` | logged-in patient |
| `POST /api/devices/assign` | logged-in patient |
| `POST /api/vitals` | device (API key) |
| `GET /api/vitals`, `GET /api/vitals/ml` | logged-in patient |
| `POST /api/ml`, `GET /api/ml` | logged-in patient (for now) |
| `GET /api/patients`, `GET /api/patients/:id` | logged-in patient (see known issues) |

---

## 📁 Folder Structure
```bash
rpm-hackathon/
├── backend/                  # Backend API (TypeScript)
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── types/
│   │   ├── utils/
│   │   └── server.ts
│   ├── .env.example
│   ├── package.json
│   └── tsconfig.json
├── frontend/remote-vitals/   # React frontend dashboard
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── vite.config.js
├── postman/                  # API testing collection
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites

- Node.js (a current LTS version)
- MongoDB (Atlas or a local instance)
- npm

---

## 🔧 Backend Setup

```bash
cd backend
npm install
cp .env.example .env     # then fill in the values
npm run dev              # development (tsx watch)
```

Production build:

```bash
npm run build
npm start
```

Other scripts: `npm run typecheck` runs `tsc --noEmit`.

### Environment Variables
```bash
PORT=5000
MONGO_URI=your_mongodb_uri
JWT_SECRET=your_jwt_secret
NODE_ENV=development
CLIENT_ORIGIN=http://localhost:5173
```

The server exits at startup if `JWT_SECRET` or `MONGO_URI` is missing. If you use MongoDB Atlas, your current IP address must be on the network access list.

---

## 🎨 Frontend Setup
```bash
cd frontend/remote-vitals
npm install
npm run dev
```

The frontend runs on `http://localhost:5173` and expects the backend on port 5000.

---

## Usage
- Register or log in as a patient in the dashboard
- Assign a device to your account
- Devices post vitals with their API key (see the Postman collection in `postman/`)
- ML results are stored and shown on the dashboard graph

---

## ✅ Next Steps

1. Add my current IP to the Atlas network access list.
2. Run the Postman collection in `postman/` against the TypeScript backend.
3. Run the frontend and click through every page.
4. Write short docs on the design decisions, in my own words.
5. Merge `ts-migration` into `main`.

---

## ⚠️ Known Issues

- **Patient routes:** any logged-in patient can read other patients' records through `GET /api/patients` and `GET /api/patients/:id`. The frontend only needs the logged-in patient's own record, so the list route should be removed and the detail route restricted to its owner.
- **ML results:** who may post them is undecided. The route currently accepts a logged-in patient, and a service key is the planned design. The ML model from the hackathon demo is not part of this backend, and I plan to build my own.
- **ML vitals pull:** `GET /api/vitals/ml` returns the oldest readings first with a cap, so it stops reaching newer data once a patient passes the cap. It should use a time range.
- **Logout** unassigns the patient's devices, so a device stops being accepted until it is assigned again.
- No automated tests yet, and device API keys are stored as plain text.

---

## Future Improvements
- A new ML model for anomaly detection, built as a separate service
- Notifications for critical vitals
- Multi-user roles and permissions
- Automated tests and deployment with Docker

---

## 📄 License
This project is for educational and experimental purposes. Feel free to use and modify as needed.
