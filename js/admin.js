import { getAllUsers, addUser, updateUser, deleteUser, isAdmin, logoutUser } from './auth.js';
import { loadProducts, addProduct, updateProduct, deleteProduct } from './products.js';
import { getAllRequests, updateRequestStatus, deleteRequest, formatDate, getStatusText } from './requests.js';

document.addEventListener('DOMContentLoaded', function() {
    if (!isAdmin()) {
        alert('Доступ запрещен. Требуются права администратора.');
        window.location.href = 'index.html';
        return;
    }

    initializeAdminPanel();
});

function initializeAdminPanel() {
    const tabButtons = document.querySelectorAll('.tab-button');
    const tabContents = document.querySelectorAll('.tab-content');

    tabButtons.forEach(button => {
        button.addEventListener('click', () => {
            const tabId = button.dataset.tab;
            
            tabButtons.forEach(btn => btn.classList.remove('active'));
            tabContents.forEach(content => content.classList.remove('active'));
            
            button.classList.add('active');
            document.getElementById(`${tabId}-tab`).classList.add('active');
            
            if (tabId === 'users') {
                loadUsersTable();
            } else if (tabId === 'products') {
                loadProductsTable();
            } else if (tabId === 'requests') {
                loadRequestsTable();
            }
        });
    });

    loadUsersTable();
    loadProductsTable();
    loadRequestsTable();

    initializeModals();

    document.getElementById('admin-logout').addEventListener('click', function(e) {
        e.preventDefault();
        logoutUser();
        window.location.href = 'index.html';
    });
}

async function loadUsersTable() {
    try {
        const users = await getAllUsers();
        const tbody = document.getElementById('users-table-body');
        
        if (users.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" style="text-align: center;">Нет пользователей</td></tr>';
            return;
        }
        
        tbody.innerHTML = users.map(user => `
            <tr>
                <td>${user.id}</td>
                <td>${user.name}</td>
                <td>${user.login}</td>
                <td>${user.role}</td>
                <td class="admin-actions">
                    <button class="edit-btn" onclick="editUser(${user.id})">Редактировать</button>
                    <button class="delete-btn" onclick="deleteUserHandler(${user.id})">Удалить</button>
                </td>
            </tr>
        `).join('');
    } catch (error) {
        console.error('Ошибка загрузки пользователей:', error);
    }
}

async function loadProductsTable() {
    try {
        const products = await loadProducts();
        const tbody = document.getElementById('products-table-body');
        
        if (products.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" style="text-align: center;">Нет товаров</td></tr>';
            return;
        }
        
        const categoryNames = {
            'treadmills': 'Беговая дорожка',
            'bikes': 'Велотренажер',
            'ellipticals': 'Эллиптический тренажер',
            'weights': 'Прочие товары'
        };
        
        tbody.innerHTML = products.map(product => `
            <tr>
                <td>${product.id}</td>
                <td><img src="${product.image}" alt="${product.name}" style="width: 50px; height: 50px; object-fit: cover;" onerror="this.src='https://via.placeholder.com/50x50?text=No+Image'"></td>
                <td>${product.name}</td>
                <td>${categoryNames[product.category] || product.category}</td>
                <td>${product.price.toLocaleString()} ₽</td>
                <td>${product.manufacturer || 'BEGER Fitness'}</td>
                <td class="admin-actions">
                    <button class="edit-btn" onclick="editProduct(${product.id})">Редактировать</button>
                    <button class="delete-btn" onclick="deleteProductHandler(${product.id})">Удалить</button>
                </td>
            </tr>
        `).join('');
    } catch (error) {
        console.error('Ошибка загрузки товаров:', error);
    }
}

