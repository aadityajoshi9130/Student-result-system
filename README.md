# College Portal

College Portal is a role-based academic management web application built with HTML, CSS, and vanilla JavaScript.

It provides separate modules for:
- Admin
- Teacher
- Student

The app uses browser localStorage as its database through a centralized DataStore service.

## Project Explanation

This project simulates a college portal workflow where:
- Admin manages users and views system activity.
- Teachers handle attendance and marks for assigned divisions/subjects.
- Students view their dashboard, attendance, and result sheets.

### Main Flow
1. User opens login page.
2. User selects role and enters credentials.
3. System validates role + user ID + password.
4. Session is created and user is redirected to role dashboard.

### First Login Behavior
For seeded Student and Teacher accounts, the default password is 000.
On first successful login with 000, the user is required to set a new password before continuing.

## Default Login Data (Original Seed Data)

### Admin Login
- Role: Admin
- User ID: admin
- Password: admin@123

### Student Login (Example Seeded Accounts)
- Role: Student
- User ID: STU001
- Password: 000

Other seeded student IDs also use password 000 initially:
STU002, STU003, STU004, STU005, STU006, STU007, STU008, STU009, STU010, STU011, STU012.

### Teacher Login (Example)
- Role: Teacher
- User ID: TCH001
- Password: 000

Other seeded teacher IDs also use password 000 initially:
TCH002, TCH003, TCH004, TCH005.

## Tech and Architecture

### Frontend
- HTML pages by role (admin, teacher, student)
- Modular CSS files (layout, forms, tables, cards, etc.)
- Vanilla JavaScript modules

### JavaScript Layers
- model: Domain entities (Admin, Teacher, Student, Subject, User)
- service: Core services (DataStore, SessionManager, ResultCalculator)
- pages: Page-specific controllers
- utils: Helper modules (DOM utilities, formatting, guards, toasts)

## Folder Structure

- admin: Admin pages
- student: Student pages
- teacher: Teacher pages
- css: Styling modules
- js/model: Data models
- js/service: Data/session/business logic
- js/pages: Page scripts
- js/utils: Common utilities

## How to Run

Because this is a static frontend project:
1. Open login.html in your browser.
2. Login using one of the credentials above.

For best behavior, run it using a local static server (optional), for example with VS Code Live Server.

## Data Persistence Note

Data is stored in browser localStorage under key:
- dypatiltcs_datastore

If you want original seed data again:
1. Open browser developer tools.
2. Clear localStorage for this site.
3. Reload the app.

## Key Features

- Role-based access flow (Admin, Teacher, Student)
- Session-based redirect guards
- First-login password reset for Student/Teacher accounts
- Attendance tracking
- Marks entry and result calculation
- Activity logging for admin-facing management
