// js/main.js
import { renderProductList, loadProducts, renderProductCard } from './products.js';
import { loginUser, registerUser, logoutUser, getCurrentUser, isAdmin } from './auth.js';
import { validateForm } from './validation.js';
import { cartManager } from './cart.js';

let allProducts = [];

document.addEventListener('DOMContentLoaded', async function() {
    const currentUser = getCurrentUser();
    updateHeader(currentUser);
    updateCartUI();

    const isCartPage = window.location.pathname.includes('cart.html');
    const isRequestsPage = window.location.pathname.includes('requests.html');
    
    if (isRequestsPage) {
        window.location.href = 'cart.html';
        return;
    }
    
    if (isCartPage) {
        return;
    }

    const catalogContainer = document.querySelector('.ob');
    if (catalogContainer) {
        allProducts = await loadProducts();
        await renderProductList(catalogContainer);
        attachAddToCartListeners();
        setupFilterListeners();
    }

    setupCartSidebar();

    const loginForm = document.querySelector('.login-form');
    if (loginForm && window.location.pathname.includes('login.html')) {
        loginForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            const loginInput = this.querySelector('input[type="text"]');
            const passwordInput = this.querySelector('input[type="password"]');
            const login = loginInput.value;
            const password = passwordInput.value;
            
            const validation = validateForm(login, password);
            if (!validation.isValid) {
                alert('Пожалуйста, исправьте ошибки в форме');
                return;
            }

            try {
                const result = await loginUser(login, password);
                if (result.success) {
                    alert('Вход выполнен успешно!');
                    window.location.href = 'index.html';
                } else {
                    alert(result.error);
                    passwordInput.value = '';
                }
            } catch (error) {
                alert('Ошибка соединения с сервером');
            }
        });
    }

    const registerForm = document.querySelector('.login-form');
    if (registerForm && window.location.pathname.includes('register.html')) {
        registerForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            const nameInput = this.querySelector('input[placeholder="Имя"]');
            const loginInput = this.querySelector('input[placeholder="Логин"]');
            const passwordInput = this.querySelector('input[type="password"]');
            
            const name = nameInput.value;
            const login = loginInput.value;
            const password = passwordInput.value;
            
            const validation = validateForm(login, password, name);
            if (!validation.isValid) {
                alert('Пожалуйста, исправьте ошибки в форме');
                return;
            }

            try {
                const result = await registerUser(login, password, name);
                if (result.success) {
                    alert('Регистрация выполнена успешно!');
                    window.location.href = 'login.html';
                } else {
                    alert(result.error);
                    loginInput.value = '';
                    passwordInput.value = '';
                }
            } catch (error) {
                alert('Ошибка соединения с сервером');
            }
        });
    }

    const logoutLink = document.getElementById('logout-link');
    if (logoutLink) {
        logoutLink.addEventListener('click', function(e) {
            e.preventDefault();
            logoutUser();
            window.location.href = 'index.html';
        });
    }

    if (window.location.pathname.includes('product.html')) {
        const urlParams = new URLSearchParams(window.location.search);
        const productId = urlParams.get('id');
        
        if (productId) {
            try {
                const { getProductById, renderProductDetails } = await import('./products.js');
                const product = await getProductById(parseInt(productId));
                const productContainer = document.querySelector('.product-details');
                if (product && productContainer) {
                    productContainer.innerHTML = renderProductDetails(product);
                    
                    const buyButton = productContainer.querySelector('.buy-button');
                    if (buyButton) {
                        buyButton.addEventListener('click', async function() {
                            const currentUser = getCurrentUser();
                            
                            if (!currentUser) {
                                showAuthRequiredMessage();
                                return;
                            }
                            
                            cartManager.addItem(product, 1);
                            updateCartUI();
                        });
                    }
                }
            } catch (error) {
                console.error('Error loading product details:', error);
                const productContainer = document.querySelector('.product-details');
                if (productContainer) {
                    productContainer.innerHTML = '<p style="color: #8b3a3a; text-align: center;">Ошибка загрузки товара</p>';
                }
            }
        }
    }
});

