# Student Management System API

A RESTful API for managing students and tasks, built with **Node.js**, **Express**, **TypeScript**, and **MongoDB Atlas**. Authentication is implemented using **JWT Bearer tokens** (no sessions or cookies).

---

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- A MongoDB Atlas account and cluster

### Installation

```bash
# 1. Install dependencies
npm install

# 2. Create your .env file
cp .env.example .env
# Then fill in your MONGO_URI and JWT_SECRET in .env

# 3. Start the server
npm run dev
```

On first startup, a **default admin account** is automatically created:
- **Email:** `admin@example.com`
- **Password:** `adminpassword`

---

## ⚙️ Environment Variables

Create a `.env` file in the project root with the following values:

```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/student-management?retryWrites=true&w=majority
JWT_SECRET=yoursupersecretjwtkey
```

| Variable     | Description                          | Value                                                        |
|--------------|--------------------------------------|--------------------------------------------------------------|
| `PORT`       | Port the server listens on           | `5000`                                                       |
| `MONGO_URI`  | MongoDB Atlas connection string      | `mongodb+srv://user:pass@cluster.mongodb.net/student-management` |
| `JWT_SECRET` | Secret used to sign JWT tokens       | Any long random string, e.g. `myS3cr3tK3y!`                 |

---

## 🌐 API Base URL

```
http://localhost:5000/api
```

---

## 🔐 Authentication

This API uses **JWT Bearer token** authentication. No cookies or sessions are used.

1. Call `POST /api/auth/login` with your credentials
2. Copy the `token` from the response
3. Pass it in every protected request header:

```
Authorization: Bearer <your_jwt_token>
```

---

## 📖 API Documentation

### Auth

#### `POST /api/auth/login`
Login for both **admins** and **students**. Returns a JWT token.

**Request Body:**
```json
{
  "email": "admin@example.com",
  "password": "adminpassword"
}
```

**Success `200`:**
```json
{
  "_id": "6672c3f8a1b2c3d4e5f6a7b8",
  "name": "Admin User",
  "email": "admin@example.com",
  "role": "admin",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Error `401`:**
```json
{ "message": "Invalid email or password" }
```

---

### Admin Endpoints
> 🔒 Requires `Authorization: Bearer <admin_token>`

#### `POST /api/admin/students`
Add a new student.

**Request Body:**
```json
{
  "name": "Jane Doe",
  "email": "jane@example.com",
  "department": "Computer Science",
  "password": "student123"
}
```

**Success `201`:**
```json
{
  "_id": "667abc123def456ghi789jkl",
  "name": "Jane Doe",
  "email": "jane@example.com",
  "department": "Computer Science",
  "role": "student"
}
```

**Error `400` — Student already exists:**
```json
{ "message": "Student already exists" }
```

**Error `401` — Not an admin:**
```json
{ "message": "Not authorized as an admin" }
```

---

#### `POST /api/admin/tasks`
Assign a task to a student with a due date.

**Request Body:**
```json
{
  "title": "Assignment 1",
  "description": "Complete chapter 5 exercises",
  "studentId": "667abc123def456ghi789jkl",
  "dueDate": "2026-03-01T23:59:00.000Z"
}
```

**Success `201`:**
```json
{
  "_id": "668def456abc123ghi789jkl",
  "title": "Assignment 1",
  "description": "Complete chapter 5 exercises",
  "studentId": "667abc123def456ghi789jkl",
  "dueDate": "2026-03-01T23:59:00.000Z",
  "status": "pending",
  "createdAt": "2026-02-22T08:30:00.000Z",
  "updatedAt": "2026-02-22T08:30:00.000Z"
}
```

**Error `404` — Student not found:**
```json
{ "message": "Student not found" }
```

---

### Student Endpoints
> 🔒 Requires `Authorization: Bearer <student_token>`

#### `GET /api/student/tasks`
Get all tasks assigned to the logged-in student. Task status is evaluated dynamically:

| Status | Meaning |
|--------|---------|
| `pending` | Task is assigned and not yet due |
| `overdue` | Due date has passed and not completed |
| `completed` | Marked as done by the student |

**Success `200`:**
```json
[
  {
    "_id": "668def456abc123ghi789jkl",
    "title": "Assignment 1",
    "description": "Complete chapter 5 exercises",
    "studentId": "667abc123def456ghi789jkl",
    "dueDate": "2026-03-01T23:59:00.000Z",
    "status": "pending"
  },
  {
    "_id": "669efg789abc456def123ghi",
    "title": "Lab Report",
    "description": "Submit Lab 3 report",
    "studentId": "667abc123def456ghi789jkl",
    "dueDate": "2026-02-10T23:59:00.000Z",
    "status": "overdue"
  }
]
```

---

#### `PATCH /api/student/tasks/:id/complete`
Mark a task as completed.

**URL Parameter:** `:id` — the `_id` of the task

**Success `200`:**
```json
{
  "_id": "668def456abc123ghi789jkl",
  "title": "Assignment 1",
  "status": "completed",
  "updatedAt": "2026-02-22T09:00:00.000Z"
}
```

**Error `401` — Task belongs to another student:**
```json
{ "message": "Not authorized to update this task" }
```

**Error `404` — Task not found:**
```json
{ "message": "Task not found" }
```

---

## 🧪 Testing the API

### Using Postman

1. Set method + URL (e.g. `POST http://localhost:5000/api/auth/login`)
2. Go to **Body → raw → JSON** and paste your request body
3. For protected routes, go to **Authorization → Bearer Token** and paste the token

