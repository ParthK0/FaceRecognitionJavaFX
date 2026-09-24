# Comprehensive Engineering, Architecture & Security Audit: AetherFace AI

> **Auditor Role**: Senior Software Engineer, Software Architect, Security Engineer, UI/UX Engineer, Backend Engineer, DevOps Engineer, and Code Reviewer.  
> **Repository**: `FaceRecognitionJavaFX` (AetherFace AI Platform)  
> **Date**: September 2026  
> **Status**: Read-Only Comprehensive Audit & Modernization Roadmap

---

## Table of Contents
1. [Understand the Project First](#1-understand-the-project-first)
2. [Current Flaws Matrix](#2-find-current-flaws)
3. [Security Audit](#3-security--comprehensive-audit)
4. [Frontend Flaws](#4-frontend-flaws)
5. [UI Design & Product Audit](#5-ui-design-audit)
6. [Backend Flaws](#6-backend-flaws)
7. [API Audit](#7-api-audit)
8. [Database Audit](#8-database-audit)
9. [Performance Audit](#9-performance-audit)
10. [Code Quality & Refactoring](#10-code-quality)
11. [Dependency Audit](#11-dependency-audit)
12. [Testing Audit](#12-testing-audit)
13. [Error Handling & Resilience](#13-error-handling)
14. [Deployment Audit & Vercel Architecture](#14-deployment-audit--vercel-architecture)
15. [Scalability Analysis](#15-scalability)
16. [Product & Feature Gaps](#16-product--feature-gaps)
17. [Portfolio Quality Assessment](#17-portfolio-quality)
18. [Top 10 "Low-Hanging Fruit" Improvements](#18-low-hanging-fruit)
19. [Top 10 Biggest Problems](#19-biggest-problems)
20. [Top 20 Improvements Worth Making](#20-top-improvements)
21. [Before vs. After Comparison](#21-before-vs-after)
22. [Final Practical 10-Phase Roadmap](#22-final-recommendation)

---

## 1. Understand the Project First

### 1.1 What Does This Project Currently Do?
This repository is currently in a **hybrid transition state between a legacy university desktop project and an unfinished enterprise web modernization**:

1. **The Legacy Core (`src/main/java/com/myapp/`)**:
   - A Java 17 + JavaFX 20 + OpenCV/JavaCV + MySQL desktop application.
   - It features CLI terminal loops (`AttendanceSystem.java`, `DeepLearningMain.java`) and a basic desktop camera window (`CameraUI.java`).
   - Built to train classical LBPH/Eigenface recognizers and run an OpenCV Caffe DNN detector (`res10_300x300_ssd`) alongside an OpenFace Torch model (`openface.nn4.small2.v1.t7`, 128-dimensional).
2. **The Modernized Web Stack (`backend/` & `frontend/`)**:
   - **Backend**: Spring Boot 3.3.4 (Java 21) REST & STOMP WebSocket service interfacing with PostgreSQL 16 + `pgvector` for 512-dimensional vector similarity search.
   - **Frontend**: A React 19 + Vite single-page application (`frontend/src/App.jsx`) designed as a biometric operations dashboard with a WebRTC camera feed, student roster, audit logs, and analytics.
   - **Prototype Mockup (`web/`)**: An early, static HTML5/CSS3/vanilla JS proof-of-concept (`web/index.html`).

### 1.2 The Biometrics Facade (Critical Discovery)
While the project claims to be an *"ONNX ArcFace edge inference with pgvector HNSW matching"* platform:
* **The frontend does not detect or extract faces**: In `frontend/src/App.jsx` (lines 109–132), activating the camera draws a hardcoded, static blue rectangle (`ctx.strokeRect(280, 100, 240, 280)`) and writes `"ArcFace 512-D | pgvector HNSW: 0.96"`. It never sends frames or vectors to `/api/recognize`.
* **Registration generates fake vectors**: In `frontend/src/App.jsx` (lines 143–148), student enrollment generates 512 random JavaScript math floats (`Math.random() * 0.2 - 0.1`) and stores them as "biometric data".
* **The backend never executes ONNX inference**: The dependency `com.microsoft.onnxruntime` is imported in `backend/pom.xml`, but neither `OrtEnvironment` nor any ONNX session is ever initialized in Java code. The backend simply accepts raw vector strings and runs PostgreSQL vector math.

### 1.3 End-to-End System Workflow (Current State)

```mermaid
sequenceDiagram
    autonumber
    actor User as User / Admin
    participant Frontend as React 19 SPA (App.jsx)
    participant Backend as Spring Boot 3.3 (Java 21)
    participant DB as PostgreSQL 16 (pgvector)

    Note over Frontend: Polling timer fires every 6000ms
    Frontend->>Backend: GET /api/stats, /api/attendance, /api/students
    Backend->>DB: SELECT count, findTop50RecentAttendance, findByActiveTrue
    DB-->>Backend: Records / Entities (with Eager N+1 queries)
    Backend-->>Frontend: JSON payload
    Frontend-->>User: Re-renders tables & stats

    Note over User, Frontend: User clicks "Register Student"
    User->>Frontend: Fills Name, Roll No, Email
    Note over Frontend: Generates 512 random numbers via Math.random()
    Frontend->>Backend: POST /api/students/register (Unauthenticated payload with raw vector string)
    Note over Backend: Fails with 401 Unauthorized if Spring Security JWT is enforced!
    Backend->>DB: INSERT INTO students, INSERT INTO face_embeddings
    DB-->>Backend: Saved Entities
    Backend-->>Frontend: 200 OK { status: "SUCCESS" }
```

---

## 2. Find Current Flaws

| Severity | Area | File / Location | Problem | Why It Matters | Recommended Fix | Expected Benefit | Difficulty |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 🔴 | Security | `backend/.../controller/AuthController.java` (L49-65) | Unauthenticated user registration with arbitrary role assignment (`payload.getOrDefault("role", "FACULTY")`) | Anyone can make a POST request with `{"role": "ADMIN"}` and gain total administrative access. | Remove public registration or restrict role assignment to `ROLE_USER`; restrict admin creation to authenticated Superadmins. | Eliminates privilege escalation vulnerability. | Low |
| 🔴 | Architecture | `frontend/src/App.jsx` (L109-168) | Mock camera box and random math vectors (`Math.random()`) for face registration | Biometric system is entirely simulated on the web client; no real computer vision or recognition occurs. | Integrate client-side TensorFlow.js / ONNX Web (e.g. MediaPipe / InsightFace) or stream frames to backend ONNX ArcFace service. | Converts mock demo into a real working AI biometric platform. | High |
| 🔴 | Security | `backend/.../security/SecurityConfig.java` vs `frontend/src/App.jsx` | Client-Server Auth Contract Broken | `/api/students/register` and `/api/export/**` require JWT authentication, but the frontend has no login screen and passes no JWT token. | Implement full JWT authentication flow on frontend (login page, token storage, Axios/fetch interceptor). | Restores functional registration and export in production. | Medium |
| 🔴 | Security | `backend/src/main/resources/application.yml` | Hardcoded default secrets in source control | Default JWT secret and biometric master key are committed in plain text. | Require environment variable injection without default fallback in production profile; validate minimum length at boot. | Prevents token forgery and unauthorized biometric decryption. | Low |
| 🟠 | Security | `backend/.../security/SecurityConfig.java` (L67-70) | Permissive CORS: Wildcard origins (`*`) with credentials allowed (`allowCredentials(true)`) | Violates browser security model; modern browsers block credentialed requests with wildcard origins; opens CSRF-style vectors. | Restrict origins to explicitly configured frontend domains via environment variables (e.g. `https://your-app.vercel.app`). | Compliant, secure cross-origin resource sharing. | Low |
| 🟠 | Database | `backend/.../repository/AttendanceRepository.java` (L22-23) | JPQL `@Query` overrides `findTop50` limit | In Spring Data JPA, an explicit `@Query` without `LIMIT` or `Pageable` ignores the method name prefix `Top50`. It loads the entire table into memory! | Add `org.springframework.data.domain.Pageable` or rewrite with native query / `LIMIT 50`. | Prevents catastrophic OOM when attendance table reaches tens of thousands of rows. | Low |
| 🟠 | Database | `backend/.../entity/Student.java`, `Attendance.java` | `FetchType.EAGER` on multiple `@ManyToOne` associations | Triggers severe N+1 query cascades when listing students or querying attendance. | Switch all relationships to `FetchType.LAZY` and use `@EntityGraph` or explicit JPQL `JOIN FETCH`. | Eliminates dozens of redundant database round-trips. | Medium |
| 🟠 | Performance | `frontend/src/App.jsx` (L78) | Continuous 6-second HTTP polling despite WebSocket dependencies | Spams backend with 3 simultaneous API calls every 6 seconds while STOMP/SockJS dependencies sit idle. | Wire up `@stomp/stompjs` to subscribe to `/topic/attendance` and `/topic/stats`. | Massive network reduction, real-time push latency (<50ms). | Medium |
| 🟡 | Architecture | `frontend/src/App.jsx` | 529-line single-file monolith containing entire UI, forms, state, canvas, and styles | High risk of state bugs, zero code reuse, impossible to test or maintain. | Break into modular component hierarchy: `components/dashboard/`, `components/camera/`, `components/students/`, `hooks/`. | Clean codebase, modular re-renders, maintainable architecture. | Medium |
| 🟡 | Backend | `backend/.../controller/StudentController.java`, `AttendanceController.java` | Missing pagination and search filtering | `getAllStudents()` loads all active students into a single in-memory array. | Implement Spring Data `Pageable`, `size`, `page`, and search parameters. | Stable response payloads regardless of student body size. | Medium |
| 🟡 | Backend | Entire Controller Layer | Unvalidated raw `Map<String, Object>` payloads instead of validated DTOs | No input validation, type coercion errors, silent failures, security bypass. | Introduce record/class DTOs with `@Valid`, `@NotBlank`, `@Email`, `@Pattern`. | Clear API contracts, automatic validation error handling. | Medium |
| 🟢 | Frontend | `frontend/src/App.css` | 185 lines of leftover Vite boilerplate CSS | Dead code (`#next-steps`, `.hero`, `.ticks`, `#docs`) shipping with production bundle. | Delete `App.css` or repurpose for scoped component styles. | Cleaner bundle, zero dead CSS rules. | Low |

---

## 3. Security — Comprehensive Audit

### 3.1 Hardcoded Secrets & Weak Secrets Handling
* **Current Implementation**: In `backend/src/main/resources/application.yml` (lines 32–35), fallback defaults are hardcoded:
  ```yaml
  jwt-secret: ${JWT_SECRET:aetherface_enterprise_super_secret_jwt_key_2026_minimum_32_characters}
  master-key: ${BIOMETRIC_MASTER_KEY:FaceRecognitionEnterpriseKey2026}
  ```
  In `init-pgvector.sql` (line 100), the default admin password hash is seeded: `admin123`.
* **Attack / Problem**: If an operator starts the container without specifying environment variables, the default keys are active. An attacker knowing these public GitHub defaults can sign their own JWTs and decrypt biometric assets.
* **Fix**: Remove defaults in production configurations; use fail-fast validation in Spring (`@Value("${JWT_SECRET}")` without default). Use secrets management (e.g. Doppler, AWS Secrets Manager, or platform env variables).
* **Verification**: Verify backend fails to start up if `JWT_SECRET` is unset.

### 3.2 Broken Registration & Privilege Escalation
* **Current Implementation**: `AuthController.java` (lines 49–65) exposes `/api/auth/register` with `permitAll()`:
  ```java
  String role = payload.getOrDefault("role", "FACULTY");
  User user = new User(username, passwordEncoder.encode(password), fullName, role);
  ```
* **Attack / Problem**: Any anonymous client can send:
  ```json
  POST /api/auth/register
  { "username": "hacker", "password": "123", "fullName": "Attacker", "role": "ADMIN" }
  ```
  The system grants full `ROLE_ADMIN` privileges immediately.
* **Fix**: Force `role` to `ROLE_STUDENT` or `ROLE_FACULTY` for self-registration, or restrict admin creation to pre-existing admins using `@PreAuthorize("hasRole('ADMIN')")`.
* **Verification**: Send request with `role: "ADMIN"`; verify HTTP 403 or fallback to low-privilege role.

### 3.3 Insecure Cryptographic Padding in `JwtUtil`
* **Current Implementation**: In `JwtUtil.java` (lines 24–27):
  ```java
  if (keyBytes.length < 32) {
      byte[] padded = new byte[32];
      System.arraycopy(keyBytes, 0, padded, 0, Math.min(keyBytes.length, 32));
      this.key = Keys.hmacShaKeyFor(padded);
  }
  ```
* **Attack / Problem**: If an admin provides a short password (e.g., "secret"), the remaining 26 bytes are all null bytes (`0x00`). This drastically reduces the entropy of HMAC-SHA256, enabling offline brute-force attacks on JWT tokens.
* **Fix**: Throw an `IllegalArgumentException` on application startup if the configured secret is under 32 bytes (256 bits).

### 3.4 Overly Permissive CORS Policy
* **Current Implementation**: `SecurityConfig.java` (lines 67–70):
  ```java
  configuration.setAllowedOriginPatterns(List.of("*"));
  configuration.setAllowCredentials(true);
  ```
* **Attack / Problem**: Wildcard origins paired with credentials allow malicious third-party websites to make authenticated cross-origin requests using stolen credentials if browser checks are bypassed or misconfigured.
* **Fix**: Replace `*` with an explicit whitelist loaded from `application.yml` (e.g., `${APP_CORS_ALLOWED_ORIGINS}`).

### 3.5 Missing Token Invalidation & Stateless User Verification
* **Current Implementation**: `JwtAuthenticationFilter.java` extracts the username and role directly from the JWT claims and injects them into the `SecurityContextHolder`. It never verifies whether the user still exists in the database or if `user.isActive()` is `false`.
* **Attack / Problem**: If an employee or student is deactivated or deleted, their existing JWT remains fully valid until expiration (24 hours).
* **Fix**: Implement a Redis token revocation blocklist or query `UserRepository` to ensure `isActive == true` during filter execution.

### 3.6 Missing Rate Limiting
* **Current Implementation**: No rate limiting filters or Bucket4j integration exist on `/api/auth/login` or `/api/recognize`.
* **Attack / Problem**: Brute-force credential stuffing attacks against passwords, and denial-of-service / resource exhaustion attacks on vector searches.
* **Fix**: Add a Bucket4j filter or Redis-backed rate limiter on all authentication and inference endpoints (e.g. 5 requests/sec per IP).

---

## 4. Frontend Flaws

### 4.1 Architecture Flaws
* **Monolithic `App.jsx`**: 529 lines of code handling all four views (Dashboard, Camera, Roster, Reports), state management, network polling, form handling, modal management, and canvas drawing.
* **Lack of State Management**: State is held in multiple detached `useState` variables in the root component. Changes cause full component tree re-renders.
* **Hardcoded Network Configurations**: `App.jsx` (line 20) hardcodes `const API_BASE = 'http://localhost:8080/api';`. The `.env.production` file is empty. Any build deployed to Vercel will attempt to query the client's local computer.
* **Dead Dependencies**: `@stomp/stompjs` and `sockjs-client` are installed in `package.json`, but never imported or initialized in `frontend/src`.

### 4.2 UX & User Flow Flaws
* **No Authentication Experience**: The frontend acts as an unauthenticated kiosk with admin powers (Register Student button), yet the backend requires authentication for those exact endpoints. There is no Login, Logout, or Session indicator.
* **Missing Error Boundaries & Feedback**: Network failures log to `console.warn` without notifying the user. When the backend is offline, the UI silently displays empty tables with no feedback.
* **Primitive Modal UX**: The registration modal uses native `alert()` dialogs for success and error handling (`alert('Error: ' + err.message)`).
* **Missing Empty States**: If there are zero students, the roster displays an empty table grid without an onboarding CTA.

### 4.3 Responsive Design Flaws
* **Fixed Width Sidebar**: The sidebar is fixed at `280px` (`width: 280px`). On mobile devices (<768px), it does not collapse into a hamburger drawer; it crushes the main viewport content.
* **Unresponsive Data Tables**: Tables lack mobile card view fallbacks or responsive scrolling wrappers on smaller phone screens.
* **Fixed Canvas / Video Dimensions**: Video feed wrapper has fixed dimensions (`width={800} height={450}`), which causes horizontal overflow on screens under 850px.

### 4.4 Accessibility (a11y)
* **Missing Form Labels**: Inputs in the enrollment modal lack `id` attributes linked to `<label htmlFor="...">`.
* **Non-Semantic Interactive Elements**: Tab navigators use `<button>` elements without `aria-selected`, `role="tab"`, or `aria-controls`.
* **Canvas Accessibility**: The recognition canvas lacks `aria-label` or fallback description for screen readers.

---

## 5. UI Design Audit

### 5.1 Why Does This UI Look Like a Student Project?
1. **Gimmicky Metrics**: Displaying a stat card that hardcodes `"Vector Search: < 1.2ms"` regardless of actual query times looks like a prototype pitch rather than real software.
2. **Artificial AI Overlays**: A canvas drawing a fixed static bounding box (`strokeRect(280, 100, 240, 280)`) with hardcoded text `"ArcFace 512-D | pgvector HNSW: 0.96"` is an obvious student demo trick that instantly breaks credibility in front of senior engineers.
3. **Inconsistent Typography & Spacing**:
   - `index.css` defines `--font-heading: 'Outfit'` and `--font-main: 'Inter'`, but inline styles randomly override fonts: `<h2 style={{ fontFamily: 'var(--font-heading)' }}>` vs `<span style={{ fontSize: 12 }}>`.
   - Card padding alternates between 16px, 20px, and 24px without adhering to an 8pt grid system.
4. **Poor Status Color Semantics**: Badges use pure hex colors without accessible dark-mode background tints.
5. **No Data Density Controls**: The student table is oversized, wasting vertical screen real estate without filtering, search bars, or column sorting.

### 5.2 Concrete UI/UX Improvements
* **Standardize on an 8px Spacing Scale**: Ensure all gaps, padding, and margins are multiples of 8px (`gap-2` = 8px, `gap-4` = 16px, `p-6` = 24px).
* **Replace Fake Overlays with Real Feedback**: When real face detection is running, draw dynamic bounding boxes from actual detector outputs. When idle, show an intuitive target viewfinder with face alignment guides.
* **Add a Modern Notification System**: Replace `alert()` with a modern toast notification system (e.g. `sonner` or custom glassmorphism toasts).
* **Search, Filter & Pagination Bar**: Add a unified filter bar above the student roster with search by name/roll number, course dropdown filter, and pagination controls.

---

## 6. Backend Flaws

### 6.1 Architecture & Service Design
* **Dead Code in Core Logic**: `BiometricSecurityService.java` implements AES-256-GCM encryption/decryption routines, but is **never injected or called anywhere in the application**.
* **Phantom ONNX Dependency**: The `backend/pom.xml` imports ONNX Runtime, but no code loads models or executes inference.
* **Business Logic inside Controllers**: In `AuthController.java` (lines 60–61), user instantiation, encoding, and persistence occur directly inside the controller method instead of an `AuthService`.
* **Missing Global Exception Handler**: The backend lacks a `@RestControllerAdvice`. Exceptions cause Spring Boot default whitelabel error pages or 500 internal server responses with leaked stack traces.

### 6.2 N+1 Database Queries
* In `Student.java` and `Attendance.java`, associations are configured with `FetchType.EAGER`.
* Calling `getAllStudents()` triggers 1 query to fetch students, plus $N$ individual queries to fetch each student's `Course`.
* Calling `getAttendance()` triggers 1 query for attendance, plus $N$ queries for students, plus $N$ queries for courses.

---

## 7. API Audit

### Detailed Endpoint Analysis

| Endpoint | Method | Status | Auth Required? | Issues Identified | Recommended Redesign |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `/api/auth/login` | `POST` | 200 / 401 | No | Uses `Map<String, String>`; returns raw JWT without refresh token | `POST /api/v1/auth/login` accepting `LoginRequestDTO`, returning `AuthResponseDTO` with HTTP-only refresh cookie |
| `/api/auth/register` | `POST` | 200 / 400 | No | Anyone can register with `role: "ADMIN"`; no password complexity validation | `POST /api/v1/auth/register` restricted to authorized roles with `@Valid RegisterRequestDTO` |
| `/api/stats` | `GET` | 200 | No | Returns unformatted Map; calculations are executed synchronously on every request | `GET /api/v1/analytics/overview` backed by Redis cache with 30s TTL |
| `/api/students` | `GET` | 200 | No | Returns unpaginated array; converts entities to maps manually in controller | `GET /api/v1/students?page=0&size=20&search=...` returning `Page<StudentResponseDTO>` |
| `/api/students/register` | `POST` | 200 / 400 | Yes (Spring) / No (UI) | Auth mismatch; accepts raw unvalidated vector strings; uses `Map<String, Object>` | `POST /api/v1/students` with `@Valid StudentRegistrationDTO` and base64 face image or verified vector |
| `/api/attendance` | `GET` | 200 | No | Name should be plural; unpaginated; ignores limit in JPQL | `GET /api/v1/attendance?date=...&courseId=...&page=0&size=50` |
| `/api/recognize` | `POST` | 200 / 400 | No | Accepts raw string vector without validation of dimensions or normalization | `POST /api/v1/biometrics/verify` with normalized 512-D float array payload |
| `/api/export/csv` | `GET` | 200 | Yes (Spring) / No (UI) | Hardcodes top 50 rows; doesn't allow filtering by date range or course; UI can't pass JWT via `window.open` | `GET /api/v1/attendance/export?startDate=...&endDate=...` passing JWT via Bearer header or signed one-time download ticket |

---

## 8. Database Audit

### 8.1 Schema & Constraints Analysis
1. **Duplicate Attendance Check-In Bug**:
   In `init-pgvector.sql` (line 65):
   ```sql
   UNIQUE (student_id, course_id, attendance_date)
   ```
   In SQL, `NULL != NULL`. When a student checks in without an explicit `course_id` (which happens frequently via the general kiosk stream where `course_id` is `null`), PostgreSQL's standard UNIQUE constraint **allows duplicate records for the same student on the same day**.
   * *Fix*: In PostgreSQL 15+, use `UNIQUE NULLS NOT DISTINCT (student_id, course_id, attendance_date)` or enforce non-null `course_id`.
2. **Missing Database Indexes**:
   - `attendance(attendance_date, attendance_time)`: Missing composite B-Tree index for fast daily filtering.
   - `students(roll_number)`: Marked as `VARCHAR(50) NOT NULL` but lacks a `UNIQUE` constraint or index in `init-pgvector.sql`.
3. **pgvector HNSW Configuration**:
   The index is defined as:
   ```sql
   CREATE INDEX IF NOT EXISTS idx_face_embeddings_hnsw 
   ON face_embeddings 
   USING hnsw (embedding_vector vector_cosine_ops)
   WITH (m = 16, ef_construction = 64);
   ```
   While this is syntactically correct, for enterprise datasets (>10,000 vectors), `ef_search` needs to be set dynamically in the transaction session (e.g. `SET hnsw.ef_search = 100;`) to balance recall and latency.

---

## 9. Performance Audit

### 9.1 Frontend Bottlenecks
* **Redundant Polling Storm**: In `App.jsx` (line 78), `setInterval(fetchDashboardData, 6000)` fires every 6 seconds. If 20 browser tabs are left open, they generate 600 HTTP requests per minute against the backend.
* **Canvas Animation Loop**: `requestAnimationFrame(renderBoxes)` runs continuously at 60Hz even when no face is in view, chewing up CPU/GPU cycles unnecessarily.

### 9.2 Backend Bottlenecks
* **Missing Query Caching for Stats**: The `/api/stats` endpoint runs 3 separate count queries (`countByActiveTrue()`, `count()`, `countByAttendanceDate()`) on every single poll. These should be cached with a 15–30 second TTL.
* **Synchronous Native Vector Query**: Vector search runs synchronously inside the servlet container thread. Under heavy kiosk loads, this will exhaust the Hikari connection pool (`maximum-pool-size: 20`).

---

## 10. Code Quality

### Top 5 Code Quality Issues
1. **Leftover University Spaghetti Code**: The root directory contains legacy CLI runners (`AttendanceSystem.java`, `DeepLearningMain.java`) mixed with desktop JavaFX controllers and raw JDBC connections (`Database.java`) pointing to MySQL with hardcoded passwords.
2. **Untyped Payloads (`Map<String, Object>`)**: All controllers pass untyped maps instead of strongly-typed Java DTOs.
3. **Manual DTO Mapping in Loops**: Controllers contain manual `for` loops converting entities to `HashMap<String, Object>`.
4. **Dead Boilerplate**: `frontend/src/App.css` contains default Vite template styles not used anywhere.
5. **Swallowed Exceptions**: `WebSocketNotificationService.java` (line 21) catches generic `Exception` and calls `System.err.println()`. Proper SLF4J logging (`@Slf4j`) must be used.

---

## 11. Dependency Audit

### Backend (`backend/pom.xml`)
* **`onnxruntime` (v1.18.0)**: Unused in code. Either implement real ONNX inference in Java or remove it to save 50MB+ in Docker image size.
* **`jjwt` (v0.12.5)**: Modern, clean library. Correctly configured.
* **`postgresql` (Runtime)**: Correct driver for pgvector.
* **Missing**: `springdoc-openapi-starter-webmvc-ui` (Swagger/OpenAPI documentation is completely missing).

### Frontend (`frontend/package.json`)
* **`react` & `react-dom` (v19.2.8)**: Modern React 19.
* **`@stomp/stompjs` & `sockjs-client`**: Present in dependencies but completely orphaned in code.
* **Missing**: A routing library (`react-router-dom`), a component library or Tailwind CSS, an HTTP client with interceptors (`axios`), and a test framework (`vitest`).

---

## 12. Testing Audit

* **Current Status**:
  - `backend/src/test`: **Does not exist**. Zero tests.
  - `frontend/src`: Zero tests.
  - Root `src/test`: Two outdated JUnit 4 tests for OpenCV DLL loading.
* **Required Test Coverage Plan**:
  1. **Backend Unit Tests**:
     - `JwtUtilTest`: Verify token generation, expiration, role extraction, invalid signature rejection.
     - `FaceRecognitionEngineTest`: Mock `FaceEmbeddingRepository` and test threshold cutoffs (below 0.65 rejected, above 0.65 marked present).
  2. **Backend Integration Tests (`@SpringBootTest`, Testcontainers)**:
     - Spin up real PostgreSQL + `pgvector` container with Testcontainers.
     - Verify HNSW cosine distance search on real 512-D vectors.
     - Test duplicate attendance prevention logic.
  3. **Frontend Tests**:
     - Vitest + React Testing Library for Roster, Enrollment form validation, and Auth state.

---

## 13. Error Handling

| Failure Scenario | Current Behavior | Production Behavior Required |
| :--- | :--- | :--- |
| **Database Unavailable** | Backend crashes on startup or throws unhandled `CannotCreateTransactionException` (500) | Healthcheck turns unhealthy; Spring retry with backoff; friendly 503 Service Unavailable |
| **Network Disconnects** | Frontend polling silently logs to `console.warn`; UI displays stale data | Persistent reconnection banner ("Reconnecting to AetherFace Cloud..."); offline queueing |
| **Invalid Vector Format** | Native SQL query crashes with PostgreSQL syntax error | Validation constraint checks vector dimensions and float parsing before querying database |
| **Expired Auth Token** | API returns 403 Forbidden; frontend freezes or fails silently | Axios interceptor intercepts 401, attempts token refresh or redirects cleanly to `/login` |

---

## 14. Deployment Audit & Vercel Architecture

### 14.1 The Deployment Reality
Deploying via **Vercel** requires understanding the architectural boundaries:
* **Vercel is designed for Static Sites, Jamstack, and Serverless Edge/Node.js Functions.**
* **Vercel CANNOT run your Spring Boot JAR or your PostgreSQL database.** A Spring Boot application is a persistent JVM service (Java 21) requiring sustained memory, multithreading, and WebSocket connections (`/ws`), which serverless platforms do not support.

### 14.2 Production Deployment Architecture

```mermaid
graph LR
    Client[Web Browser / Kiosk Camera] -->|HTTPS / WSS| Vercel[Vercel Edge Network\nReact 19 Vite SPA]
    Vercel -->|Vercel Rewrites / Reverse Proxy| Backend[Render / Railway / AWS App Runner\nDockerized Spring Boot 3.3]
    Backend -->|Native Vector Query| DB[(Managed PostgreSQL 16 + pgvector\nNeon / Supabase / Railway)]
```

### 14.3 Complete Step-by-Step Vercel Deployment Plan

#### Step 1: Deploy Database (Neon or Supabase)
1. Create a PostgreSQL 16 database on **Neon.tech** or **Supabase** (both provide built-in `pgvector` support).
2. Execute `init-pgvector.sql` in the SQL Editor to enable `CREATE EXTENSION vector;` and create tables.

#### Step 2: Deploy Spring Boot Backend (Railway or Render)
1. Connect your GitHub repository to **Railway.app** or **Render.com**.
2. Set root directory to `backend`.
3. Select Dockerfile deployment (uses `backend/Dockerfile`).
4. Configure Environment Variables:
   - `SPRING_DATASOURCE_URL`: `jdbc:postgresql://<host>:5432/<dbname>?sslmode=require`
   - `SPRING_DATASOURCE_USERNAME`: `<db_user>`
   - `SPRING_DATASOURCE_PASSWORD`: `<db_password>`
   - `JWT_SECRET`: Generate a secure 64-character random string.
   - `APP_CORS_ALLOWED_ORIGINS`: `https://your-aetherface.vercel.app`

#### Step 3: Configure and Deploy Frontend to Vercel
1. Update `frontend/src/App.jsx` to consume environment variables:
   ```javascript
   const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api';
   ```
2. Add a `vercel.json` in `frontend/` to handle SPA routing and reverse-proxy API requests:
   ```json
   {
     "rewrites": [
       {
         "source": "/api/:path*",
         "destination": "https://your-backend.railway.app/api/:path*"
       },
       {
         "source": "/(.*)",
         "destination": "/index.html"
       }
     ]
   }
   ```
3. In Vercel Project Settings:
   - **Root Directory**: `frontend`
   - **Framework Preset**: `Vite`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
   - **Environment Variables**: `VITE_API_BASE_URL=https://your-backend.railway.app/api`

---

## 15. Scalability

* **At 100 Users**: Current setup works fine locally.
* **At 1,000 Users**:
  - `getAllStudents()` and `getAttendance()` choke due to N+1 queries.
  - The 6-second polling will saturate HikariCP pool connections.
* **At 10,000 Users**:
  - `findTop50RecentAttendance()` without pagination fetches 50,000+ rows into heap memory, triggering JVM garbage collection pauses.
  - Sequential vector searches degrade; HNSW index requires tuning `m = 16`, `ef_construction = 128`.
* **At 100,000 Users**:
  - Monolithic database requires read-replicas for attendance ledger queries.
  - Ingestion of recognition events must move to an asynchronous message queue (e.g. RabbitMQ or Apache Kafka) before persisting to PostgreSQL.

---

## 16. Product / Feature Gaps

* **Essential (Must Have)**:
  - Real client-side face detection using `@vladmandic/face-api` or MediaPipe in the React frontend.
  - Real JWT login screen and role-based permissions (Admin vs Faculty vs Student).
  - Proper pagination and date filtering on attendance logs.
* **Valuable (High Impact)**:
  - Liveness detection (anti-spoofing to prevent holding up a photo on a phone).
  - WebSocket STOMP real-time live attendance feed on the dashboard.
* **Advanced (Engineering Wow-Factor)**:
  - Edge ONNX inference generating genuine 512-D embeddings directly in the browser via WebAssembly (Wasm) or WebGPU.
* **Unnecessary (Avoid for Now)**:
  - Full microservices or Kubernetes clusters (adds operational overhead without practical benefit for a portfolio project).

---

## 17. Portfolio Quality

### 17.1 What is Already Impressive?
* Utilizing **PostgreSQL with `pgvector` and HNSW indexing** for sub-millisecond biometric cosine similarity matching is a modern, high-value engineering design choice.
* Spring Boot 3.3 + Java 21 LTS with multi-stage Docker containerization shows solid enterprise backend foundation.

### 17.2 What Currently Looks Like a Student Project?
* Fake canvas bounding boxes and random math vectors for face registration.
* Committing legacy JavaFX and MySQL code in the same repo alongside Spring Boot and React.
* Hardcoded secrets in `application.yml` and `db.properties`.
* Monolithic 500-line `App.jsx` with native `alert()` calls.

### 17.3 Key Concepts This Project Can Showcase on a Resume
1. **Applied AI & Edge Inference**: Real-time face detection & embedding extraction in the browser (Wasm/WebGPU).
2. **High-Performance Vector Databases**: HNSW cosine indexing with `pgvector` in PostgreSQL.
3. **Enterprise Security**: Stateless JWT authentication, role-based access control (RBAC), and sanitization.
4. **Reactive Systems**: Real-time event broadcasting with Spring WebSocket & STOMP.
5. **Modern Cloud DevOps**: Multi-stage Docker builds, GitHub Actions CI/CD, and Vercel edge deployment.

---

## 18. "Low-Hanging Fruit"

1. **Delete Dead Vite Boilerplate**: Remove `frontend/src/App.css` and its unused CSS selectors.
2. **Extract API Base URL**: Replace hardcoded `http://localhost:8080/api` with `import.meta.env.VITE_API_BASE_URL`.
3. **Fix Admin Registration Privilege Escalation**: Hardcode role to `ROLE_STUDENT` in public `/api/auth/register`.
4. **Fix JPQL Top50 Query**: Add `Pageable` to `findTop50RecentAttendance()` in `AttendanceRepository` to prevent loading all rows.
5. **Fix CORS Configuration**: Restrict origins to frontend URL instead of wildcard `*`.
6. **Add Basic Pagination**: Add `Pageable` to `StudentController.getAllStudents()`.
7. **Switch Eager Fetches to Lazy**: Change `@ManyToOne(fetch = FetchType.EAGER)` to `LAZY` in `Student` and `Attendance`.
8. **Add Toast Notifications**: Replace `alert()` calls in `App.jsx` with a modern toast library.
9. **Add Vercel SPA Routing Configuration**: Add `vercel.json` with SPA rewrite rules.
10. **Add Global Error Handler**: Add `@RestControllerAdvice` in backend to return standardized JSON error responses.

---

## 19. Biggest Problems

1. **Security Vulnerability: Arbitrary Admin Registration**
   - *Location*: `AuthController.java` (line 54)
   - *Impact*: Total system compromise.
   - *Fix*: Remove role parameter from public registration; force default role.
   - *Effort*: 15 minutes.
2. **Broken Auth Contract between Frontend and Backend**
   - *Location*: `SecurityConfig.java` & `frontend/src/App.jsx`
   - *Impact*: Protected endpoints (`/register`, `/export`) fail when security is active.
   - *Fix*: Create Login screen, store JWT, add Axios request interceptor with `Authorization: Bearer`.
   - *Effort*: 2–3 hours.
3. **Biometrics Facade (Fake Vector Registration & Canvas Box)**
   - *Location*: `frontend/src/App.jsx` (lines 109–168)
   - *Impact*: Core premise of the app is faked; instantly fails senior technical review.
   - *Fix*: Integrate lightweight browser face detector (e.g. MediaPipe FaceMesh / Face-API.js) or real image capture sent to backend.
   - *Effort*: 4–6 hours.
4. **Hardcoded Secrets in Source Code**
   - *Location*: `application.yml`, `init-pgvector.sql`, `db.properties`
   - *Impact*: Keys compromised in public repositories.
   - *Fix*: Remove fallbacks, clean git cache, enforce env var injection.
   - *Effort*: 30 minutes.
5. **Memory Leak Risk in `findTop50RecentAttendance`**
   - *Location*: `AttendanceRepository.java` (line 22)
   - *Impact*: Out of Memory crash on large databases.
   - *Fix*: Pass `PageRequest.of(0, 50)` into repository call.
   - *Effort*: 30 minutes.
6. **Monolithic `App.jsx` Architecture**
   - *Location*: `frontend/src/App.jsx`
   - *Impact*: Unmaintainable code, frequent bugs, poor re-render performance.
   - *Fix*: Modularize into discrete feature components and custom hooks.
   - *Effort*: 3–4 hours.
7. **Severe N+1 Queries on Core APIs**
   - *Location*: `Student.java`, `Attendance.java`
   - *Impact*: Database connection exhaustion and high latency.
   - *Fix*: Convert to `FetchType.LAZY` and use `@EntityGraph(attributePaths = {"course", "student"})`.
   - *Effort*: 1–2 hours.
8. **Unconnected WebSocket Infrastructure (Polling Storm)**
   - *Location*: `App.jsx` (line 78) vs `WebSocketConfig.java`
   - *Impact*: Wasted server CPU and high network overhead.
   - *Fix*: Connect `@stomp/stompjs` client to `/ws` and subscribe to `/topic/attendance`.
   - *Effort*: 2 hours.
9. **Lack of Automated Testing**
   - *Location*: Whole repository (`backend/src/test` missing)
   - *Impact*: Regressions go undetected; low portfolio credibility.
   - *Fix*: Write core integration tests with Testcontainers and Vitest.
   - *Effort*: 4 hours.
10. **Legacy Code Cluttering Workspace**
    - *Location*: Root `src/`, `web/`, `models/`, `db.properties`
    - *Impact*: Confusing repository structure, bloated clone size (40MB+ of binary models).
    - *Fix*: Archive legacy JavaFX code into a `legacy-javafx/` subfolder or separate branch; clean root.
    - *Effort*: 1 hour.

---

## 20. Top Improvements

* **🔐 Security**:
  1. Fix arbitrary role registration in `AuthController`.
  2. Implement fail-fast validation for JWT secrets at boot.
  3. Enforce strict CORS whitelist based on environment config.
  4. Implement rate limiting on `/api/auth/login` and `/api/recognize`.
* **🏗️ Architecture**:
  5. Refactor `App.jsx` into modular component directories (`components/`, `views/`, `hooks/`, `services/`).
  6. Move legacy JavaFX/OpenCV desktop files into a dedicated `legacy/` directory to clean project structure.
* **🎨 UI/UX**:
  7. Add professional dark-mode glassmorphism design system with consistent 8px spacing scale.
  8. Replace native `alert()` dialogs with custom toast notifications.
  9. Add responsive navigation drawer for mobile and tablet screens.
* **⚡ Performance**:
  10. Replace 6-second HTTP polling with reactive STOMP WebSocket push events.
  11. Cache dashboard stats in memory/Redis with 30s TTL.
* **🗄️ Database**:
  12. Switch all entity relationships from `FetchType.EAGER` to `FetchType.LAZY` to kill N+1 queries.
  13. Fix `AttendanceRepository` pagination using Spring Data `Pageable`.
  14. Fix PostgreSQL unique constraint to handle NULL course IDs (`UNIQUE NULLS NOT DISTINCT`).
* **🔌 API**:
  15. Replace raw `Map<String, Object>` payloads with strongly typed, validated DTO records (`@Valid`).
  16. Add Swagger / OpenAPI 3 documentation (`springdoc-openapi`).
* **🧪 Testing**:
  17. Add backend integration test suite using Testcontainers for PostgreSQL + pgvector.
  18. Add frontend component testing with Vitest and React Testing Library.
* **🚀 Deployment**:
  19. Deploy React frontend to Vercel with `vercel.json` rewrites and automated preview deployments.
  20. Deploy Spring Boot backend and PostgreSQL to Railway/Render with managed SSL and health checks.

---

## 21. Before vs After

| Area | Current Implementation | Recommended Production State |
| :--- | :--- | :--- |
| **Architecture** | Mixed legacy JavaFX desktop app + monolithic 500-line React SPA | Clean multi-module monorepo: `frontend/` (modular React), `backend/` (Spring Boot 3 REST/WSS), archived `legacy/` |
| **AI / Biometrics** | Hardcoded canvas box; fake random math numbers generated on client | Real browser face detection (MediaPipe/Face-API) extracting real embeddings matched in `pgvector` |
| **Security** | Hardcoded secrets; open admin self-registration; wildcard CORS; no auth on UI | Strict RBAC; environment-injected 256-bit secrets; domain-locked CORS; JWT interceptors on frontend |
| **Frontend** | Monolithic `App.jsx`; continuous HTTP polling; `alert()` popups; fixed desktop layout | Modular React 19 SPA; STOMP WebSocket push; toast notifications; fully responsive mobile layout |
| **Backend** | Untyped `Map<String, Object>` payloads; missing global exception handling; dead code | Strongly-typed Java records with Bean Validation; `@RestControllerAdvice`; clean layered architecture |
| **Database** | Eager fetch N+1 queries; unbounded JPQL query loading entire table; NULL constraint bug | Lazy fetching with `@EntityGraph`; Pageable queries; `UNIQUE NULLS NOT DISTINCT` composite index |
| **API** | Inconsistent verbs, untyped responses, unversioned endpoints, no documentation | RESTful `/api/v1/*` contracts, standard response wrappers, interactive OpenAPI/Swagger UI |
| **Testing** | Zero backend tests; zero frontend tests | Integration tests with Testcontainers + pgvector; unit tests for JWT & services; Vitest component tests |
| **Deployment** | Local Docker Compose only; broken production env; Vercel deployment not configured | Edge-deployed React SPA on Vercel; Dockerized Spring Boot on Railway/Render; Managed pgvector on Neon |
| **Performance** | High client CPU usage (60fps canvas loop); 600 req/min polling storm; OOM risk | Event-driven WebSocket updates; sub-millisecond HNSW vector searches; cached analytics |

---

## 22. Final Recommendation

```mermaid
gantt
    title AetherFace Modernization Roadmap
    dateFormat  YYYY-MM-DD
    section Phase 1-3: Core Stability
    Phase 1: Fix Critical Bugs & Security       :p1, 2026-10-01, 2d
    Phase 2: Authentication & Clean Contracts   :p2, after p1, 3d
    Phase 3: Clean Monorepo Architecture        :p3, after p2, 2d
    section Phase 4-6: Enterprise Features
    Phase 4: Backend & API Modernization        :p4, after p3, 3d
    Phase 5: Database Optimization & pgvector   :p5, after p4, 2d
    Phase 6: Frontend Modularization & UI/UX    :p6, after p5, 4d
    section Phase 7-10: Production Readiness
    Phase 7: Real Biometrics & WebSocket        :p7, after p6, 4d
    Phase 8: Automated Testing Suite            :p8, after p7, 3d
    Phase 9: Vercel & Cloud Deployment          :p9, after p8, 2d
    Phase 10: Documentation & Portfolio Polish  :p10, after p9, 2d
```

### Phase 1 — Fix Broken / Critical Issues
1. Secure `AuthController.java`: Remove public admin role creation.
2. Fix `AttendanceRepository.java`: Replace unbounded JPQL query with `Pageable`.
3. Eliminate hardcoded secrets: Remove default values from `application.yml` and require environment variables.

### Phase 2 — Security Hardening
1. Build React Login & Registration screens with token management (storing access tokens in memory/cookie).
2. Attach Axios/fetch interceptor in frontend to supply `Authorization: Bearer <token>` on all requests.
3. Lock down CORS in `SecurityConfig.java` to whitelist only authorized frontend origins.
4. Add startup validation in `JwtUtil` requiring minimum 256-bit secret length.

### Phase 3 — Architectural Cleanup
1. Move root JavaFX files (`src/main/java/com/myapp/`, `models/`, `*.sql`, `*.py`) into a dedicated `legacy-desktop/` folder to clean the repository root.
2. Delete leftover boilerplate in `frontend/src/App.css`.
3. Remove unreferenced dead code (`BiometricSecurityService.java` or wire it up properly).

### Phase 4 — Backend & API Modernization
1. Replace `Map<String, Object>` with Java 21 `record` DTOs: `StudentRequestDTO`, `StudentResponseDTO`, `AttendanceDTO`.
2. Add `@Valid` constraints (`@NotBlank`, `@Email`, `@Size`).
3. Implement `@RestControllerAdvice` for standardized error handling.
4. Add `springdoc-openapi-starter-webmvc-ui` for live interactive Swagger documentation.

### Phase 5 — Database Optimization
1. Convert `@ManyToOne(fetch = FetchType.EAGER)` to `LAZY` in `Student` and `Attendance`.
2. Implement `@EntityGraph` for eager fetching only on endpoints that require it.
3. Fix PostgreSQL unique constraint to prevent duplicate check-ins when `course_id` is null (`UNIQUE NULLS NOT DISTINCT`).

### Phase 6 — UI / UX Redesign
1. Break `App.jsx` into focused components:
   - `components/layout/Sidebar.jsx`
   - `components/dashboard/StatCards.jsx`, `RecentAttendanceTable.jsx`
   - `components/camera/CameraFeed.jsx`, `MatchStream.jsx`
   - `components/students/StudentTable.jsx`, `EnrollmentModal.jsx`
2. Implement responsive mobile layout (collapsible navigation drawer, responsive card grids).
3. Replace native `alert()` with modern toast notifications (`sonner`).

### Phase 7 — Real Biometrics & WebSocket Streaming
1. Replace 6-second polling with WebSocket client (`@stomp/stompjs`) subscribing to `/topic/attendance`.
2. Integrate browser-based face detection (e.g., MediaPipe Face Detector or `@vladmandic/face-api`) to locate real faces on the camera feed.
3. Transmit real face crops/embeddings to `/api/recognize` to enable authentic biometric matching.

### Phase 8 — Testing Suite
1. Write backend tests with Testcontainers running real PostgreSQL 16 + `pgvector`.
2. Add unit tests for `JwtUtil`, `FaceRecognitionEngine`, and `AttendanceService`.
3. Add frontend component tests using Vitest and React Testing Library.

### Phase 9 — Deployment (Vercel + Cloud Backend)
1. Provision free PostgreSQL with pgvector on Neon.tech or Supabase.
2. Deploy Spring Boot backend container to Railway / Render.
3. Configure `vercel.json` with SPA routing and API reverse-proxy rewrites.
4. Deploy React frontend to Vercel and verify full end-to-end HTTPS/WSS workflow.

### Phase 10 — Portfolio & Documentation Polish
1. Rewrite root `README.md` with:
   - System architecture diagram (Mermaid).
   - Live demo links (Vercel frontend + Swagger API docs).
   - Technical highlights: pgvector HNSW indexing, Spring Boot 3, WebSockets, Docker.
2. Add clean GitHub Actions CI/CD badge verifying clean test runs and builds.