async function loadRequestsTable() {
    try {
        const requests = await getAllRequests();
        const users = await getAllUsers();
        const tbody = document.getElementById('requests-table-body');
        
        if (requests.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" style="text-align: center;">Нет заявок</td></tr>';
            return;
        }
        
        requests.sort((a, b) => new Date(b.order_date) - new Date(a.order_date));
        
        tbody.innerHTML = requests.map(request => {
            const user = users.find(u => u.id === request.user_id);
            const userName = user ? user.name : `Пользователь #${request.user_id}`;
            const itemsCount = request.items.length;
            const itemsText = itemsCount === 1 ? '1 товар' : `${itemsCount} товаров`;
            
            return `
                <tr>
                    <td>${request.id}</td>
                    <td>${userName}</td>
                    <td>${itemsText}</td>
                    <td>${request.total_price.toLocaleString()} ₽</td>
                    <td>${formatDate(request.order_date)}</td>
                    <td>
                        <select class="status-select" data-request-id="${request.id}" onchange="changeRequestStatus(${request.id}, this.value)">
                            <option value="new" ${request.status === 'new' ? 'selected' : ''}>Новая</option>
                            <option value="processing" ${request.status === 'processing' ? 'selected' : ''}>В обработке</option>
                            <option value="completed" ${request.status === 'completed' ? 'selected' : ''}>Выполнена</option>
                            <option value="cancelled" ${request.status === 'cancelled' ? 'selected' : ''}>Отменена</option>
                        </select>
                    </td>
                    <td class="admin-actions">
                        <button class="edit-btn" onclick="viewRequest(${request.id})">Просмотр</button>
                        <button class="delete-btn" onclick="deleteRequestHandler(${request.id})">Удалить</button>
                    </td>
                </tr>
            `;
        }).join('');
        
    } catch (error) {
        console.error('Ошибка загрузки заявок:', error);
    }
}

window.viewRequest = async function(requestId) {
    try {
        const requests = await getAllRequests();
        const request = requests.find(r => r.id === requestId);
        
        if (!request) {
            alert('Заявка не найдена');
            return;
        }
        
        const modal = document.getElementById('request-modal');
        const detailsDiv = document.getElementById('request-details');
        
        const itemsHtml = request.items.map(item => `
            <div style="display: flex; align-items: center; gap: 15px; padding: 10px 0; border-bottom: 1px solid #e8d8d8;">
                <img src="${item.product_image || item.image}" alt="${item.product_name || item.name}" style="width: 60px; height: 60px; object-fit: cover; border-radius: 5px;">
                <div style="flex: 1;">
                    <div style="font-weight: bold;">${item.product_name || item.name}</div>
                    <div style="font-size: 0.9rem; color: #888;">${item.product_manufacturer || item.manufacturer}</div>
                </div>
                <div>${(item.product_price || item.price).toLocaleString()} ₽</div>
                <div>×${item.quantity}</div>
                <div><strong>${((item.product_price || item.price) * item.quantity).toLocaleString()} ₽</strong></div>
            </div>
        `).join('');
        
        detailsDiv.innerHTML = `
            <div style="margin-bottom: 20px;">
                <p><strong>Номер заявки:</strong> ${request.id}</p>
                <p><strong>Дата:</strong> ${formatDate(request.order_date)}</p>
                <p><strong>Статус:</strong> ${getStatusText(request.status)}</p>
                <p><strong>ID пользователя:</strong> ${request.user_id}</p>
            </div>
            <h4>Состав заявки:</h4>
            <div style="max-height: 400px; overflow-y: auto;">
                ${itemsHtml}
            </div>
            <div style="margin-top: 20px; text-align: right; font-size: 1.2rem;">
                <strong>Итого: ${request.total_price.toLocaleString()} ₽</strong>
            </div>
        `;
        
        modal.style.display = 'block';
        
    } catch (error) {
        console.error('Ошибка при просмотре заявки:', error);
        alert('Ошибка при загрузке деталей заявки');
    }
};

window.changeRequestStatus = async function(requestId, newStatus) {
    try {
        const result = await updateRequestStatus(requestId, newStatus);
        if (result.success) {
            await loadRequestsTable();
        } else {
            alert('Ошибка при обновлении статуса: ' + result.error);
        }
    } catch (error) {
        console.error('Error updating request status:', error);
        alert('Произошла ошибка при обновлении статуса');
    }
};

window.deleteRequestHandler = async function(requestId) {
    if (confirm('Вы уверены, что хотите удалить эту заявку?')) {
        try {
            const result = await deleteRequest(requestId);
            if (result.success) {
                await loadRequestsTable();
                alert('Заявка удалена');
            } else {
                alert(result.error);
            }
        } catch (error) {
            console.error('Ошибка удаления заявки:', error);
            alert('Произошла ошибка при удалении заявки');
        }
    }
};

