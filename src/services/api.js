const API_BASE_URL = "http://localhost:5095/api";

export const getAuthHeader = () => {
    const token = localStorage.getItem('jwt');
    return token ? { 'Authorization': `Bearer ${token}` } : {};
};

export const api = {
    auth: {
        login: (data) => fetch(`${API_BASE_URL}/auth/login`, {
            method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data)
        }),
        signup: (data) => fetch(`${API_BASE_URL}/auth/signup`, {
            method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data)
        }),
        checkUser: (username) => fetch(`${API_BASE_URL}/auth/check/${username}`),
        resetPassword: (data) => fetch(`${API_BASE_URL}/auth/reset-password`, {
            method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data)
        })
    },
    customer: {
        // --- NEW: Admin method to get ALL users ---
        getAll: () => fetch(`${API_BASE_URL}/customer`, { 
            headers: getAuthHeader() 
        }),
        
        get: (username) => fetch(`${API_BASE_URL}/customer/${username}`, { 
            headers: getAuthHeader() 
        }),
        update: (username, data) => fetch(`${API_BASE_URL}/customer/${username}`, {
            method: 'PUT', headers: { ...getAuthHeader(), 'Content-Type': 'application/json' }, body: JSON.stringify(data)
        }),
        changePassword: (username, data) => fetch(`${API_BASE_URL}/customer/${username}/change-password`, {
            method: 'POST', headers: { ...getAuthHeader(), 'Content-Type': 'application/json' }, body: JSON.stringify(data)
        })
    }
};