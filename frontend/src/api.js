import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

export const submitRequest = async (formData) => {
    return await axios.post(`${API_URL}/request`, formData, {
        headers: {
            'Content-Type': 'multipart/form-data'
        }
    });
};

export const getPendingRequests = async () => {
    return await axios.get(`${API_URL}/pending`);
};

export const approveRequest = async (id) => {
    return await axios.post(`${API_URL}/approve/${id}`);
};

export const rejectRequest = async (id) => {
    return await axios.post(`${API_URL}/reject/${id}`);
};
