class CartManager {
    constructor() {
        this.cartKey = 'shopping_cart';
        this.loadCart();
    }
    
    loadCart() {
        const savedCart = localStorage.getItem(this.cartKey);
        this.items = savedCart ? JSON.parse(savedCart) : [];
    }
    
    saveCart() {
        localStorage.setItem(this.cartKey, JSON.stringify(this.items));
        if (window.updateCartUI) window.updateCartUI();
    }
    
    addItem(product, quantity = 1) {
        const existingItem = this.items.find(item => item.id === product.id);
        
        if (existingItem) {
            existingItem.quantity += quantity;
        } else {
            this.items.push({
                id: product.id,
                name: product.name,
                price: product.price,
                image: product.image,
                manufacturer: product.manufacturer,
                quantity: quantity
            });
        }
        
        this.saveCart();
    }
    
    removeItem(productId) {
        this.items = this.items.filter(item => item.id !== productId);
        this.saveCart();
    }
    
    incrementItem(productId) {
        const item = this.items.find(item => item.id === productId);
        if (item) {
            item.quantity++;
            this.saveCart();
        }
    }
    
    decrementItem(productId) {
        const item = this.items.find(item => item.id === productId);
        if (item) {
            if (item.quantity > 1) {
                item.quantity--;
                this.saveCart();
            } else {
                this.removeItem(productId);
            }
        }
    }
    
    getItems() {
        return this.items;
    }
    
    getTotalPrice() {
        return this.items.reduce((total, item) => total + (item.price * item.quantity), 0);
    }
    
    getTotalCount() {
        return this.items.reduce((count, item) => count + item.quantity, 0);
    }
    
    clearCart() {
        this.items = [];
        this.saveCart();
    }
}

export const cartManager = new CartManager();