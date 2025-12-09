import React, { useState, useEffect, useRef } from 'react';
import { Upload, FileText, Download, Trash2, CheckCircle, AlertCircle, HardDrive } from 'lucide-react';
import { uploadDocument, getDocuments, deleteDocument, getDownloadUrl } from './api';

function App() {
    const [documents, setDocuments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);
    const [dragging, setDragging] = useState(false);
    const fileInputRef = useRef(null);

    useEffect(() => {
        fetchDocuments();
    }, []);

    const fetchDocuments = async () => {
        try {
            setLoading(true);
            const data = await getDocuments();
            setDocuments(data);
        } catch (err) {
            setError('Failed to load documents. Is the backend running?');
        } finally {
            setLoading(false);
        }
    };

    const handleFileSelect = async (e) => {
        const file = e.target.files[0];
        if (file) {
            await handleUpload(file);
        }
    };

    const handleUpload = async (file) => {
        if (file.type !== 'application/pdf') {
            setError('Only PDF files are allowed.');
            setTimeout(() => setError(null), 3000);
            return;
        }

        try {
            setError(null);
            setSuccess('Uploading...');
            await uploadDocument(file);
            setSuccess('File uploaded successfully!');
            fetchDocuments();
            setTimeout(() => setSuccess(null), 3000);
        } catch (err) {
            setError('Failed to upload file.');
            setTimeout(() => setError(null), 3000);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this document?')) return;

        try {
            await deleteDocument(id);
            setDocuments(documents.filter(doc => doc.id !== id));
            setSuccess('Document deleted.');
            setTimeout(() => setSuccess(null), 3000);
        } catch (err) {
            setError('Failed to delete document.');
        }
    };

    // formatting
    const formatSize = (bytes) => {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    // Drag and Drop
    const handleDragOver = (e) => {
        e.preventDefault();
        setDragging(true);
    };

    const handleDragLeave = (e) => {
        e.preventDefault();
        setDragging(false);
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setDragging(false);
        const file = e.dataTransfer.files[0];
        if (file) handleUpload(file);
    };

    return (
        <div className="min-h-screen bg-gray-50 text-gray-900">
            <header>
                <div className="container">
                    <h1>
                        <HardDrive size={28} className="text-primary" />
                        Patient Portal
                    </h1>
                </div>
            </header>

            <main className="container">
                {error && (
                    <div className="alert alert-error animate-fade-in">
                        <AlertCircle size={20} />
                        {error}
                    </div>
                )}

                {success && (
                    <div className="alert alert-success animate-fade-in">
                        <CheckCircle size={20} />
                        {success}
                    </div>
                )}

                <div className="card animate-fade-in">
                    <div className="card-header">
                        <h2 className="card-title">Upload Documents</h2>
                        <p className="card-description">Upload your medical records, prescriptions, and reports (PDF only).</p>
                    </div>

                    <div
                        className={`upload-area ${dragging ? 'dragging' : ''}`}
                        onDragOver={handleDragOver}
                        onDragLeave={handleDragLeave}
                        onDrop={handleDrop}
                        onClick={() => fileInputRef.current.click()}
                    >
                        <Upload size={48} className="upload-icon mx-auto" />
                        <div className="upload-text">Click to upload or drag and drop</div>
                        <div className="upload-hint">PDF files up to 10MB</div>
                        <input
                            type="file"
                            ref={fileInputRef}
                            onChange={handleFileSelect}
                            accept="application/pdf"
                            className="hidden"
                            style={{ display: 'none' }}
                        />
                    </div>
                </div>

                <div className="card animate-fade-in" style={{ animationDelay: '0.1s' }}>
                    <div className="card-header">
                        <h2 className="card-title">Your Documents</h2>
                        <p className="card-description">Manage and access your uploaded files.</p>
                    </div>

                    {loading ? (
                        <div className="text-center py-8 text-gray-500">Loading documents...</div>
                    ) : documents.length === 0 ? (
                        <div className="text-center py-8 text-gray-500 bg-gray-50 rounded-lg border border-dashed border-gray-200">
                            <FileText size={48} className="mx-auto mb-2 text-gray-300" />
                            <p>No documents found.</p>
                        </div>
                    ) : (
                        <div className="file-list">
                            {documents.map((doc) => (
                                <div key={doc.id} className="file-item">
                                    <div className="file-info">
                                        <div className="file-icon">
                                            <FileText size={24} />
                                        </div>
                                        <div className="file-details">
                                            <span className="file-name">{doc.filename}</span>
                                            <span className="file-meta">
                                                {formatSize(doc.size)} • {formatDate(doc.created_at)}
                                            </span>
                                        </div>
                                    </div>
                                    <div className="file-actions">
                                        <a
                                            href={getDownloadUrl(doc.id)}
                                            className="btn btn-icon"
                                            title="Download"
                                            download
                                        >
                                            <Download size={20} />
                                        </a>
                                        <button
                                            onClick={() => handleDelete(doc.id)}
                                            className="btn btn-danger"
                                            title="Delete"
                                        >
                                            <Trash2 size={20} />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}

export default App;
