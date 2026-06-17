const API_BASE = '/beger/api';

export function validateLoginFormat(login) {
    const englishPattern = /^[a-zA-Z0-9_]+$/;
    if (!login) return 'Логин обязателен';
    if (!englishPattern.test(login)) {
        return 'Логин может содержать только английские буквы, цифры и знак подчеркивания';
    }
    if (login.length < 3) return 'Логин должен быть не менее 3 символов';
    if (login.length > 30) return 'Логин не должен превышать 30 символов';
    return null;
}

export async function loginUser(login, password) {
    try {
        const response = await fetch(`${API_BASE}/auth.php`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'login', login, password })
        });
        const result = await response.json();
        
        if (result.success) {
            localStorage.setItem('currentUser', JSON.stringify(result.user));
            return { success: true, user: result.user };
        }
        return { success: false, error: result.error };
    } catch (error) {
        console.error('Login error:', error);
        return { success: false, error: 'Ошибка соединения с сервером' };
    }
}

export async function registerUser(login, password, name) {
    const loginError = validateLoginFormat(login);
    if (loginError) {
        return { success: false, error: loginError };
    }
    
    try {
        const response = await fetch(`${API_BASE}/auth.php`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'register', login, password, name })
        });
        const result = await response.json();
        return result;
    } catch (error) {
        console.error('Registration error:', error);
        return { success: false, error: 'Ошибка соединения с сервером' };
    }
}

export function logoutUser() {
    localStorage.removeItem('currentUser');
}

export function getCurrentUser() {
    const user = localStorage.getItem('currentUser');
    return user ? JSON.parse(user) : null;
}

export function isAdmin() {
    const user = getCurrentUser();
    return user && user.role === 'admin';
}

export async function getAllUsers() {
    try {
        const response = await fetch(`${API_BASE}/users.php`);
        if (!response.ok) throw new Error('Network error');
        return await response.json();
    } catch (error) {
        console.error('Get users error:', error);
        throw new Error('Ошибка загрузки пользователей');
    }
}

export async function addUser(userData) {
    // Проверка формата логина
    const loginError = validateLoginFormat(userData.login);
    if (loginError) {
        return { success: false, error: loginError };
    }
    
    try {
        const response = await fetch(`${API_BASE}/users.php`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(userData)
        });
        return await response.json();
    } catch (error) {
        console.error('Add user error:', error);
        return { success: false, error: 'Ошибка соединения с сервером' };
    }
}

export async function updateUser(userId, userData) {
    try {
        const response = await fetch(`${API_BASE}/users.php?id=${userId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(userData)
        });
        return await response.json();
    } catch (error) {
        console.error('Update user error:', error);
        return { success: false, error: 'Ошибка соединения с сервером' };
    }
}

export async function deleteUser(userId) {
    try {
        const response = await fetch(`${API_BASE}/users.php?id=${userId}`, {
            method: 'DELETE'
        });
        return await response.json();
    } catch (error) {
        console.error('Delete user error:', error);
        return { success: false, error: 'Ошибка соединения с сервером' };
    }
}