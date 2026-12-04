# Exam Seat Arrangement System 🎓

An automated, intelligent Exam Seating Arrangement & Student Management System powered by **Spring Boot (Java 17)**, **MongoDB Atlas**, and **React (Vite)** with a modern, responsive UI/UX.

---

## 🚀 Key Features

### 1. Unified Spring Boot Backend
- Built on **Spring Boot 3.3.3** using **Spring Data MongoDB** and **Spring Web**.
- Integrates directly with MongoDB Atlas via the connection string in `backend/src/main/resources/application.properties` (or `MONGODB_URI` environment variable).
- Automatic startup database verification and self-seeding: Reads all raw text files from `database/` and seeds 290 students and standard classrooms if the database is unpopulated.

### 2. 100% Faithful Multi-Group Seating Engine
- **Multi-Group Queue Interleaving Algorithm**: Alternates Seat 1 (Left) and Seat 2 (Right) students across varying departments (e.g. CO and IT) side-by-side to minimize cheating.
- **Dynamic Space-Saver Optimization**: When one department has fewer students than another (e.g. CE has 86 and IT has 74), the vacant column slots are dynamically occupied with the next branch (AI/ECS) to eliminate wasted desks.
- **Serpentine / Snake Column Partitioning**: Top-to-Bottom traversal on even columns, Bottom-to-Top traversal on odd columns.

### 3. MongoDB Database Integration (Atlas)
- Stores all student records in the `seating_arrangement` MongoDB Atlas database (`students` collection).
- Includes all 290 students seeded across 4 departments:
  - **CO-A** (Computer Engineering): 86 Students
  - **IT-A** (Information Technology): 74 Students
  - **AI-A** (Artificial Intelligence): 65 Students
  - **ECS-A** (Electronics & Computer Science): 65 Students
- Full CRUD support: Add new students, edit records, delete, and instant one-click re-seeding via `/api/students/seed`.

### 4. Modern React UI / UX (Vite)
- **Interactive Visual Classroom Grid**: Sleek 2-seater desk workstations showing Roll Numbers, Names, Department Badges, and Subjects.
- **Real-Time Search & Bench Highlighting**: Instantly highlight any student's allocated seat by typing their roll number or name.
- **Analytics & Room Utilization Bar**: Live statistics on eligible students, allocated seats, benches used, and capacity utilization.
- **Official College Print & PDF Layout**: Formatted according to VPPCOE examination standards with college header, attendance check columns, supervisor signature blocks, and automatic pages breaks per room.
- **Student Database Explorer**: Dedicated tab to view, search, and manage students directly in MongoDB.

---

## 📁 Project Structure

```text
Exam_Seat_Arrangement/
├── backend/                    # Unified Spring Boot 3 Backend
│   ├── src/main/java/com/examseating/
│   │   ├── ExamSeatingApplication.java   # Spring Boot Entry Point
│   │   ├── config/
│   │   │   └── CorsConfig.java           # Cross-origin request handling
│   │   ├── controller/
│   │   │   ├── HealthController.java     # /api/health
│   │   │   ├── StudentController.java    # /api/students & /api/departments & /api/students/seed
│   │   │   ├── RoomController.java       # /api/rooms CRUD
│   │   │   └── SeatingController.java    # /api/seating/generate & /generate
│   │   ├── model/
│   │   │   ├── Student.java              # MongoDB @Document with _id & id
│   │   │   ├── Room.java                 # Classroom entity
│   │   │   └── SeatAllocation.java       # 2-seater bench allocation
│   │   ├── dto/                          # SeatingRequest, SeatingResponse, RoomGridDto, etc.
│   │   ├── repository/                   # StudentRepository & RoomRepository
│   │   └── service/
│   │       ├── SeatingEngineService.java # Interleaving & Serpentine engine
│   │       ├── StudentService.java       # Aggregations, pagination & CRUD
│   │       └── DataSeederService.java    # Automatic parser for database/*.txt
│   ├── src/main/resources/
│   │   ├── application.properties        # MongoDB Atlas URI & Port 5000 config
│   │   └── database/                     # Embedded student text files (CO, IT, AI, ECS)
│   ├── pom.xml                           # Maven dependencies
│   └── mvnw.cmd                          # Maven Windows wrapper
│
├── client/                     # Modern React frontend (Vite)
│   ├── src/
│   │   ├── components/
│   │   │   ├── Header.jsx           # App header & MongoDB status badge
│   │   │   ├── AnalyticsBar.jsx     # Seating & utilization metrics
│   │   │   ├── PlanGenerator.jsx    # Exam group & room configuration
│   │   │   ├── BenchView.jsx        # 2-seater visual classroom grid
│   │   │   ├── PrintView.jsx        # VPPCOE formal printable sheets
│   │   │   └── StudentManager.jsx   # MongoDB CRUD management
│   │   ├── App.jsx                  # Main orchestrator & tabs
│   │   └── index.css                # Cohesive design system & print styles
│   └── vite.config.js               # Port 3000 & API proxy to Spring Boot (port 5000)
│
├── package.json                # Root automation scripts
├── start-backend.bat           # 1-click Windows backend runner
└── start-client.bat            # 1-click Windows client runner
```

---

## 🛠️ How to Run

### Prerequisites
- [Java 17+](https://adoptium.net/) (Java 17 or higher)
- [Node.js](https://nodejs.org/) (v18+)

---

### Quick Start (Windows)
1. **Double click `start-backend.bat`** (or run `npm run backend`) to launch the Spring Boot backend on `http://localhost:5000`.
   *(On first run, it will automatically connect to MongoDB Atlas and seed all 290 students from `database/`)*.
2. **Double click `start-client.bat`** (or run `npm run client`) to launch the React frontend on `http://localhost:3000`.
3. Open **`http://localhost:3000`** in your browser!

---

### Command Line Execution

#### 1. Run Backend (Spring Boot)
```bash
npm run backend
# OR manually:
cd backend
mvnw.cmd spring-boot:run
```
Spring Boot starts on **`http://localhost:5000`**.

#### 2. Run Frontend (React Vite)
```bash
npm run client
# OR manually:
cd client
npm run dev
```
React Vite starts on **`http://localhost:3000`**.

---

## 📋 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | MongoDB connection status, database name & total student/room counts |
| `GET` | `/api/departments` | Distinct departments & divisions with student counts |
| `GET` | `/api/students` | Get students with query filters (`department`, `division`, `search`, `page`, `limit`) |
| `POST` | `/api/students` | Add a new student to MongoDB Atlas |
| `PUT` | `/api/students/:id` | Update student details |
| `DELETE` | `/api/students/:id` | Remove a student from MongoDB Atlas |
| `POST` | `/api/students/seed` | Re-seed all 290 students from `database/*.txt` into MongoDB Atlas |
| `GET` | `/api/rooms` | Retrieve configured classrooms |
| `POST` | `/api/rooms` | Add or update a classroom configuration |
| `DELETE` | `/api/rooms/:id` | Remove a classroom |
| `POST` | `/api/seating/generate` | Executes the interleaving and serpentine algorithm, returning full allocations & 2D room grids |
| `POST` | `/generate` | Legacy endpoint accepting both text and JSON payloads |
