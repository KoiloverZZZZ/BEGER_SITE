// js/cart-page.js
import { cartManager } from './cart.js';
import { getCurrentUser } from './auth.js';

export function renderCartPage() {
    const container = document.getElementById('cart-page');
    const items = cartManager.getItems();
    const currentUser = getCurrentUser();
    
    if (!container) return;
    
    if (items.length === 0) {
        container.innerHTML = `
            <div class="empty-cart-page">
                <i class="fas fa-shopping-cart"></i>
                <h2>Ваша корзина пуста</h2>
                <p>Добавьте товары из каталога, чтобы оформить заказ</p>
                <a href="index.html" class="continue-shopping">Перейти в каталог</a>
            </div>
        `;
        return;
    }
    
    let tableHtml = `
        <div class="cart-page-header">
            <h1><i class="fas fa-shopping-cart"></i> Моя корзина</h1>
        </div>
        <table class="cart-items-table">
            <thead>
                <tr>
                    <th>Товар</th>
                    <th>Название</th>
                    <th>Цена</th>
                    <th>Количество</th>
                    <th>Сумма</th>
                    <th></th>
                </tr>
            </thead>
            <tbody>
    `;
    
    let total = 0;
    
    items.forEach(item => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;
        
        tableHtml += `
            <tr>
                <td><img src="${item.image}" alt="${item.name}" class="cart-product-img" onerror="this.src='https://via.placeholder.com/60x60?text=BEGER'"></td>
                <td>
                    <strong>${item.name}</strong><br>
                    <small style="color: #b8a0a0;">${item.manufacturer}</small>
                </td>
                <td>${item.price.toLocaleString()} ₽</td>
                <td>
                    <input type="number" class="cart-quantity-input" data-id="${item.id}" value="${item.quantity}" min="1" max="99">
                </td>
                <td>${itemTotal.toLocaleString()} ₽</td>
                <td>
                    <button class="remove-cart-item" data-id="${item.id}">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </table>
        `;
    });
    
    tableHtml += `
            </tbody>
        </table>
        <div class="cart-summary">
            <h3>Итого: ${total.toLocaleString()} ₽</h3>
            <button id="checkout-page-btn" class="checkout-page-btn">Оформить заказ</button>
        </div>
    `;
    
    container.innerHTML = tableHtml;
    
    document.querySelectorAll('.cart-quantity-input').forEach(input => {
        input.addEventListener('change', (e) => {
            const productId = parseInt(e.target.dataset.id);
            const newQuantity = parseInt(e.target.value);
            
            if (newQuantity > 0) {
                const currentItem = cartManager.getItems().find(i => i.id === productId);
                if (currentItem) {
                    cartManager.addItem(currentItem, newQuantity - currentItem.quantity);
                    renderCartPage();
                }
            } else {
                cartManager.removeItem(productId);
                renderCartPage();
            }
            
            updateCartCount();
        });
    });
    
    document.querySelectorAll('.remove-cart-item').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const productId = parseInt(e.currentTarget.dataset.id);
            cartManager.removeItem(productId);
            renderCartPage();
            updateCartCount();
        });
    });
    
    const checkoutBtn = document.getElementById('checkout-page-btn');
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', async () => {
            if (!currentUser) {
                const confirmLogin = confirm('Для оформления заказа необходимо войти в систему. Перейти на страницу входа?');
                if (confirmLogin) {
                    window.location.href = 'login.html';
                }
                return;
            }
            
            const orderItems = cartManager.getItems().map(item => ({
                id: item.id,
                name: item.name,
                price: item.price,
                image: item.image,
                manufacturer: item.manufacturer,
                quantity: item.quantity
            }));
            
            const orderData = {
                user_id: currentUser.id,
                items: orderItems,
                total_price: cartManager.getTotalPrice()
            };
            
            try {
                const response = await fetch('/beger/api/orders.php', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(orderData)
                });
                const result = await response.json();
                
                if (result.success) {
                    alert(`Заказ №${result.order.id} успешно оформлен! Спасибо за покупку!`);
                    cartManager.clearCart();
                    renderCartPage();
                    updateCartCount();
                } else {
                    alert('Ошибка при оформлении заказа: ' + result.error);
                }
            } catch (error) {
                console.error('Error:', error);
                alert('Произошла ошибка при оформлении заказа');
            }
        });
    }
}

function updateCartCount() {
    const count = cartManager.getTotalCount();
    document.querySelectorAll('.cart-count').forEach(el => {
        el.textContent = count;
        if (el.style.display !== 'none') {
            el.style.display = count > 0 ? 'inline-flex' : 'none';
        }
    });
}

document.addEventListener('DOMContentLoaded', () => {
    renderCartPage();
});