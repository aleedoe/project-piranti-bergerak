# Campus Academic System

A multi-platform campus academic management system designed for **students** and **lecturers**:

- **Students** access academic features on the go via the **Mobile Application** (`frontend/mobile`, Flutter).
- **Lecturers** manage courses, schedules, attendance, and grades via the **Web Portal** (`frontend/website`, Next.js).
- **Backend** (`backend`, Python) provides a centralized modular API and core services shared by both clients.

> **Project Status:** Architectural scaffolding is in place across all three layers. Directory structures, module boundaries, and starter templates are defined; domain logic and API endpoints are ready to be implemented.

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
                                   HTTP / REST
                            (docs/api/openapi.yaml)
                                        |
                                        v
+-------------------------------------------------------------------------------+
|                           Backend (backend/ - Python)                         |
|  +-----------------------+   +-----------------------+   +-----------------+  |
|  |   API Layer (app/api) |-->| Modules (app/modules) |-->| Core (app/core) |  |
|  +-----------------------+   +-----------------------+   +-----------------+  |
|                                         |                                     |
|                                         v                                     |
|                              +---------------------+                          |
|                              | Shared (app/shared) |                          |
|                              +---------------------+                          |
+-------------------------------------------------------------------------------+
```

---

## Architectural Layer Tree

```text
task/
├── README.md
├── backend/                                # Backend API & Core Services (Python)
│   ├── app/
│   │   ├── main.py                         # Application entry point
│   │   ├── api/                            # HTTP / REST presentation layer
│   │   ├── core/                           # Cross-cutting infrastructure layer
│   │   │   ├── config.py
│   │   │   ├── dependencies.py
│   │   │   ├── exceptions.py
│   │   │   ├── extensions.py
│   │   │   ├── middleware.py
│   │   │   ├── permissions.py
│   │   │   └── security.py
│   │   ├── modules/                        # Domain feature modules layer
│   │   │   ├── academic/
│   │   │   ├── announcements/
│   │   │   ├── assessments/
│   │   │   ├── attendance/
│   │   │   ├── auth/
│   │   │   ├── courses/
│   │   │   ├── enrollments/
│   │   │   ├── lecturers/
│   │   │   ├── schedules/
│   │   │   ├── students/
│   │   │   └── users/
│   │   └── shared/                         # Shared kernel layer
│   │       ├── constants/
│   │       ├── enums/
│   │       ├── interfaces/
│   │       └── utils/
│   ├── docs/
│   │   └── api/
│   │       └── openapi.yaml                # OpenAPI specification
│   ├── migrations/                         # Database migrations
│   ├── requirements/                       # Python dependencies
│   ├── scripts/                            # Maintenance & utility scripts
│   ├── tests/                              # Backend test suite
│   ├── config.py
│   ├── pyproject.toml
│   └── run.py
│
└── frontend/
    ├── mobile/                             # Student Mobile App (Flutter / Dart)
    │   ├── lib/
    │   │   ├── main.dart                   # App entry point
    │   │   ├── bootstrap.dart              # Startup initialization
    │   │   ├── di/
    │   │   │   └── injection.dart          # Dependency injection setup
    │   │   ├── core/                       # Core infrastructure (network, storage, routing, theme)
    │   │   ├── features/                   # Student-facing feature modules
    │   │   └── shared/                     # Shared widgets, models, and utilities
    │   ├── assets/
    │   ├── test/
    │   ├── android/ | ios/ | web/ | windows/ | macos/ | linux/
    │   └── pubspec.yaml
    │
    └── website/                            # Lecturer Web Portal (Next.js / TypeScript)
        ├── app/                            # App Router & Pages layer
        │   ├── layout.tsx
        │   ├── globals.css
        │   ├── page.tsx
        │   ├── (auth)/                     # Unauthenticated routes
        │   │   ├── login/page.tsx
        │   │   └── forgot-password/page.tsx
        │   └── (dashboard)/                # Authenticated lecturer workspace
        │       ├── layout.tsx
        │       ├── dashboard/
        │       ├── courses/
        │       ├── schedules/
        │       ├── attendance/
        │       ├── grades/
        │       └── profile/
        ├── features/                       # Domain feature modules
        │   ├── auth/
        │   │   ├── components/
        │   │   ├── hooks/
        │   │   ├── schemas/
        │   │   ├── services/
        │   │   └── types/
        │   ├── dashboard/
        │   ├── courses/
        │   ├── schedules/
        │   ├── attendance/
        │   └── grades/
        ├── components/                     # Shared UI & layout components
        │   ├── ui/button.tsx
        │   ├── common/
        │   └── layout/
        ├── lib/                            # Infrastructure & shared utilities
        │   ├── api/
        │   ├── auth/
        │   ├── validations/
        │   └── utils.ts
        ├── hooks/                          # Global React hooks
        ├── types/                          # Global TypeScript types
        ├── config/                         # App configuration
        ├── public/
        ├── components.json
        ├── next.config.ts
        ├── package.json
        └── tsconfig.json