function initializeModals() {
    const userModal = document.getElementById('user-modal');
    const addUserBtn = document.getElementById('add-user-btn');
    const userForm = document.getElementById('user-form');

    if (addUserBtn) {
        addUserBtn.addEventListener('click', () => {
            openUserModal();
        });
    }

    if (userForm) {
        userForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            await saveUser();
        });
    }

    const productModal = document.getElementById('product-modal');
    const addProductBtn = document.getElementById('add-product-btn');
    const productForm = document.getElementById('product-form');

    if (addProductBtn) {
        addProductBtn.addEventListener('click', () => {
            openProductModal();
        });
    }

    if (productForm) {
        productForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            await saveProduct();
        });
    }
    
    // Переключение полей в зависимости от категории
    const categorySelect = document.getElementById('product-category');
    if (categorySelect) {
        categorySelect.addEventListener('change', toggleCategoryFields);
    }

    const uploadImageBtn = document.getElementById('upload-image-btn');
    if (uploadImageBtn) {
        uploadImageBtn.addEventListener('click', function() {
            document.getElementById('product-image-file').click();
        });
    }

    const fileInput = document.getElementById('product-image-file');
    if (fileInput) {
        fileInput.addEventListener('change', handleImageUpload);
    }

    document.querySelectorAll('.close').forEach(closeBtn => {
        closeBtn.addEventListener('click', function() {
            this.closest('.modal').style.display = 'none';
        });
    });

    window.addEventListener('click', function(e) {
        if (e.target.classList.contains('modal')) {
            e.target.style.display = 'none';
        }
    });
}

function toggleCategoryFields() {
    const category = document.getElementById('product-category').value;
    
    document.querySelectorAll('.category-fields').forEach(div => {
        div.style.display = 'none';
    });
    
    if (category === 'treadmills') {
        document.getElementById('treadmills-fields').style.display = 'block';
    } else if (category === 'bikes') {
        document.getElementById('bikes-fields').style.display = 'block';
    } else if (category === 'ellipticals') {
        document.getElementById('ellipticals-fields').style.display = 'block';
    } else if (category === 'weights') {
        document.getElementById('weights-fields').style.display = 'block';
    }
}

async function handleImageUpload(event) {
    const file = event.target.files[0];
    if (!file) return;

    if (!file.type.match('image.*')) {
        alert('Пожалуйста, выберите файл изображения (JPEG, PNG, GIF)');
        return;
    }

    if (file.size > 5 * 1024 * 1024) {
        alert('Размер файла не должен превышать 5MB');
        return;
    }

    const uploadImageBtn = document.getElementById('upload-image-btn');
    const originalText = uploadImageBtn.innerHTML;
    
    try {
        uploadImageBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Загрузка...';
        uploadImageBtn.disabled = true;

        const formData = new FormData();
        formData.append('image', file);
        
        const response = await fetch('/beger/api/upload.php', {
            method: 'POST',
            body: formData
        });
        
        const result = await response.json();
        
        if (result.success) {
            const imageUrl = result.url;
            document.getElementById('product-image').value = imageUrl;
            
            const previewContainer = document.getElementById('image-preview-container');
            if (previewContainer) {
                previewContainer.innerHTML = `
                    <div class="image-preview">
                        <img src="${imageUrl}" alt="Превью" style="max-width: 200px; max-height: 200px;">
                        <p>Изображение загружено успешно!</p>
                    </div>
                `;
            }
            alert('Изображение успешно загружено!');
        } else {
            alert('Ошибка загрузки: ' + result.error);
        }
        
    } catch (error) {
        console.error('Ошибка загрузки изображения:', error);
        alert('Ошибка загрузки изображения: ' + error.message);
    } finally {
        uploadImageBtn.innerHTML = originalText;
        uploadImageBtn.disabled = false;
        event.target.value = '';
    }
}

function openUserModal(userId = null) {
    const modal = document.getElementById('user-modal');
    const title = document.getElementById('user-modal-title');
    
    const form = document.getElementById('user-form');
    form.reset();
    
    if (userId) {
        getAllUsers().then(users => {
            const user = users.find(u => u.id === userId);
            if (user) {
                title.textContent = 'Редактировать пользователя';
                document.getElementById('user-id').value = user.id;
                document.getElementById('user-name').value = user.name;
                document.getElementById('user-login').value = user.login;
                document.getElementById('user-role').value = user.role;
                document.getElementById('user-password').required = false;
                document.getElementById('user-password').placeholder = 'Оставьте пустым, если не меняется';
            }
        });
    } else {
        title.textContent = 'Добавить пользователя';
        document.getElementById('user-id').value = '';
        document.getElementById('user-password').required = true;
        document.getElementById('user-password').placeholder = 'Пароль';
    }
    
    modal.style.display = 'block';
}

