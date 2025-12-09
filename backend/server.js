import express from 'express';
import cors from 'cors';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import db from './db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Ensure uploads directory exists
const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir);
}

// Configure Multer for PDF storage
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        // Use timestamp to prevent name collisions
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + '-' + file.originalname);
    }
});

const fileFilter = (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
        cb(null, true);
    } else {
        cb(new Error('Only PDF files are allowed!'), false);
    }
};

const upload = multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

// Routes

// 1. Upload a file
app.post('/documents/upload', upload.single('file'), (req, res) => {
    if (!req.file) {
        return res.status(400).json({ error: 'No file uploaded or invalid file type' });
    }

    const { originalname, filename, size } = req.file;
    const sql = `INSERT INTO documents (filename, filepath, size) VALUES (?, ?, ?)`;
    const params = [originalname, filename, size];

    db.run(sql, params, function (err) {
        if (err) {
            console.error(err.message);
            return res.status(500).json({ error: 'Database error: ' + err.message });
        }
        res.status(201).json({
            message: 'File uploaded successfully',
            document: {
                id: this.lastID, // 'this' context works in function() callback provided by sqlite3
                filename: originalname,
                size: size,
                created_at: new Date().toISOString() // Approximate
            }
        });
    });
});

// 2. List all files
app.get('/documents', (req, res) => {
    const sql = "SELECT * FROM documents ORDER BY created_at DESC";
    db.all(sql, [], (err, rows) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json(rows);
    });
});

// 3. Download a file
app.get('/documents/:id', (req, res) => {
    const sql = "SELECT * FROM documents WHERE id = ?";
    db.get(sql, [req.params.id], (err, row) => {
        if (err) {
            return res.status(500).json({ error: "Database error" });
        }
        if (!row) {
            return res.status(404).json({ error: "Document not found" });
        }

        const filePath = path.join(uploadDir, row.filepath);
        if (fs.existsSync(filePath)) {
            res.download(filePath, row.filename);
        } else {
            res.status(404).json({ error: "File not found on server" });
        }
    });
});

// 4. Delete a file
app.delete('/documents/:id', (req, res) => {
    const fetchSql = "SELECT * FROM documents WHERE id = ?";
    db.get(fetchSql, [req.params.id], (err, row) => {
        if (err) {
            return res.status(500).json({ error: "Database error" });
        }
        if (!row) {
            return res.status(404).json({ error: "Document not found" });
        }

        // Delete from database
        const deleteSql = "DELETE FROM documents WHERE id = ?";
        db.run(deleteSql, [req.params.id], function (err) {
            if (err) {
                return res.status(500).json({ error: "Failed to delete from database" });
            }

            // Delete from filesystem
            const filePath = path.join(uploadDir, row.filepath);
            fs.unlink(filePath, (err) => {
                if (err) {
                    console.error("Failed to delete file from disk:", err);
                    // We still return success since DB record is gone
                }
                res.json({ message: "Document deleted successfully" });
            });
        });
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});