// Функция для показа сообщения о необходимости авторизации
function showAuthRequiredMessage() {
    const modal = document.createElement('div');
    modal.className = 'auth-modal';
    modal.innerHTML = `
        <div class="auth-modal-content">
            <div class="auth-modal-icon">
                <i class="fas fa-exclamation-triangle"></i>
            </div>
            <h3>Требуется авторизация</h3>
            <p>Для добавления товаров в корзину необходимо войти в аккаунт или зарегистрироваться.</p>
            <div class="auth-modal-buttons">
                <button class="auth-modal-btn login-btn" onclick="window.location.href='login.html'">Войти</button>
                <button class="auth-modal-btn register-btn" onclick="window.location.href='register.html'">Зарегистрироваться</button>
                <button class="auth-modal-btn cancel-btn" onclick="this.closest('.auth-modal').remove()">Отмена</button>
            </div>
        </div>
    `;
    document.body.appendChild(modal);
    
    // Закрытие по клику вне окна
    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            modal.remove();
        }
    });
}

function updateHeader(currentUser) {
    const userInfo = document.getElementById('user-info');
    const authLink = document.getElementById('auth-link');
    const logoutLink = document.getElementById('logout-link');
    const adminLink = document.getElementById('admin-link');
    const cartLink = document.getElementById('cart-link');

    if (currentUser) {
        if (userInfo) userInfo.textContent = `Привет, ${currentUser.name}`;
        if (authLink) authLink.style.display = 'none';
        if (logoutLink) logoutLink.style.display = 'inline';
        if (cartLink) cartLink.style.display = 'inline';
        if (adminLink && isAdmin()) {
            adminLink.style.display = 'inline';
        }
    } else {
        if (userInfo) userInfo.textContent = '';
        if (authLink) authLink.style.display = 'inline';
        if (logoutLink) logoutLink.style.display = 'none';
        if (cartLink) cartLink.style.display = 'none';
        if (adminLink) adminLink.style.display = 'none';
    }
}

function updateCartUI() {
    const cartCountElements = document.querySelectorAll('.cart-count');
    const count = cartManager.getTotalCount();
    cartCountElements.forEach(el => {
        el.textContent = count;
        el.style.display = count > 0 ? 'inline-flex' : 'none';
    });

    const cartItemsContainer = document.querySelector('.cart-items');
    const cartTotalElement = document.querySelector('.cart-total span:last-child');
    
    if (cartItemsContainer) {
        const items = cartManager.getItems();
        if (items.length === 0) {
            cartItemsContainer.innerHTML = `
                <div class="empty-cart">
                    <i class="fas fa-shopping-cart"></i>
                    <p>Корзина пуста</p>
                </div>
            `;
        } else {
            cartItemsContainer.innerHTML = items.map(item => `
                <div class="cart-item" data-id="${item.id}">
                    <img src="${item.image}" alt="${item.name}" class="cart-item-image">
                    <div class="cart-item-info">
                        <div class="cart-item-name">${item.name}</div>
                        <div class="cart-item-price">${item.price.toLocaleString()} ₽</div>
                        <div class="cart-item-quantity">
                            <button onclick="window.cartManager.decrementItem(${item.id})">-</button>
                            <span>${item.quantity}</span>
                            <button onclick="window.cartManager.incrementItem(${item.id})">+</button>
                        </div>
                    </div>
                    <button class="remove-item" onclick="window.cartManager.removeItem(${item.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            `).join('');
        }
    }
    
    if (cartTotalElement) {
        cartTotalElement.textContent = cartManager.getTotalPrice().toLocaleString() + ' ₽';
    }
}

function setupCartSidebar() {
    const cartIcon = document.getElementById('cart-link');
    const cartSidebar = document.getElementById('cart-sidebar');
    const cartOverlay = document.getElementById('cart-overlay');
    const closeCart = document.getElementById('close-cart');
    const checkoutBtn = document.getElementById('checkout-btn');

    if (cartIcon) {
        cartIcon.addEventListener('click', (e) => {
            e.preventDefault();
            const currentUser = getCurrentUser();
            if (!currentUser) {
                showAuthRequiredMessage();
                return;
            }
            openCart();
        });
    }

    if (closeCart) {
        closeCart.addEventListener('click', closeCartSidebar);
    }

    if (cartOverlay) {
        cartOverlay.addEventListener('click', closeCartSidebar);
    }

    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', () => {
            const currentUser = getCurrentUser();
            if (!currentUser) {
                showAuthRequiredMessage();
                return;
            }
            
            if (cartManager.getTotalCount() === 0) {
                alert('Корзина пуста');
                return;
            }
            
            import('./requests.js').then(({ createRequest }) => {
                const items = cartManager.getItems();
                const orderItems = items.map(item => ({
                    id: item.id,
                    name: item.name,
                    price: item.price,
                    image: item.image,
                    manufacturer: item.manufacturer,
                    quantity: item.quantity
                }));
                
                const requestData = {
                    user_id: currentUser.id,
                    items: orderItems,
                    total_price: cartManager.getTotalPrice()
                };
                
                createRequest(requestData).then(result => {
                    if (result.success) {
                        alert(`Заказ №${result.order.id} успешно оформлен! Спасибо за покупку!`);
                        cartManager.clearCart();
                        updateCartUI();
                        closeCartSidebar();
                    } else {
                        alert('Ошибка при оформлении заказа: ' + result.error);
                    }
                }).catch(error => {
                    console.error('Error creating order:', error);
                    alert('Произошла ошибка при оформлении заказа');
                });
            });
        });
    }
    
    function openCart() {
        if (cartSidebar) cartSidebar.classList.add('open');
        if (cartOverlay) cartOverlay.classList.add('active');
        updateCartUI();
    }
    
    function closeCartSidebar() {
        if (cartSidebar) cartSidebar.classList.remove('open');
        if (cartOverlay) cartOverlay.classList.remove('active');
    }
}