```

---

## Layer 1: Backend (`backend/`)

The backend follows a **modular monolith / layered architecture** in Python (`venv` configured with Python 3.13), separating HTTP routing, domain modules, cross-cutting core infrastructure, and shared utilities.

### Directory & Layer Breakdown

- **Entry & Configuration**
  - `backend/run.py`, `backend/config.py`, `backend/pyproject.toml` — application runner, top-level config, and project metadata.
  - `backend/.env`, `backend/.env.example` — environment variable configuration.
  - `backend/requirements/` — dependency specifications.
  - `backend/app/main.py` — main application entry point.
- **API Layer (`backend/app/api/`)**
  - Exposes REST endpoints to the student mobile app and lecturer web portal, documented via `backend/docs/api/openapi.yaml`.
- **Core Infrastructure Layer (`backend/app/core/`)**
  - `config.py` — application settings and environment loading.
  - `dependencies.py` — shared request/service dependencies.
  - `exceptions.py` — centralized exception types and error handling.
  - `extensions.py` — framework and third-party extension setup.
  - `middleware.py` — request/response middleware pipeline.
  - `permissions.py` — role-based access control (e.g., student vs. lecturer permissions).
  - `security.py` — authentication, token handling, and security utilities.
- **Domain Modules Layer (`backend/app/modules/`)**
  - `users/` — base user account management.
  - `auth/` — authentication and session workflows.
  - `students/` — student profiles and academic records.
  - `lecturers/` — lecturer profiles and teaching assignments.
  - `academic/` — academic periods, semesters, and curriculum structure.
  - `courses/` — course catalog and course management.
  - `enrollments/` — student course enrollments.
  - `schedules/` — class and teaching schedules.
  - `attendance/` — attendance sessions and student check-ins.
  - `assessments/` — assignments, exams, and grading.
  - `announcements/` — campus and course announcements.
- **Shared Kernel (`backend/app/shared/`)**
  - `constants/`, `enums/`, `interfaces/`, `utils/` — shared constants, enumerations, contracts, and helper functions used across modules.
- **Supporting Directories**
  - `backend/migrations/` — database schema migrations.
  - `backend/scripts/` — administrative and maintenance scripts.
  - `backend/tests/` — automated test suite.
  - `backend/docs/api/openapi.yaml` — OpenAPI contract specification.

---

## Layer 2: Student Mobile Application (`frontend/mobile/`)

The student-facing client is built with **Flutter** (Dart SDK `^3.13.7`), structured around a **feature-first clean architecture** with dedicated dependency injection and shared UI layers.

### Directory & Layer Breakdown

- **Entry & Bootstrap**
  - `lib/main.dart` — application entry point (currently the default Flutter starter template).
  - `lib/bootstrap.dart` — startup initialization hook (environment, services, error handling).
  - `lib/di/injection.dart` — dependency injection container registration.
- **Core Layer (`lib/core/`)**
  - Cross-cutting mobile infrastructure (networking client, local storage, routing, theming, base error handling).
- **Features Layer (`lib/features/`)**
  - Encapsulated student-facing feature modules (e.g., schedules, attendance, courses, assessments, announcements, profile).
- **Shared Layer (`lib/shared/`)**
  - Reusable UI widgets, shared domain models, and common utilities.
- **Platform Targets & Assets**
  - Configured for `android/`, `ios/`, `web/`, `windows/`, `macos/`, and `linux/`, alongside `assets/` and `test/`.

---

## Layer 3: Lecturer Web Portal (`frontend/website/`)

The lecturer-facing web application is built with **Next.js `16.5.1`** (App Router, Turbopack), **React `19.3.1`**, **TypeScript `^5`**, **Tailwind CSS `4.3.3`**, and **shadcn** (`base-nova` style with `@base-ui/react` and `lucide-react`).

### Directory & Layer Breakdown

- **App Router / Pages Layer (`app/`)**
  - `app/layout.tsx` & `app/globals.css` — root layout (Geist Sans & Geist Mono fonts) and global Tailwind CSS styles.
  - `app/page.tsx` — root entry page (currently the default Next.js starter page).
  - `app/(auth)/` — unauthenticated route group:
    - `login/page.tsx` — lecturer sign-in page.
    - `forgot-password/page.tsx` — password recovery page.
  - `app/(dashboard)/` — authenticated lecturer workspace route group with a shared `layout.tsx`:
    - `dashboard/` — lecturer overview.
    - `courses/` — course management.
    - `schedules/` — teaching schedule management.
    - `attendance/` — student attendance management.
    - `grades/` — assessment and grade management.
    - `profile/` — lecturer profile settings.
- **Features Layer (`features/`)**
  - Domain-organized feature modules: `auth/`, `dashboard/`, `courses/`, `schedules/`, `attendance/`, and `grades/`.
  - Each feature is structured with internal sub-layers (as seen in `features/auth/`):
    - `components/` — feature-specific UI components.
    - `hooks/` — feature-specific React hooks.
    - `schemas/` — validation schemas.
    - `services/` — API integration services.
    - `types/` — feature TypeScript types.
- **Components Layer (`components/`)**
  - `components/ui/` — base design-system primitives (e.g., `button.tsx`).
  - `components/common/` — reusable domain-agnostic UI components.
  - `components/layout/` — application shell, navigation, and dashboard layout components.
- **Infrastructure & Shared Utilities (`lib/`, `hooks/`, `types/`, `config/`)**
  - `lib/api/` — HTTP/API client layer.
  - `lib/auth/` — authentication and session utilities.
  - `lib/validations/` — shared validation logic.
  - `lib/utils.ts` — utility helpers (e.g., class merging).
  - `hooks/`, `types/`, `config/` — global React hooks, TypeScript definitions, and site configuration.
