# Patient Portal

A full-stack application for managing patient medical documents using React, Node.js, and SQLite.

## Features
- **Upload**: Securely upload PDF medical records.
- **View**: List all uploaded documents with metadata.
- **Download**: Retrieve original files.
- **Delete**: Remove files from the system.

## Project Structure
- `backend/`: Express.js server and SQLite database.
- `frontend/`: React application (Vite).
- `design.md`: Design document and API usage.

## Prerequisites
- Node.js (v14+)
- npm

## How to Run Locally

### 1. Setup Backend
```bash
cd backend
npm install
npm start
```
The server will start on `http://localhost:3001`.

### 2. Setup Frontend
Open a new terminal:
```bash
cd frontend
npm install
npm run dev
```
The application will open at `http://localhost:5173`.

## API Endpoints
- `POST /documents/upload` - Upload a PDF
- `GET /documents` - List all documents
- `GET /documents/:id` - Download a document
- `DELETE /documents/:id` - Delete a document

## Testing with Curl
**Upload:**
```bash
curl -X POST -F "file=@/path/to/report.pdf" http://localhost:3001/documents/upload
```

**List:**
```bash
curl http://localhost:3001/documents
```