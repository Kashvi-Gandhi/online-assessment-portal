# QuizPulse - Complete Setup Guide

## Overview
This guide walks you through setting up the complete authentication, admin dashboard, and assessment locking features for the QuizPulse Online Assessment Platform.

---

## 📋 Prerequisites Checklist

- ✅ Backend using Express + mssql connected to Azure SQL
- ✅ Frontend using React + Vite
- ✅ Your existing stored procedures already implemented:
  - `quiz.usp_GetExamQuestionsForStudent`
  - `quiz.usp_SubmitStudentResponse`
  - `quiz.usp_AddQuestion`
  - `quiz.usp_CreateAssessment`
  - `quiz.usp_GetAssessmentResults`
  - `quiz.usp_GetAllProfessors` (basic version)

---

## 🗄️ Step 1: Update Database Schema

Run these SQL statements in your Azure SQL database (`ai_sample`):

### 1.1 Add Required Columns

```sql
-- Add password_hash to profiles table (for authentication)
ALTER TABLE quiz.profiles 
ADD password_hash NVARCHAR(255) NULL;

-- Add is_locked to assessments table (prevents post-attempt changes)
ALTER TABLE quiz.assessments 
ADD is_locked BIT NOT NULL DEFAULT 0;
```

### 1.2 Run All Additional Stored Procedures

Execute the entire `server/src/db/additional_procedures.sql` file in your SQL Server Management Studio or Azure Data Studio.

This will create:
- `quiz.usp_Login`
- `quiz.usp_RegisterProfessor`
- Enhanced `quiz.usp_GetAllProfessors`
- `quiz.usp_ToggleProfessorStatus`
- `quiz.usp_GetAllAssessments`
- `quiz.usp_GetSystemStats`
- `quiz.usp_GetAssessmentsByProfessor`
- `quiz.usp_LockAssessment`
- `quiz.usp_CheckAssessmentLocked`

---

## 🔐 Step 2: Create First Admin Account

### 2.1 Generate Password Hash

Run this in your terminal (from the `server/` directory):

```bash
node -e "const bcrypt = require('bcryptjs'); bcrypt.hash('admin123', 12).then(console.log);"
```

Copy the output hash (starts with `$2a$12$...`).

### 2.2 Insert Admin Profile

Replace `PASTE_YOUR_HASH_HERE` with the hash from step 2.1:

```sql
-- Get the admin role_id
DECLARE @admin_role_id INT;
SELECT @admin_role_id = role_id 
FROM quiz.role_master 
WHERE role_name = 'admin';

-- Insert first admin account
INSERT INTO quiz.profiles (id, email, full_name, role_id, password_hash, is_active, created_at)
VALUES (
    NEWID(),
    'admin@quizpulse.com',
    'System Administrator',
    @admin_role_id,
    '$2a$12$PASTE_YOUR_HASH_HERE',
    1,
    GETUTCDATE()
);
```

---

## ⚙️ Step 3: Update Backend Configuration

### 3.1 Add JWT Secret to `.env`

Edit `server/.env` and add:

```env
JWT_SECRET=your_very_long_random_secret_key_here_at_least_32_characters
```

Generate a secure secret:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### 3.2 Verify Package Installation

The following should already be installed (check `server/package.json`):
- `bcryptjs@3.0.3`
- `jsonwebtoken@9.0.3`

If missing, run:
```bash
cd server
npm install bcryptjs jsonwebtoken
```

---

## 🚀 Step 4: Start Both Servers

### Terminal 1 - Backend
```bash
cd server
npm start
```

Server should run on `http://localhost:5000`

### Terminal 2 - Frontend
```bash
cd client
npm run dev
```

Frontend should run on `http://localhost:3000`

---

## ✅ Step 5: Verify Everything Works

### 5.1 Test Admin Login

1. Go to `http://localhost:3000`
2. Click **"Sign In"** (Professor Portal button)
3. Enter:
   - **Login ID:** `admin@quizpulse.com`
   - **Password:** `admin123` (or whatever you set)
4. You should be redirected to `/admin/dashboard`

### 5.2 Admin Dashboard Features

**Overview Tab:**
- System stats: total professors, active professors, banned professors
- Total assessments, published assessments, student attempts
- Total questions in the system
- Recent professors list
- Recent assessments list

**Professors Tab:**
- List all professor accounts with stats
- Search professors by name/email
- **Deactivate** (soft-ban) or **Reactivate** button per professor
- **+ Add Professor** button opens modal to create new accounts

**Assessments Tab:**
- All assessments system-wide
- Shows professor name, subject, department, attempt count
- Displays **🔒 Locked** status for assessments with student attempts
- Search by title, professor, or subject

### 5.3 Create a Test Professor

In Admin Dashboard → Professors Tab:
1. Click **+ Add Professor**
2. Fill in:
   - Login ID: `prof.test@college.edu`
   - Password: `test1234`
   - Full Name: `Dr. Test Professor`
   - Email: `prof.test@college.edu`
3. Click **Create Professor**

### 5.4 Test Professor Login

1. Logout from admin account
2. Click **Sign In** again
3. Enter:
   - Login ID: `prof.test@college.edu`
   - Password: `test1234`
4. You should be redirected to `/professor/dashboard`

### 5.5 Test Assessment Lock Feature

As a professor:
1. Create a new assessment
2. Add 2-3 questions
3. Note the Assessment ID

As a student (in another browser/incognito):
1. Go to `/student/start`
2. Enter the Assessment ID
3. Fill in student details
4. Take the test and submit at least one answer

Back as professor:
1. Try to add another question to the same assessment
2. **You should see**: "This assessment is locked because students have already attempted it. Questions cannot be modified."

---

## 🔄 Authentication Flow Diagram