function attachAddToCartListeners() {
    document.querySelectorAll('.add-to-cart-btn').forEach(btn => {
        btn.removeEventListener('click', handleAddToCart);
        btn.addEventListener('click', handleAddToCart);
    });
}

function handleAddToCart(e) {
    e.stopPropagation();
    
    const currentUser = getCurrentUser();
    if (!currentUser) {
        showAuthRequiredMessage();
        return;
    }
    
    const productCard = this.closest('.f');
    if (!productCard) return;
    
    const productId = parseInt(productCard.dataset.id);
    const product = allProducts.find(p => p.id === productId);
    if (product) {
        cartManager.addItem(product, 1);
        updateCartUI();
    }
}

async function setupFilterListeners() {
    const categoryFilter = document.getElementById('filter-category');
    const manufacturerFilter = document.getElementById('filter-manufacturer');
    const minPriceFilter = document.getElementById('filter-min-price');
    const maxPriceFilter = document.getElementById('filter-max-price');
    const resetBtn = document.getElementById('reset-filters');
    
    if (!categoryFilter) return;
    
    if (allProducts && allProducts.length > 0) {
        const manufacturers = [...new Set(allProducts.map(p => p.manufacturer))];
        
        manufacturerFilter.innerHTML = '<option value="">Все производители</option>' +
            manufacturers.map(m => `<option value="${m}">${m}</option>`).join('');
    }
    
    const applyFilters = async () => {
        const category = categoryFilter.value;
        const manufacturer = manufacturerFilter.value;
        const minPrice = minPriceFilter.value ? parseInt(minPriceFilter.value) : null;
        const maxPrice = maxPriceFilter.value ? parseInt(maxPriceFilter.value) : null;
        
        let filtered = [...allProducts];
        
        if (category) {
            filtered = filtered.filter(p => p.category === category);
        }
        
        if (manufacturer) {
            filtered = filtered.filter(p => p.manufacturer === manufacturer);
        }
        
        if (minPrice !== null && !isNaN(minPrice)) {
            filtered = filtered.filter(p => p.price >= minPrice);
        }
        
        if (maxPrice !== null && !isNaN(maxPrice)) {
            filtered = filtered.filter(p => p.price <= maxPrice);
        }
        
        const catalogContainer = document.querySelector('.ob');
        if (catalogContainer) {
            if (filtered.length === 0) {
                catalogContainer.innerHTML = '<p style="color: #8b3a3a; text-align: center; grid-column: 1/-1;">Товаров не найдено</p>';
            } else {
                catalogContainer.innerHTML = filtered.map(product => renderProductCard(product)).join('');
            }
            
            catalogContainer.querySelectorAll('.f').forEach(card => {
                const viewButton = card.querySelector('.view-button');
                if (viewButton) {
                    viewButton.addEventListener('click', (e) => {
                        e.stopPropagation();
                        const productId = card.dataset.id;
                        window.location.href = `product.html?id=${productId}`;
                    });
                }
            });
            
            attachAddToCartListeners();
        }
    };
    
    categoryFilter.addEventListener('change', applyFilters);
    manufacturerFilter.addEventListener('change', applyFilters);
    minPriceFilter.addEventListener('input', applyFilters);
    maxPriceFilter.addEventListener('input', applyFilters);
    
    if (resetBtn) {
        resetBtn.addEventListener('click', () => {
            categoryFilter.value = '';
            manufacturerFilter.value = '';
            minPriceFilter.value = '';
            maxPriceFilter.value = '';
            applyFilters();
        });
    }
}

window.cartManager = cartManager;
window.updateCartUI = updateCartUI;