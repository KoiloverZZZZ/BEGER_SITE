const API_BASE = '/beger/api';

export async function loadProducts() {
    try {
        const response = await fetch(`${API_BASE}/products.php`);
        if (!response.ok) throw new Error('Network error');
        return await response.json();
    } catch (error) {
        console.error('Load products error:', error);
        throw new Error('Ошибка загрузки товаров');
    }
}

function getCategoryText(category) {
    const texts = {
        'treadmills': 'Беговая дорожка',
        'bikes': 'Велотренажер',
        'ellipticals': 'Эллиптический тренажер',
        'weights': 'Прочие товары'
    };
    return texts[category] || 'Фитнес оборудование';
}

export function renderProductCard(product) {
    const categoryText = getCategoryText(product.category);
    
    return `
    <div class="f" data-id="${product.id}">
      <div class="category-badge">${categoryText}</div>
      <img src="${product.image}" class="photo" alt="${product.name}" onerror="this.src='https://via.placeholder.com/300x300?text=BEGER'">
      <h3>${product.name}</h3>
      <p>${(product.description || '').substring(0, 80)}${(product.description || '').length > 80 ? '...' : ''}</p>
      <p class="price">${(product.price || 0).toLocaleString()} ₽</p>
      <button class="view-button">Подробнее</button>
      <button class="add-to-cart-btn">В корзину</button>
    </div>
  `;
}

export async function renderProductList(container) {
    try {
        const products = await loadProducts();
        container.innerHTML = products.map(renderProductCard).join('');
        
        container.querySelectorAll('.f').forEach(card => {
            const viewButton = card.querySelector('.view-button');
            viewButton.addEventListener('click', (e) => {
                e.stopPropagation();
                const productId = card.dataset.id;
                window.location.href = `product.html?id=${productId}`;
            });
        });
    } catch (error) {
        console.error('Error rendering product list:', error);
        container.innerHTML = '<p style="color: #8b3a3a; text-align: center;">Ошибка загрузки товаров</p>';
    }
}