function openProductModal(productId = null) {
    const modal = document.getElementById('product-modal');
    const title = document.getElementById('product-modal-title');
    const form = document.getElementById('product-form');
    
    form.reset();
    
    const previewContainer = document.getElementById('image-preview-container');
    if (previewContainer) {
        previewContainer.innerHTML = '';
    }
    
    // Скрываем все категорийные поля
    document.querySelectorAll('.category-fields').forEach(div => {
        div.style.display = 'none';
    });
    
    if (productId) {
        loadProducts().then(products => {
            const product = products.find(p => p.id === productId);
            if (product) {
                title.textContent = 'Редактировать товар';
                document.getElementById('product-id').value = product.id;
                document.getElementById('product-name').value = product.name;
                document.getElementById('product-description').value = product.description;
                document.getElementById('product-price').value = product.price;
                document.getElementById('product-image').value = product.image;
                document.getElementById('product-category').value = product.category;
                document.getElementById('product-material').value = product.material || '';
                document.getElementById('product-manufacturer').value = product.manufacturer || 'BEGER Fitness';
                
                // Показываем поля для выбранной категории
                toggleCategoryFields();
                
                // Заполняем поля в зависимости от категории
                if (product.category === 'treadmills') {
                    document.getElementById('product-max_speed').value = product.max_speed || '';
                    document.getElementById('product-motor_power').value = product.motor_power || '';
                    document.getElementById('product-incline').value = product.incline || '';
                    document.getElementById('product-max_user_weight').value = product.max_user_weight || '';
                    document.getElementById('product-display').value = product.display || '';
                    document.getElementById('product-folding').value = product.folding || '';
                } else if (product.category === 'bikes') {
                    document.getElementById('product-resistance_type').value = product.resistance_type || '';
                    document.getElementById('product-flywheel_weight').value = product.flywheel_weight || '';
                    document.getElementById('product-max_user_weight').value = product.max_user_weight || '';
                    document.getElementById('product-display').value = product.display || '';
                    document.getElementById('product-seat_adjustment').value = product.seat_adjustment || '';
                } else if (product.category === 'ellipticals') {
                    document.getElementById('product-resistance_type').value = product.resistance_type || '';
                    document.getElementById('product-stride_length').value = product.stride_length || '';
                    document.getElementById('product-flywheel_weight').value = product.flywheel_weight || '';
                    document.getElementById('product-max_user_weight').value = product.max_user_weight || '';
                    document.getElementById('product-display').value = product.display || '';
                    document.getElementById('product-steps_count').value = product.steps_count || '';
                } else if (product.category === 'weights') {
                    document.getElementById('product-bar_length').value = product.bar_length || '';
                    document.getElementById('product-bar_diameter').value = product.bar_diameter || '';
                    document.getElementById('product-weight_type').value = product.weight_type || '';
                    document.getElementById('product-max_load').value = product.max_load || '';
                    document.getElementById('product-includes').value = product.includes || '';
                }
                
                if (previewContainer && product.image) {
                    previewContainer.innerHTML = `
                        <div class="image-preview">
                            <img src="${product.image}" alt="Текущее изображение" style="max-width: 200px; max-height: 200px;">
                            <p>Текущее изображение</p>
                        </div>
                    `;
                }
            }
        });
    } else {
        title.textContent = 'Добавить товар';
        document.getElementById('product-id').value = '';
    }
    
    modal.style.display = 'block';
}

async function saveUser() {
    const userId = document.getElementById('user-id').value;
    const name = document.getElementById('user-name').value;
    const login = document.getElementById('user-login').value;
    const password = document.getElementById('user-password').value;
    const role = document.getElementById('user-role').value;

    if (!name || !login || !role) {
        alert('Пожалуйста, заполните все обязательные поля');
        return;
    }

    if (!userId && !password) {
        alert('Пожалуйста, введите пароль для нового пользователя');
        return;
    }

    const userData = { name, login, role };
    if (password) {
        userData.password = password;
    }

    try {
        let result;
        if (userId) {
            result = await updateUser(userId, userData);
        } else {
            result = await addUser(userData);
        }

        if (result.success) {
            document.getElementById('user-modal').style.display = 'none';
            await loadUsersTable();
            alert(userId ? 'Пользователь обновлен' : 'Пользователь добавлен');
        } else {
            alert(result.error);
        }
    } catch (error) {
        console.error('Ошибка сохранения пользователя:', error);
        alert('Произошла ошибка при сохранении пользователя');
    }
}

