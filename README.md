# Smart Campus Management System

## 1. High-Level Architecture

### Overview
Smart Campus Management System is a full-stack campus ERP-style application built with:
- Backend: Spring Boot 3.x, Spring Security, JWT, Spring Data JPA, MySQL
- Frontend: React with Vite, React Router, Axios, Tailwind CSS
- Auth: JWT-based stateless authentication with BCrypt password hashing

### Architecture Style
The backend follows layered architecture:
- Controller layer: REST endpoints
- Service layer: business rules and role-aware logic
- Repository layer: database access through Spring Data JPA
- DTO layer: request/response contracts for APIs
- Security layer: JWT authentication filter, user details service, role-based access control

### Role Flow
- Admin manages students, faculty, departments, courses, schedules, and can view all users/data.
- Faculty views assigned courses, submits attendance, uploads marks, and posts announcements.
- Student views attendance, marks, timetable, and announcements.
- New Admin, Faculty, and Student accounts can register directly through `/api/auth/register` and the frontend registration screen.

### Password Handling
- Users submit normal plaintext passwords during login or registration.
- The backend encodes passwords with `BCryptPasswordEncoder` before storing them in the database.
- The database stores only BCrypt hashes, never plaintext passwords.
- During login, Spring Security compares the raw password against the stored hash.

## 2. Backend Code
All backend source files are located in `/backend`.

### Key Backend Files
- Main app: `backend/src/main/java/com/smartcampus/SmartCampusApplication.java`
- Security config: `backend/src/main/java/com/smartcampus/config/SecurityConfig.java`
- JWT filter: `backend/src/main/java/com/smartcampus/security/JwtAuthenticationFilter.java`
- Auth controller: `backend/src/main/java/com/smartcampus/controller/AuthController.java`
- Auth service: `backend/src/main/java/com/smartcampus/service/AuthService.java`
- Registration request DTO: `backend/src/main/java/com/smartcampus/dto/auth/RegisterRequest.java`
- Demo seed initializer: `backend/src/main/java/com/smartcampus/config/DataInitializer.java`

### Security Design
- JWT token issued on successful login or registration
- `Authorization: Bearer <token>` required for protected APIs
- BCrypt password encoding before persistence
- Role checks handled using `@PreAuthorize`
- Stateless session management

## 3. Database Schema + SQL Script

### Main Tables
- `roles`
- `users`
- `departments`
- `students`
- `faculty`
- `courses`
- `schedules`
- `attendance`
- `marks`
- `announcements`

### SQL Files
- Schema: `database/schema.sql`
- Optional manual sample data: `database/sample-data.sql`
- Runtime seed placeholder: `backend/src/main/resources/data.sql`

### Default Demo Accounts
These accounts are created at application startup by `DataInitializer`, and their plaintext input password is:
- `admin@campus.com` -> `password`
- `faculty@campus.com` -> `password`
- `student@campus.com` -> `password`

## 4. Frontend Code
All frontend source files are located in `/frontend`.

### Main Frontend Pages
- Login and registration page: `frontend/src/pages/LoginPage.jsx`
- Admin dashboard: `frontend/src/pages/admin/AdminDashboard.jsx`
- Faculty dashboard: `frontend/src/pages/faculty/FacultyDashboard.jsx`
- Student dashboard: `frontend/src/pages/student/StudentDashboard.jsx`

### Frontend Features
- Protected routes by role
- JWT token persisted in local storage
- Combined login and registration UI
- Role-based registration form for Admin, Faculty, and Student
- Axios interceptor for authenticated API calls
- Tailwind responsive UI

## 5. API Documentation
Base URL: `http://localhost:8080/api`

### Authentication
#### POST `/auth/login`
Request:
```json
{
  "email": "admin@campus.com",
  "password": "password"
}
```
Response:
```json
{
  "token": "eyJhbGciOi...",
  "user": {
    "id": 1,
    "name": "System Admin",
    "email": "admin@campus.com",
    "role": "ADMIN"
  }
}
```

#### POST `/auth/register`
Admin request:
```json
{
  "name": "New Admin",
  "email": "newadmin@campus.com",
  "password": "Password@123",
  "role": "ADMIN"
}
```
Faculty request:
```json
{
  "name": "Dr. Riya Menon",
  "email": "riya@campus.com",
  "password": "Password@123",
  "role": "FACULTY",
  "departmentId": 1,
  "employeeCode": "FAC2001",
  "designation": "Associate Professor"
}
```
Student request:
```json
{
  "name": "Aditi Rao",
  "email": "aditi@campus.com",
  "password": "Password@123",
  "role": "STUDENT",
  "departmentId": 1,
  "rollNumber": "CSE2023010",
  "batchYear": 2023
}
```
Response:
```json
{
  "token": "eyJhbGciOi...",
  "user": {
    "id": 10,
    "name": "Aditi Rao",
    "email": "aditi@campus.com",
    "role": "STUDENT"
  }
}
```

## 6. Setup & Run Instructions

### Prerequisites
- Java 24
- Maven 3.9+
- MySQL 8+
- Node.js 20+
- npm 10+

### MySQL Setup
1. Create `smart_campus_db` if needed.
2. Update DB credentials in `backend/src/main/resources/application.properties`.
3. Start the backend and let JPA plus `DataInitializer` seed the demo data.

### Run Backend
```bash
cd backend
mvn spring-boot:run
```

### Run Frontend
```bash
cd frontend
npm install
npm run dev
```

### Demo Flow
1. Start MySQL.
2. Start backend.
3. Start frontend.
4. Open `http://localhost:5173`.
5. Use Login or Register from the same entry screen.