```
┌─────────────────┐
│  Sign In Page   │
│ (Professor/Admin│
│   same button)  │
└────────┬────────┘
         │
         ▼
    POST /api/auth/login
    (email + password)
         │
         ▼
  ┌──────────────────┐
  │  Backend checks  │
  │  - User exists?  │
  │  - is_active=1?  │
  │  - Password OK?  │
  └────────┬─────────┘
           │
      ┌────┴────┐
      │         │
   admin    professor
      │         │
      ▼         ▼
 /admin/    /professor/
 dashboard   dashboard
```

---

## 🛡️ Security Features Implemented

1. **JWT-based authentication** — 8-hour token expiry
2. **bcrypt password hashing** — industry-standard 12 rounds
3. **Role-based access control** — admin vs. professor routes separated
4. **Protected routes** — middleware verifies JWT before allowing access
5. **Soft-ban system** — deactivated accounts cannot log in, but data is preserved
6. **Assessment locking** — questions cannot be changed after first student attempt

---

## 🧪 Testing Checklist

- [ ] Admin can log in successfully
- [ ] Admin dashboard shows correct stats
- [ ] Admin can view all professors with assessment counts
- [ ] Admin can deactivate a professor (professor cannot log in anymore)
- [ ] Admin can reactivate a banned professor
- [ ] Admin can create a new professor account
- [ ] Admin can view all assessments system-wide
- [ ] Professor can log in successfully
- [ ] Professor dashboard shows only their assessments
- [ ] Professor can create a new assessment
- [ ] Professor can add questions to their assessment
- [ ] Student can take an exam
- [ ] After first student submission, assessment shows 🔒 Locked
- [ ] Professor cannot add questions to a locked assessment (gets 423 error)
- [ ] Professor can view results for their assessment

---

## 🐛 Troubleshooting

### Login fails with "Invalid credentials"
- Verify password hash was generated correctly
- Check that `password_hash` column was added to `quiz.profiles`
- Verify JWT_SECRET is set in `.env`

### "Professor not found" when toggling status
- Ensure `role_master` table has entries for 'professor' and 'admin'
- Check that the user's role_id matches the 'professor' role

### "Procedure not found" errors
- Run `additional_procedures.sql` again
- Verify all procedures are in the `quiz` schema (not `dbo`)

### Admin dashboard shows empty/zero stats
- Run queries manually to verify data exists
- Check that `role_master.role_name` values are exactly 'professor' and 'admin' (case-sensitive)

### Frontend shows white screen / build errors
```bash
cd client
npm run build
```
If build succeeds, check browser console for runtime errors.

---

## 📚 API Endpoints Reference

### Public (No Auth Required)
- `POST /api/auth/login` — Login (professor or admin)
- `GET  /api/student/exam/:assessmentId` — Fetch exam questions
- `POST /api/student/submit` — Submit student response
- `POST /api/assessment/create` — Create assessment (will be protected in future)
- `POST /api/question/add` — Add question (will be protected in future)
- `GET  /api/assessment/:assessmentId/results` — View results (will be protected in future)

### Admin Only (requires JWT with role='admin')
- `GET  /api/admin/stats` — Dashboard stats
- `GET  /api/admin/professors` — List all professors
- `POST /api/admin/professors` — Create new professor
- `PATCH /api/admin/professors/:userId/status` — Ban/unban professor
- `GET  /api/admin/assessments` — All assessments system-wide

### Professor Only (requires JWT with role='professor')
- `GET /api/professor/:professorId/assessments` — Get own assessments

---

## 📂 File Structure Summary

```
server/
├── src/
│   ├── controllers/
│   │   ├── authController.js        ← Login logic
│   │   ├── adminController.js       ← Admin operations
│   │   ├── professorController.js   ← Professor operations
│   │   ├── assessmentController.js  ← Assessment CRUD
│   │   ├── questionController.js    ← Question CRUD + lock guard
│   │   └── studentController.js     ← Exam taking + auto-lock
│   ├── middleware/
│   │   └── authMiddleware.js        ← JWT verification
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── adminRoutes.js
│   │   ├── professorRoutes.js
│   │   ├── assessmentRoutes.js
│   │   ├── questionRoutes.js
│   │   └── studentRoutes.js
│   └── db/
│       └── additional_procedures.sql ← New stored procedures
└── server.js                         ← Main app with all routes

client/
├── src/
│   ├── components/
│   │   ├── Navbar.jsx               ← Dynamic nav based on role
│   │   ├── ProtectedRoute.jsx       ← Professor route guard
│   │   ├── AdminProtectedRoute.jsx  ← Admin route guard
│   │   └── Timer.jsx
│   ├── pages/
│   │   ├── ProfessorLogin.jsx       ← Unified login page
│   │   ├── ProfessorDashboard.jsx   ← Professor's assessments
│   │   ├── AdminDashboard.jsx       ← Admin oversight (3 tabs)
│   │   ├── CreateAssessment.jsx
│   │   ├── AddQuestions.jsx
│   │   ├── ResultsView.jsx
│   │   ├── StudentStart.jsx
│   │   └── TakeExam.jsx
│   ├── services/
│   │   └── api.js                   ← All API calls + JWT interceptor
│   └── App.jsx                      ← All routes
└── vite.config.js
```

---

## 🎉 Success!

You now have a complete online assessment system with:
- ✅ JWT-based authentication
- ✅ Admin dashboard with professor management
- ✅ Professor dashboard with assessment management
- ✅ Assessment locking to prevent post-attempt changes
- ✅ Role-based access control
- ✅ Clean, production-ready UI

---

## 📞 Support

If you encounter issues:
1. Check the troubleshooting section above
2. Verify all SQL procedures ran successfully
3. Check browser console and server logs for error messages
4. Ensure both frontend and backend are running


I need to change this from quiz to survey. 