### Using curl (PowerShell)

```powershell
# 1. Login as Admin
curl -X POST http://localhost:5000/api/auth/login `
  -H "Content-Type: application/json" `
  -d '{"email":"admin@example.com","password":"adminpassword"}'

# 2. Add a Student   (replace <ADMIN_TOKEN>)
curl -X POST http://localhost:5000/api/admin/students `
  -H "Content-Type: application/json" `
  -H "Authorization: Bearer <ADMIN_TOKEN>" `
  -d '{"name":"Jane Doe","email":"jane@example.com","department":"Computer Science","password":"jane123"}'

# 3. Assign a Task   (replace <ADMIN_TOKEN> and <STUDENT_ID>)
curl -X POST http://localhost:5000/api/admin/tasks `
  -H "Content-Type: application/json" `
  -H "Authorization: Bearer <ADMIN_TOKEN>" `
  -d '{"title":"Assignment 1","description":"Read chapter 5","studentId":"<STUDENT_ID>","dueDate":"2026-03-01T23:59:00.000Z"}'

# 4. Login as Student
curl -X POST http://localhost:5000/api/auth/login `
  -H "Content-Type: application/json" `
  -d '{"email":"jane@example.com","password":"jane123"}'

# 5. View Tasks   (replace <STUDENT_TOKEN>)
curl http://localhost:5000/api/student/tasks `
  -H "Authorization: Bearer <STUDENT_TOKEN>"

# 6. Mark Task Complete   (replace <STUDENT_TOKEN> and <TASK_ID>)
curl -X PATCH http://localhost:5000/api/student/tasks/<TASK_ID>/complete `
  -H "Authorization: Bearer <STUDENT_TOKEN>"
```

---

## 📁 Project Structure

```
student-management-system/
├── src/
│   ├── app.ts                   # Entry point, route wiring, admin seed
│   ├── config/
│   │   └── db.ts                # MongoDB Atlas connection
│   ├── controllers/
│   │   ├── authController.ts    # Login
│   │   ├── adminController.ts   # Add student, assign task
│   │   └── studentController.ts # View tasks, mark complete
│   ├── middleware/
│   │   └── authMiddleware.ts    # JWT auth + role guards
│   ├── models/
│   │   ├── User.ts              # User schema (admin & student)
│   │   └── Task.ts              # Task schema
│   └── routes/
│       ├── authRoutes.ts
│       ├── adminRoutes.ts
│       └── studentRoutes.ts
├── .env.example
├── .gitignore
├── package.json
└── tsconfig.json
```
