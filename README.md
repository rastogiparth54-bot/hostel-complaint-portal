# AI-Based Hostel Complaint Management Portal

A complete Full-Stack Development (FSD) mini project built for **B.Tech CSE (Data Science)** using **React.js, Tailwind CSS, Node.js, Express.js, MongoDB, JWT Authentication, Axios, and real AI Vision API (Google Gemini / OpenAI)**.

---

## Key Features

### 1. Three Role-Based Portals
- **Student**: Register/login, view personal dashboard, use **AI Camera Inspection**, submit complaints with images, track complaint status history, and submit feedback/ratings after resolution.
- **Warden**: View hostel-wide statistics and category breakdowns, inspect uploaded photos and AI inspection reports, update priority (`Low`, `Medium`, `High`), and assign complaints to maintenance staff.
- **Maintenance Staff**: View assigned tasks, inspect photos and student room info, update complaint status (`Assigned` → `In Progress` → `Resolved`), and record repair notes.

### 2. AI Camera Inspection (Real Vision API)
- Opens live webcam preview in the browser (`navigator.mediaDevices.getUserMedia`).
- Supports **Capture Image**, **Retake Image**, and **Upload Image from Device**.
- Sends the photo to the backend (`POST /api/ai/analyze`), which calls **Google Gemini Vision** (or **OpenAI Vision**) via Axios.
- Detects visible issues (water seepage, damp patches, leaking pipes, ceiling damage, wall cracks, broken switches/fittings, broken doors/windows, damaged furniture, dirty washrooms) and displays:
  - Detected Problem
  - Problem Category
  - Description
  - Severity (`Low`, `Medium`, `High`)
  - Suggested Solution
  - Confidence Score
- Includes a **"Generate Complaint"** button that auto-fills the complaint submission form so the student can review/edit and submit.
- **No fake AI results**: If no API key is configured, the API returns an explicit configuration error message.
- Includes a clear limitation note: camera inspection detects visible surface damage only and cannot confirm hidden pipe leakage or internal electrical faults.

---

## Project Structure & Important Files

```text
hostel-complaint-portal/
├── backend/
│   ├── config/
│   │   ├── constants.js        # Shared categories, statuses, priorities, and roles
│   │   └── db.js               # MongoDB connection using Mongoose
│   ├── controllers/
│   │   ├── aiController.js     # Real AI Vision API integration (Gemini / OpenAI)
│   │   ├── authController.js   # Register, Login (JWT), Profile, Staff list
│   │   └── complaintController.js # CRUD, assignment, priority, status history, feedback, stats
│   ├── middleware/
│   │   ├── authMiddleware.js   # JWT verification (protect) & role guard (authorize)
│   │   └── uploadMiddleware.js # Multer image upload handling to backend/uploads/
│   ├── models/
│   │   ├── AIInspection.js     # Stores AI Vision analysis results in MongoDB
│   │   ├── Complaint.js        # Stores complaints, status history, staff notes, feedback
│   │   └── User.js             # Stores Student, Warden, and Staff accounts (bcrypt hashed)
│   ├── routes/
│   │   ├── aiRoutes.js         # /api/ai/*
│   │   ├── authRoutes.js       # /api/auth/*
│   │   └── complaintRoutes.js  # /api/complaints/*
│   ├── .env.example            # Template environment variables
│   ├── seed.js                 # Seeds sample Student, Warden, and Staff accounts
│   └── server.js               # Express server entry point
└── frontend/
    ├── src/
    │   ├── api/axios.js        # Axios client with automatic JWT token header
    │   ├── components/         # DashboardLayout, ProtectedRoute, StatusBadge, ComplaintModal
    │   ├── constants/          # Categories, statuses, colors, demo accounts
    │   ├── context/AuthContext.jsx # Global login/logout & user state
    │   └── pages/              # All 11 pages (Home, Login, Register, Dashboards, AI Camera, etc.)
    ├── .env.example            # Frontend API base URL template
    └── vite.config.js          # Vite config with /api and /uploads proxy
```

---

## Installation & Running Instructions (VS Code)

### Prerequisites
- **Node.js** (v18 or higher)
- **MongoDB** (Local MongoDB Community Server running on `127.0.0.1:27017` OR a free MongoDB Atlas connection string)
- **AI Vision API Key**: Free **Gemini API Key** from [Google AI Studio](https://aistudio.google.com/apikey) (or OpenAI API key)

### Step 1: Configure Backend
1. Open terminal in VS Code inside the `backend` folder:
   ```bash
   cd backend
   npm install
   ```
2. Copy `.env.example` to `.env` (if `.env` doesn't exist already) and update your keys:
   ```env
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/hostel_complaint_portal
   JWT_SECRET=your_secret_key_here
   CLIENT_URL=http://localhost:5173
   AI_PROVIDER=gemini
   GEMINI_API_KEY=paste_your_real_gemini_api_key_here
   ```
3. Seed sample test accounts for all 3 roles into MongoDB:
   ```bash
   npm run seed
   ```
4. Start the backend server:
   ```bash
   npm run dev
   ```
   Backend will run at `http://localhost:5000`.

### Step 2: Configure & Run Frontend
1. Open a second terminal in VS Code inside the `frontend` folder:
   ```bash
   cd frontend
   npm install
   ```
2. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
3. Start the React development server:
   ```bash
   npm run dev
   ```
   Frontend will open at `http://localhost:5173`.

---

## Sample Test Accounts (Created by `npm run seed`)

Password for all sample accounts: **`password123`**

| Role | Email | Details |
|---|---|---|
| **Student** | `student@hostel.com` | Block A, Room 204 |
| **Warden** | `warden@hostel.com` | Hostel Warden |
| **Maintenance Staff 1** | `staff@hostel.com` | Plumbing & Water Seepage |
| **Maintenance Staff 2** | `electrical@hostel.com` | Electrical & Internet Fittings |

You can also click the **Quick Fill Sample Test Accounts** buttons directly on the Login Page!

---

## College Evaluation Demo Flow
1. Open **Home Page** (`/`) and explain the 3-role architecture and AI Camera concept.
2. Log in as **Student** (`student@hostel.com`) → open **AI Camera Inspection** → capture/upload an image of a hostel problem → click **Analyze Image** → inspect the AI result → click **Generate Complaint** → submit.
3. Log in as **Warden** (`warden@hostel.com`) → open **Manage Complaints** → view the uploaded image & AI report → set priority → assign to **Ramesh Kumar** (`staff@hostel.com`).
4. Log in as **Maintenance Staff** (`staff@hostel.com`) → update status to **In Progress**, add repair notes, and mark **Resolved**.
5. Log back in as **Student** → check **My Complaints** → view status timeline → submit star rating & feedback.