async function saveProduct() {
    const productId = document.getElementById('product-id').value;
    const name = document.getElementById('product-name').value;
    const description = document.getElementById('product-description').value;
    const price = parseInt(document.getElementById('product-price').value);
    const image = document.getElementById('product-image').value;
    const category = document.getElementById('product-category').value;
    const material = document.getElementById('product-material').value;
    const manufacturer = document.getElementById('product-manufacturer').value;
    
    // Общие поля для всех категорий
    let productData = {
        name,
        description,
        price,
        image,
        category,
        material,
        manufacturer    };
    
    // Добавляем поля в зависимости от категории
    if (category === 'treadmills') {
        productData.max_speed = document.getElementById('product-max_speed').value;
        productData.motor_power = document.getElementById('product-motor_power').value;
        productData.incline = document.getElementById('product-incline').value;
        productData.max_user_weight = document.getElementById('product-max_user_weight').value;
        productData.display = document.getElementById('product-display').value;
        productData.folding = document.getElementById('product-folding').value;
    } else if (category === 'bikes') {
        productData.resistance_type = document.getElementById('product-resistance_type').value;
        productData.flywheel_weight = document.getElementById('product-flywheel_weight').value;
        productData.max_user_weight = document.getElementById('product-max_user_weight').value;
        productData.display = document.getElementById('product-display').value;
        productData.seat_adjustment = document.getElementById('product-seat_adjustment').value;
    } else if (category === 'ellipticals') {
        productData.resistance_type = document.getElementById('product-resistance_type').value;
        productData.stride_length = document.getElementById('product-stride_length').value;
        productData.flywheel_weight = document.getElementById('product-flywheel_weight').value;
        productData.max_user_weight = document.getElementById('product-max_user_weight').value;
        productData.display = document.getElementById('product-display').value;
        productData.steps_count = document.getElementById('product-steps_count').value;
    } else if (category === 'weights') {
        productData.bar_length = document.getElementById('product-bar_length').value;
        productData.bar_diameter = document.getElementById('product-bar_diameter').value;
        productData.weight_type = document.getElementById('product-weight_type').value;
        productData.max_load = document.getElementById('product-max_load').value;
        productData.includes = document.getElementById('product-includes').value;
    }

    if (!name || !description || !price || !image) {
        alert('Пожалуйста, заполните все обязательные поля');
        return;
    }

    if (isNaN(price) || price <= 0) {
        alert('Пожалуйста, введите корректную цену');
        return;
    }

    try {
        let result;
        if (productId) {
            result = await updateProduct(productId, productData);
        } else {
            result = await addProduct(productData);
        }

        if (result.success) {
            document.getElementById('product-modal').style.display = 'none';
            await loadProductsTable();
            
            const { updateCatalogIfOpen } = await import('./products.js');
            await updateCatalogIfOpen();
            
            alert(productId ? 'Товар обновлен' : 'Товар добавлен');
        } else {
            alert(result.error);
        }
    } catch (error) {
        console.error('Ошибка сохранения товара:', error);
        alert('Произошла ошибка при сохранении товара: ' + error.message);
    }
}

window.editUser = function(userId) {
    openUserModal(userId);
};

window.deleteUserHandler = async function(userId) {
    if (confirm('Вы уверены, что хотите удалить этого пользователя?')) {
        try {
            const result = await deleteUser(userId);
            if (result.success) {
                await loadUsersTable();
                alert('Пользователь удален');
            } else {
                alert(result.error);
            }
        } catch (error) {
            console.error('Ошибка удаления пользователя:', error);
            alert('Произошла ошибка при удалении пользователя');
        }
    }
};

window.editProduct = function(productId) {
    openProductModal(productId);
};

window.deleteProductHandler = async function(productId) {
    if (confirm('Вы уверены, что хотите удалить этот товар?')) {
        try {
            const result = await deleteProduct(productId);
            if (result.success) {
                await loadProductsTable();
                
                const { updateCatalogIfOpen } = await import('./products.js');
                await updateCatalogIfOpen();
                
                alert('Товар удален');
            } else {
                alert(result.error);
            }
        } catch (error) {
            console.error('Ошибка удаления товара:', error);
            alert('Произошла ошибка при удалении товара');
        }
    }
};