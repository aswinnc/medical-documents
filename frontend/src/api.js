import axios from 'axios';

const API_BASE_URL = 'http://localhost:3001'; // Direct URL since we might run on different ports

const api = axios.create({
    baseURL: API_BASE_URL,
});

export const uploadDocument = async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    const response = await api.post('/documents/upload', formData, {
        headers: {
            'Content-Type': 'multipart/form-data',
        },
    });
    return response.data;
};

export const getDocuments = async () => {
    const response = await api.get('/documents');
    return response.data;
};

export const deleteDocument = async (id) => {
    const response = await api.delete(`/documents/${id}`);
    return response.data;
};

export const getDownloadUrl = (id) => {
    return `${API_BASE_URL}/documents/${id}`;
};