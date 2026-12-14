# Campus Academic System

A multi-platform campus academic management system designed for **students** and **lecturers**:

- **Students** use the **Mobile Application** (`frontend/mobile`, Flutter) to sign in, enroll in courses (KRS), view schedules, read announcements, and submit course materials.
- **Lecturers** use the **Web Portal** (`frontend/website`, Next.js) to manage courses, schedules, attendance sessions, grades, announcements, and course materials.
- **Backend** (`backend`, Python/FastAPI) provides a centralized modular REST API backed by SQLite, shared by both clients.

> **Project Status:** The system is implemented end-to-end. Authentication, role-based authorization, course/KRS enrollment, schedules, course materials, attendance sessions, assessments/grades, and announcements are functional across the backend, web portal, and mobile app. A few UI surfaces are intentionally minimal (see [Current Limitations](#current-limitations)).

---

## High-Level System Architecture

```text
+-----------------------------------+       +-----------------------------------+
|      Student Mobile App           |       |      Lecturer Web Portal          |
|      frontend/mobile (Flutter)    |       |      frontend/website (Next.js)   |
+-----------------+-----------------+       +-----------------+-----------------+
                  |                                           |
                  +---------------------+---------------------+
                                        |
                                   HTTP / REST + JWT
                             (docs/api/openapi.yaml)
                                        |
                                        v
+-------------------------------------------------------------------------------+
|                        Backend (backend/ - FastAPI)                           |
|  +-----------------------+   +-----------------------+   +-----------------+  |
|  |   API Layer (app/api) |-->| Modules (app/modules) |-->| Core (app/core) |  |
|  +-----------------------+   +-----------------------+   +-----------------+  |
|                                         |                                     |
|                                         v                                     |
|                              +---------------------+       +---------------+  |
|                              | Shared (app/shared) |       | SQLite (DB)   |  |
|                              +---------------------+       +---------------+  |
+-------------------------------------------------------------------------------+
```

---

## Implemented Capabilities

| Area | Mobile (Student) | Web Portal (Lecturer) | Backend |
| --- | --- | --- | --- |
| Authentication | Login, student self-registration, demo account | Lecturer login, demo account, route guard | JWT login/register/me, password hashing, role checks |
| Courses | Browse catalog, search, enroll/drop (KRS), course detail | Create/delete courses, search, view enrolled students | CRUD courses, unique code, auto-assign active period & lecturer |
| Materials | View materials, submit notes/slides/links, delete own materials | Publish/delete materials, view all contributions | Material CRUD with author ownership rules |
| Schedules | View personal weekly schedule | Create/delete schedules, list all | Filter by course or enrolled courses (`my_only`) |
| Enrollment | Enroll/drop with validation feedback | View per-course enrollment | Capacity + max-credit + duplicate checks |
| Attendance | — | Create/list attendance sessions | Session + optional per-student records |
| Grades | — | Record/list assessment grades | Letter-grade computation, students see own grades |
| Announcements | Read campus announcements | Post announcements, dashboard feed | List/create announcements |
| Profile | View student profile, configure backend URL, logout | View lecturer profile (NIDN, department, title) | Auth-aware profile endpoints |

---

## Architectural Layer Tree

```text
task/
├── README.md
├── backend/                                # Backend API & Core Services (FastAPI + SQLite)
│   ├── app/
│   │   ├── main.py                         # App factory, lifespan, DB init + seeding, /health
│   │   ├── api/
│   │   │   └── v1/__init__.py              # Aggregates all module routers under /api/v1
│   │   ├── core/                           # Cross-cutting infrastructure
│   │   │   ├── config.py                   # Pydantic settings from .env
│   │   │   ├── dependencies.py             # DB session + current-user dependencies
│   │   │   ├── exceptions.py               # App exceptions + structured JSON handlers
│   │   │   ├── extensions.py               # SQLAlchemy engine, session, Base, init_db
│   │   │   ├── middleware.py               # CORS + request timing
│   │   │   ├── permissions.py              # require_authenticated / student / lecturer
│   │   │   └── security.py                 # Password hashing + JWT issue/verify
│   │   ├── modules/                        # Domain feature modules
│   │   │   ├── academic/                   # Academic periods (models, schemas, router)
│   │   │   ├── announcements/              # Campus/course announcements
│   │   │   ├── assessments/                # Assessment grades + letter computation
│   │   │   ├── attendance/                 # Sessions + per-student records
│   │   │   ├── auth/                       # Login, register, me (router, schemas, service)
│   │   │   ├── courses/                    # Courses + materials (models, repo, schemas, service, router)
│   │   │   ├── enrollments/                # KRS enroll/drop + validation rules
│   │   │   ├── lecturers/                  # Lecturer profiles
│   │   │   ├── schedules/                  # Weekly class schedules
│   │   │   ├── students/                   # Student profiles
│   │   │   └── users/                      # Base accounts (models, repo, schemas, router)
│   │   └── shared/                         # Shared kernel
│   │       ├── constants/app_constants.py  # API prefix, max credits, default capacity
│   │       ├── enums/roles.py              # Roles, enrollment/material/attendance/day enums
│   │       ├── interfaces/repository.py    # Generic repository contract
│   │       └── utils/responses.py          # UTC timestamp helper
│   ├── docs/
│   │   └── api/openapi.yaml                # Generated OpenAPI 3.1 contract
│   ├── migrations/                         # Reserved for migrations (schema currently via create_all)
│   ├── requirements/base.txt               # Pinned runtime dependencies
│   ├── scripts/seed.py                     # Idempotent demo-data seeder
│   ├── tests/                              # Placeholder test package
│   ├── .env.example                        # Environment template
│   ├── campus.db                           # Local SQLite database (generated)
│   ├── config.py                           # Re-exports settings
│   ├── pyproject.toml                      # Project metadata + pytest config
│   └── run.py                              # Uvicorn development runner
│
└── frontend/
    ├── mobile/                             # Student Mobile App (Flutter / Dart)
    │   ├── lib/
    │   │   ├── main.dart                   # Calls bootstrap()
    │   │   ├── bootstrap.dart              # Initializes dependencies + auth-gated root
    │   │   ├── di/injection.dart           # AppDependencies composition root
    │   │   ├── core/
    │   │   │   ├── config/app_config.dart  # Platform-aware default API base URL
    │   │   │   ├── errors/api_exception.dart
    │   │   │   ├── network/api_client.dart # HTTP + JWT header + error decoding
    │   │   │   ├── storage/session_storage.dart # Token/user/API URL in SharedPreferences
    │   │   │   └── theme/app_theme.dart    # Material 3 light theme
    │   │   ├── features/
    │   │   │   ├── auth/
    │   │   │   │   ├── data/auth_service.dart
    │   │   │   │   └── presentation/
    │   │   │   │       ├── auth_controller.dart
    │   │   │   │       └── login_screen.dart
    │   │   │   ├── courses/
    │   │   │   │   ├── data/course_service.dart
    │   │   │   │   └── presentation/
    │   │   │   │       ├── courses_tab.dart
    │   │   │   │       └── course_detail_screen.dart
    │   │   │   ├── dashboard/presentation/
    │   │   │   │   ├── home_tab.dart
    │   │   │   │   └── student_shell.dart
    │   │   │   ├── profile/presentation/profile_tab.dart
    │   │   │   └── schedules/presentation/schedule_tab.dart
    │   │   └── shared/
    │   │       ├── models/campus_models.dart  # User, course, schedule, material, announcement
    │   │       └── widgets/campus_widgets.dart
    │   ├── test/widget_test.dart           # Placeholder test
    │   ├── android/ | ios/ | web/ | windows/ | macos/ | linux/
    │   └── pubspec.yaml
    │
    └── website/                            # Lecturer Web Portal (Next.js / TypeScript)
        ├── app/                            # App Router
        │   ├── layout.tsx                  # Root layout (Geist fonts, metadata)
        │   ├── globals.css
        │   ├── page.tsx                    # Public landing page
        │   ├── (auth)/
        │   │   ├── login/page.tsx
        │   │   └── forgot-password/page.tsx
        │   └── (dashboard)/
        │       ├── layout.tsx              # DashboardShell wrapper + auth guard
        │       ├── dashboard/page.tsx
        │       ├── courses/page.tsx
        │       ├── schedules/page.tsx
        │       ├── attendance/page.tsx
        │       ├── grades/page.tsx
        │       └── profile/page.tsx
        ├── features/
        │   ├── auth/{components,hooks,schemas,services,types}
        │   ├── dashboard/{components,services}
        │   ├── courses/{components,services}
        │   ├── schedules/{components,services}
        │   ├── attendance/{components,services}
        │   └── grades/{components,services}
        ├── components/
        │   ├── ui/                         # button, card, dialog, input, label, select, table, textarea, badge
        │   ├── common/                     # page-header, empty-state
        │   └── layout/dashboard-shell.tsx  # Sidebar + mobile navigation
        ├── lib/
        │   ├── api/client.ts               # Fetch wrapper + ApiError
        │   ├── auth/session.ts             # localStorage token/user session
        │   ├── validations/course.ts
        │   └── utils.ts
        ├── hooks/use-mounted.ts
        ├── types/index.ts                  # Shared domain TypeScript types
        ├── config/site.ts                  # App metadata, nav items, API base URL
        ├── public/
        ├── components.json
        ├── next.config.ts
        ├── package.json
        └── tsconfig.json
```

---

## Layer 1: Backend (`backend/`)

The backend is a **modular monolith / layered architecture** built with FastAPI, SQLAlchemy 2, Pydantic 2, and SQLite. It separates HTTP routing, domain modules, cross-cutting infrastructure, and shared utilities. It targets Python `>=3.12` (developed with Python 3.13).

### Design

- **API Layer (`app/api/v1/`)** — registers every module router under `/api/v1`.
- **Core Layer (`app/core/`)**
  - `config.py` — environment-driven settings (`APP_NAME`, `DATABASE_URL`, JWT, CORS).
  - `extensions.py` — SQLAlchemy engine/session, SQLite foreign-key pragma, `Base`, `init_db()`.
  - `security.py` — PBKDF2 password hashing and HS256 JWT creation/verification.
  - `dependencies.py` / `permissions.py` — DB session and role-based dependencies.
  - `exceptions.py` — consistent error envelope: `{"success": false, "error": {code, message, details}}`.
  - `middleware.py` — CORS and `X-Process-Time-Ms` timing header.
- **Domain Modules (`app/modules/`)** — each module owns its SQLAlchemy models, Pydantic schemas, and router; richer modules add `service.py` and `repository.py`.
- **Shared Kernel (`app/shared/`)** — constants, enums, repository interface, and response utilities.

### Startup Behavior

On startup, the app runs `init_db()` (creates any missing tables) and then `seed_database()`. Seeding is idempotent: it exits immediately if a user already exists.

Seeded demo data:

| Item | Value |
| --- | --- |
| Academic period | 2026/2027 Odd Semester (active) |
| Lecturer | `lecturer@campus.ac.id` / `lecturer123` — Dr. Budi Santoso, M.Kom. |
| Student | `student@campus.ac.id` / `student123` — Andi Pratama, NIM `2026101001` |
| Courses | IF301 Mobile Application Development, IF302 Web Engineering & Architecture, IF305 Database Systems & SQLite, IF308 Software Architecture & Design |
| Extras | Initial enrollment in IF301, two course materials, one campus announcement |

### API Overview

All routes are prefixed with `/api/v1`. Authentication uses `Authorization: Bearer <JWT>`.

| Method & Path | Access | Purpose |
| --- | --- | --- |
| `POST /auth/register` | Public | Register a student or lecturer account (creates profile) |
| `POST /auth/login` | Public | Obtain JWT + user profile |
| `GET /auth/me` | Authenticated | Current user with student/lecturer profile |
| `GET /users/me` | Authenticated | Base account detail |
| `PATCH /users/me` | Authenticated | Update full name |
| `GET /students` | Authenticated | List student profiles |
| `GET /lecturers` | Authenticated | List lecturer profiles |
| `GET /academic/periods` | Authenticated | List academic periods |
| `POST /academic/periods` | Lecturer | Create academic period |
| `GET /courses?search=` | Authenticated | List/search courses with counts, schedules, enrollment flag |
| `GET /courses/{id}` | Authenticated | Course detail |
| `GET /courses/materials/recent` | Authenticated | Recent materials across courses |
| `POST /courses` | Lecturer | Create course (optionally with schedules) |
| `PATCH /courses/{id}` | Lecturer | Update course |
| `DELETE /courses/{id}` | Lecturer | Delete course |
| `GET /courses/{id}/materials` | Authenticated | List course materials |
| `POST /courses/{id}/materials` | Authenticated | Add material (lecturer or student) |
| `PATCH /courses/{id}/materials/{material_id}` | Author / Lecturer | Update material |
| `DELETE /courses/{id}/materials/{material_id}` | Author / Lecturer | Delete material |
| `GET /schedules?course_id=&my_only=` | Authenticated | List schedules; `my_only` filters to student's enrolled courses |
| `POST /schedules` | Lecturer | Create schedule |
| `DELETE /schedules/{id}` | Lecturer | Delete schedule |
| `GET /enrollments/my` | Student | Active enrollments |
| `POST /enrollments` | Student | Enroll in a course (KRS) |
| `DELETE /enrollments/{course_id}` | Student | Drop enrollment |
| `GET /enrollments/course/{course_id}` | Lecturer | Enrolled students for a course |
| `GET /attendance/sessions?course_id=` | Authenticated | List attendance sessions |
| `POST /attendance/sessions` | Lecturer | Create session with optional student records |
| `GET /assessments/grades?course_id=` | Authenticated | List grades (students see only their own) |
| `POST /assessments/grades` | Lecturer | Record a grade and auto-compute letter grade |
| `GET /announcements` | Authenticated | List announcements |
| `POST /announcements` | Lecturer | Post announcement |
| `GET /health` | Public | Liveness/version check (outside `/api/v1`) |

The generated contract is available at `backend/docs/api/openapi.yaml`; when the server is running, interactive docs are at `/docs` and `/redoc`.

### Business Rules

- JWT is HS256 and expires after 1,440 minutes (24 hours) by default.
- Course codes are normalized to uppercase and must be unique.
- Student NIM, lecturer NIDN, and user email must be unique.
- New courses automatically attach the logged-in lecturer and the active academic period.
- Enrollment rejects duplicates, full courses (`capacity`), and enrollment beyond **24 credits** per semester.
- Dropping a course sets enrollment status to `dropped` instead of deleting history.
- Letter grades: `A >= 85`, `B >= 75`, `C >= 65`, `D >= 50`, otherwise `E` (percentage of `max_score`).
- Material edits/deletes are restricted to the author, except lecturers, who may manage any material.

---

## Layer 2: Student Mobile Application (`frontend/mobile/`)

Flutter app (Dart SDK `^3.13.7`) using a feature-first structure, a manual dependency-injection container, and shared domain models.

### Runtime Behavior

- `main.dart` → `bootstrap()` initializes `AppDependencies` and runs `CampusStudentApp`.
- The root `ListenableBuilder` switches between `LoginScreen` and `StudentShell` based on auth state.
- Session token and cached user are persisted with `shared_preferences`.
- `ApiClient` attaches the bearer token, decodes API errors, and uses a 12-second timeout.
- Base URL defaults to:
  - Android emulator: `http://10.0.2.2:8000/api/v1`
  - Web/desktop/iOS simulator: `http://127.0.0.1:8000/api/v1`
  - Users can override it from the login screen or profile tab.

### Screens & Features

- **Auth** — sign in, student self-registration (name, NIM, study program), demo-account autofill, API URL configuration.
- **Home** — welcome card, enrolled-course count, total SKS, enrolled course list, and campus announcements.
- **Courses** — two tabs (**My Courses** and **Catalog / KRS**), search, enroll/drop controls, and course detail.
- **Course Detail** — course info, schedule, capacity, enrollment action, materials list, bottom-sheet material submission (type, week, notes, URL), and deletion of the student's own materials.
- **Schedule** — personal weekly timetable derived from enrolled courses.
- **Profile** — student identity (NIM, program, semester), editable backend URL, and sign out.

### Dependencies

- `http` for REST calls
- `shared_preferences` for session storage
- `cupertino_icons`, `flutter_lints`

---

## Layer 3: Lecturer Web Portal (`frontend/website/`)

A Next.js App Router application using **Next.js `16.5.1`** (Turbopack), **React `19.3.1`**, **TypeScript `^5`**, **Tailwind CSS `4.3.3`**, and **shadcn** components (`base-nova` style with `@base-ui/react` and `lucide-react`).

### Runtime Behavior

- `lib/auth/session.ts` stores the JWT and user in `localStorage`.
- `components/layout/dashboard-shell.tsx` renders the sidebar/mobile navigation and redirects unauthenticated users to `/login`.
- `lib/api/client.ts` wraps `fetch`, injects the bearer token, and throws a typed `ApiError` from the backend error envelope.
- API base URL comes from `NEXT_PUBLIC_API_URL`, defaulting to `http://localhost:8000/api/v1`.

### Pages & Features

- **Landing (`/`)** — public overview of the portal and mobile app.
- **Login (`/login`)** — lecturer sign-in with demo-account autofill.
- **Forgot Password (`/forgot-password`)** — client-side reset-request confirmation screen (no backend endpoint yet).
- **Dashboard (`/dashboard`)** — metric cards (courses, enrollments, materials, weekly sessions), recent material feed, announcement feed, and a post-announcement modal.
- **Courses & Materials (`/courses`)** — search, create course with an initial schedule, delete course, and a detail modal with tabs for materials and enrolled students; materials can be added or deleted.
- **Schedules (`/schedules`)** — table of schedules plus create/delete actions.
- **Attendance (`/attendance`)** — attendance-session list and creation (date + topic).
- **Grades (`/grades`)** — grade table plus a modal to record a score and auto-computed letter grade.
- **Profile (`/profile`)** — lecturer account details (NIDN, department, academic title) loaded from `/auth/me`.
- **UI system** — reusable `ui/` primitives (button, card, dialog, input, label, select, table, textarea, badge), `common/` page header and empty state, and a responsive dashboard shell.

---

## Getting Started

### Prerequisites

- Python **3.12+** (3.13 recommended)
- Flutter SDK with Dart **3.13.7+**
- Node.js **20+** and npm

### 1. Backend

```bash
cd backend
python -m venv venv

# Windows
venv\Scripts\activate
# macOS / Linux
# source venv/bin/activate

pip install -r requirements/base.txt
copy .env.example .env      # cp .env.example .env on macOS/Linux
python run.py
```

The server starts at `http://localhost:8000`. The SQLite database (`campus.db`) is created and seeded automatically on first start.

- Health check: `http://localhost:8000/health`
- Swagger UI: `http://localhost:8000/docs`
- Re-seed manually: `python scripts/seed.py`

### 2. Lecturer Web Portal

```bash
cd frontend/website
npm install
npm run dev
```

Open `http://localhost:3000`. To point at a different backend, create `.env.local`:

```bash
NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1
```

### 3. Student Mobile App

```bash
cd frontend/mobile
flutter pub get
flutter run
```

If the backend runs on another host/port, change the URL from the login screen or the Profile tab. Android emulators should use `10.0.2.2` instead of `localhost`.

---

## Demo Accounts

| Role | Email | Password |
| --- | --- | --- |
| Lecturer | `lecturer@campus.ac.id` | `lecturer123` |
| Student | `student@campus.ac.id` | `student123` |

Both clients provide a one-tap demo-account autofill button.

---

## Backend Configuration

Settings are loaded from `backend/.env` via `pydantic-settings`:

| Variable | Default | Description |
| --- | --- | --- |
| `APP_NAME` | `Campus Academic System API` | Application title |
| `APP_VERSION` | `0.1.0` | API version |
| `ENVIRONMENT` | `development` | Runtime environment |
| `DEBUG` | `true` | Debug mode / uvicorn reload |
| `HOST` / `PORT` | `0.0.0.0` / `8000` | Bind address |
| `DATABASE_URL` | `sqlite:///.../campus.db` | SQLAlchemy database URL |
| `JWT_SECRET_KEY` | dev placeholder | **Change in production** |
| `JWT_ALGORITHM` | `HS256` | JWT signing algorithm |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | `1440` | Token lifetime |
| `CORS_ORIGINS` | localhost + `*` | Comma-separated allowed origins |

> The default `JWT_SECRET_KEY`, SQLite database, and wildcard CORS setting are development conveniences and must be replaced for production deployment.

---

## Current Limitations

- **Attendance records:** the API accepts per-student records, but the web UI currently creates session headers only (no per-student presence editor).
- **Forgot password:** the web flow is a UI placeholder; there is no password-reset endpoint yet.
- **Lecturer sign-up:** the backend supports lecturer registration, but the web portal exposes login only.
- **Course editing:** `PATCH /courses/{id}` exists, but the web UI only creates/deletes courses.
- **Mobile grades/attendance:** the student app focuses on KRS, schedules, materials, and announcements; grades and attendance are not yet surfaced there.
- **Automated tests:** backend `tests/` is empty and the Flutter test is a placeholder; `migrations/` is reserved while schema creation currently uses SQLAlchemy `create_all()`.

---

## Tech Stack Summary

| Layer | Stack |
| --- | --- |
| Backend | Python 3.12+, FastAPI 0.115, SQLAlchemy 2.0, Pydantic 2.10, PyJWT, SQLite |
| Mobile | Flutter, Dart 3.13.7, `http`, `shared_preferences`, Material 3 |
| Web | Next.js 16.5.1, React 19.3.1, TypeScript 5, Tailwind CSS 4.3.3, shadcn/base-ui, lucide-react |
| API Contract | OpenAPI 3.1 (`backend/docs/api/openapi.yaml`) |
