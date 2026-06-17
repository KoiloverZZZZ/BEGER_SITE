// js/requests.js
const API_BASE = '/beger/api';

export async function createRequest(requestData) {
    try {
        const response = await fetch(`${API_BASE}/orders.php`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(requestData)
        });
        return await response.json();
    } catch (error) {
        console.error('Create request error:', error);
        return { success: false, error: 'Ошибка соединения с сервером' };
    }
}

export async function getAllRequests() {
    try {
        const response = await fetch(`${API_BASE}/orders.php`);
        if (!response.ok) throw new Error('Network error');
        return await response.json();
    } catch (error) {
        console.error('Get all requests error:', error);
        throw new Error('Ошибка загрузки заявок');
    }
}

export async function getUserRequests(userId) {
    try {
        const response = await fetch(`${API_BASE}/orders.php?user_id=${userId}`);
        if (!response.ok) throw new Error('Network error');
        return await response.json();
    } catch (error) {
        console.error('Get user requests error:', error);
        throw new Error('Ошибка загрузки заявок');
    }
}

export async function getRequestById(id) {
    try {
        const response = await fetch(`${API_BASE}/orders.php?id=${id}`);
        if (!response.ok) throw new Error('Network error');
        return await response.json();
    } catch (error) {
        console.error('Get request by id error:', error);
        throw new Error('Ошибка загрузки заявки');
    }
}

export async function updateRequestStatus(id, status) {
    try {
        const response = await fetch(`${API_BASE}/orders.php?id=${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status })
        });
        return await response.json();
    } catch (error) {
        console.error('Update request status error:', error);
        return { success: false, error: 'Ошибка соединения с сервером' };
    }
}

export async function deleteRequest(id) {
    try {
        const response = await fetch(`${API_BASE}/orders.php?id=${id}`, {
            method: 'DELETE'
        });
        return await response.json();
    } catch (error) {
        console.error('Delete request error:', error);
        return { success: false, error: 'Ошибка соединения с сервером' };
    }
}

export function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleString('ru-RU', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

export function getStatusText(status) {
    const statusMap = {
        'new': 'Новая',
        'processing': 'В обработке',
        'completed': 'Выполнена',
        'cancelled': 'Отменена'
    };
    return statusMap[status] || status;
}