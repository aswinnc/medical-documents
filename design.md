# design.md

## 1. Tech Stack Choices

### Q1. Frontend Framework
**Choice:** React
**Reasoning:** React is a robust, component-based library ideal for building dynamic user interfaces. It allows for a clean separation of concerns (Upload form, File list) and offers excellent ecosystem support. I will use **Vite** for the build tooling due to its speed and modern defaults compared to Create React App.

### Q2. Backend Framework
**Choice:** Express.js (Node.js)
**Reasoning:** Express is minimal, flexible, and the standard for Node.js web servers. It handles routing and middleware (essential for file uploads with `multer`) efficiently. Since the frontend is JavaScript, keeping the backend in JavaScript (Node) reduces context switching.

### Q3. Database
**Choice:** SQLite
**Reasoning:** The application is local and lightweight. SQLite requires zero configuration, stores data in a single file (`documents.db`), and fully supports SQL for standard queries. It eliminates the need for a separate database server process (like PostgreSQL), which fits the "run locally" requirement perfectly.

### Q4. Scaling to 1,000 Users
To support 1,000 concurrent users:
- **Database:** Migrate from SQLite to **PostgreSQL** to handle higher concurrency and prevent locking issues.
- **Storage:** Move from local filesystem storage to Cloud Object Storage (e.g., **AWS S3** or **Google Cloud Storage**) to handle disk space limits and improve availability.
- **Backend:** Implement **Clustering** or deploy multiple instances behind a **Load Balancer** (e.g., Nginx).
- **Security:** Implement Authentication (JWT/OAuth) and Rate Limiting.

---

## 2. Architecture Overview

**Flow:**
[ User ] <-> [ React Frontend ] <-> [ Express API ] <-> [ Controller/Service Layer ]
                                                  |-> [ SQLite Database (Metadata) ]
                                                  |-> [ Local Filesystem (uploads/) ]

- **Frontend:** Handles UI, state management, and API calls via `fetch` or `axios`.
- **Backend:** Exposes REST endpoints, validates inputs (file types, size), manages storage logic.
- **Database:** Stores `id`, `filename`, `filepath`, `filesize`, `created_at`.
- **Filesystem:** Stores the actual PDF binaries.

---

## 3. API Specification

### 1. Upload Document
- **URL:** `/documents/upload`
- **Method:** `POST`
- **Description:** Uploads a single PDF file.
- **Request:** `multipart/form-data` with key `file`.
- **Response:**
  ```json
  {
    "message": "File uploaded successfully",
    "document": {
      "id": 1,
      "filename": "report.pdf",
      "size": 1024,
      "created_at": "2023-10-27T10:00:00Z"
    }
  }
  ```

### 2. List Documents
- **URL:** `/documents`
- **Method:** `GET`
- **Description:** Retrieves all uploaded documents metadata.
- **Response:**
  ```json
  [
    {
      "id": 1,
      "filename": "report.pdf",
      "size": 1024,
      "created_at": "2023-10-27T10:00:00Z"
    }
  ]
  ```

### 3. Download Document
- **URL:** `/documents/:id`
- **Method:** `GET`
- **Description:** Downloads the actual file.
- **Response:** Binary Stream (application/pdf) with `Content-Disposition: attachment`.

### 4. Delete Document
- **URL:** `/documents/:id`
- **Method:** `DELETE`
- **Description:** Deletes the file from storage and its record from the database.
- **Response:**
  ```json
  { "message": "Document deleted successfully" }
  ```

---

## 4. Data Flow Description

**Q5. Step-by-step process:**

**Upload:**
1. User selects a PDF in the React frontend.
2. Frontend creates a `FormData` object and appends the file.
3. Frontend sends `POST /documents/upload` request.
4. Express middleware (`multer`) intercepts request, validates it's a PDF.
5. `multer` saves file to `backend/uploads/` with a unique name/timestamp.
6. Controller inserts metadata (original name, path, size, time) into `documents` table in SQLite.
7. Server responds with success and the new document object.
8. Frontend adds new document to the displayed list.

**Download:**
1. User clicks "Download" on a file in the list.
2. Frontend sends `GET /documents/:id`.
3. Server looks up the file path in the database using the ID.
4. Server verifies file exists on disk.
5. Server streams the file to the response using `res.download()`.
6. Browser triggers the download dialog or saves the file.

---

## 5. Assumptions

### Q6. Assumptions made:
- **File Validation:** Only PDF files are allowed.
- **File Size:** Limited to 10MB to prevent disk exhaustion (common default).
- **Concurrency:** Basic SQLite handling; race conditions for extremely high-frequency concurrent writes to the same file are unlikely in a single-user scenario.
- **Persistence:** Deleting the `uploads/` folder manually will break the app (DB will point to missing files). Code should handle missing files gracefully.
- **Security:** No authentication required as per instructions. Input sanitization is minimal but present for filenames.