export function renderProductDetails(product) {
    let specsHtml = '';
    
    if (product.category === 'treadmills') {
        specsHtml = `
            <li><strong><i class="fas fa-tachometer-alt"></i> Макс. скорость:</strong> ${product.max_speed || '—'}</li>
            <li><strong><i class="fas fa-microchip"></i> Мощность мотора:</strong> ${product.motor_power || '—'}</li>
            <li><strong><i class="fas fa-arrow-up"></i> Наклон полотна:</strong> ${product.incline || '—'}</li>
            <li><strong><i class="fas fa-weight-hanging"></i> Макс. вес пользователя:</strong> ${product.max_user_weight || '—'}</li>
            <li><strong><i class="fas fa-tv"></i> Дисплей:</strong> ${product.display || '—'}</li>
            <li><strong><i class="fas fa-compress-alt"></i> Складная конструкция:</strong> ${product.folding || 'Нет'}</li>
        `;
    } else if (product.category === 'bikes') {
        specsHtml = `
            <li><strong><i class="fas fa-sliders-h"></i> Тип нагрузки:</strong> ${product.resistance_type || '—'}</li>
            <li><strong><i class="fas fa-weight"></i> Вес маховика:</strong> ${product.flywheel_weight || '—'}</li>
            <li><strong><i class="fas fa-weight-hanging"></i> Макс. вес пользователя:</strong> ${product.max_user_weight || '—'}</li>
            <li><strong><i class="fas fa-tv"></i> Дисплей:</strong> ${product.display || '—'}</li>
            <li><strong><i class="fas fa-chair"></i> Регулировка сиденья:</strong> ${product.seat_adjustment || '—'}</li>
        `;
    } else if (product.category === 'ellipticals') {
        specsHtml = `
            <li><strong><i class="fas fa-sliders-h"></i> Тип нагрузки:</strong> ${product.resistance_type || '—'}</li>
            <li><strong><i class="fas fa-ruler"></i> Длина шага:</strong> ${product.stride_length || '—'}</li>
            <li><strong><i class="fas fa-weight"></i> Вес маховика:</strong> ${product.flywheel_weight || '—'}</li>
            <li><strong><i class="fas fa-weight-hanging"></i> Макс. вес пользователя:</strong> ${product.max_user_weight || '—'}</li>
            <li><strong><i class="fas fa-tv"></i> Дисплей:</strong> ${product.display || '—'}</li>
            <li><strong><i class="fas fa-chart-line"></i> Уровней нагрузки:</strong> ${product.steps_count || '—'}</li>
        `;
    } else if (product.category === 'weights') {
        specsHtml = `
            <li><strong><i class="fas fa-ruler"></i> Длина грифа:</strong> ${product.bar_length || '—'}</li>
            <li><strong><i class="fas fa-circle"></i> Диаметр грифа:</strong> ${product.bar_diameter || '—'}</li>
            <li><strong><i class="fas fa-weight-hanging"></i> Тип весов:</strong> ${product.weight_type || '—'}</li>
            <li><strong><i class="fas fa-chart-line"></i> Макс. нагрузка:</strong> ${product.max_load || '—'}</li>
            <li><strong><i class="fas fa-box"></i> Комплектация:</strong> ${product.includes || '—'}</li>
        `;
    }
    
    const categoryText = getCategoryText(product.category);
    
    return `
        <div class="product-image">
          <img src="${product.image}" alt="${product.name}" onerror="this.src='https://via.placeholder.com/400x400?text=BEGER'">
        </div>
        <div class="product-info">
          <div class="product-category">${categoryText}</div>
          <h1>${product.name}</h1>
          <p class="price">${(product.price || 0).toLocaleString()} ₽</p>
          <div class="specs">
            <h3><i class="fas fa-chart-line"></i> Характеристики:</h3>
            <ul>
              <li><strong><i class="fas fa-industry"></i> Производитель:</strong> ${product.manufacturer || 'BEGER Fitness'}</li>
              <li><strong><i class="fas fa-cube"></i> Материал:</strong> ${product.material || '—'}</li>
              ${specsHtml}
            </ul>
          </div>
          <div class="description">
            <h3><i class="fas fa-info-circle"></i> Описание:</h3>
            <p>${product.description || 'Нет описания'}</p>
          </div>
          <button class="buy-button">
            <i class="fas fa-shopping-cart"></i> Добавить в корзину
          </button>
        </div>
    `;
}

export async function getProductById(id) {
    try {
        const response = await fetch(`${API_BASE}/products.php?id=${id}`);
        if (!response.ok) throw new Error('Network error');
        return await response.json();
    } catch (error) {
        console.error('Get product by id error:', error);
        throw new Error('Ошибка загрузки товара');
    }
}

export async function addProduct(productData) {
    try {
        const response = await fetch(`${API_BASE}/products.php`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(productData)
        });
        return await response.json();
    } catch (error) {
        console.error('Add product error:', error);
        return { success: false, error: 'Ошибка соединения с сервером' };
    }
}

export async function updateProduct(productId, productData) {
    try {
        const response = await fetch(`${API_BASE}/products.php?id=${productId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(productData)
        });
        return await response.json();
    } catch (error) {
        console.error('Update product error:', error);
        return { success: false, error: 'Ошибка соединения с сервером' };
    }
}

export async function deleteProduct(productId) {
    try {
        const response = await fetch(`${API_BASE}/products.php?id=${productId}`, {
            method: 'DELETE'
        });
        return await response.json();
    } catch (error) {
        console.error('Delete product error:', error);
        return { success: false, error: 'Ошибка соединения с сервером' };
    }
}

export async function updateCatalogIfOpen() {
    if (window.location.pathname.includes('index.html') || 
        window.location.pathname === '/' || 
        window.location.pathname.endsWith('/') ||
        document.querySelector('.ob')) {
        
        const catalogContainer = document.querySelector('.ob');
        if (catalogContainer) {
            await renderProductList(catalogContainer);
        }
    }
}