// Cart Management Module
const CartManager = {
    cart: [],
    
    init() {
        this.loadCart();
        this.setupEventListeners();
        this.renderCart();
        this.setupGlobalEventListeners();
    },

    loadCart() {
        const savedCart = localStorage.getItem('cart');
        this.cart = savedCart ? JSON.parse(savedCart) : [];
    },

    saveCart() {
        localStorage.setItem('cart', JSON.stringify(this.cart));
        this.updateCartCount();
        this.updateCartTotal();
    },

    setupEventListeners() {
        // Checkout button
        const checkoutBtn = document.getElementById('checkout-btn');
        if (checkoutBtn) {
            checkoutBtn.addEventListener('click', () => this.handleCheckout());
        }

        // Quantity input changes with debounce
        let quantityTimeout;
        document.addEventListener('input', (e) => {
            if (e.target.classList.contains('quantity-input')) {
                clearTimeout(quantityTimeout);
                quantityTimeout = setTimeout(() => {
                    const productId = e.target.dataset.productId;
                    const newQuantity = parseInt(e.target.value);
                    if (!isNaN(newQuantity)) {
                        this.updateQuantity(productId, newQuantity);
                    }
                }, 300);
            }
        });

        // Quantity button clicks with animation
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('quantity-btn')) {
                const btn = e.target;
                btn.classList.add('clicked');
                setTimeout(() => btn.classList.remove('clicked'), 200);

                const productId = btn.dataset.productId;
                const change = parseInt(btn.dataset.change);
                const currentQuantity = this.getProductQuantity(productId);
                this.updateQuantity(productId, currentQuantity + change);
            }
        });

        // Remove item clicks with animation
        document.addEventListener('click', (e) => {
            if (e.target.closest('.remove-item')) {
                const removeBtn = e.target.closest('.remove-item');
                const cartItem = removeBtn.closest('.cart-item');
                const productId = removeBtn.dataset.productId;
                
                cartItem.classList.add('removing');
                setTimeout(() => {
                    this.removeItem(productId);
                }, 300);
            }
        });
    },

    setupGlobalEventListeners() {
        // Listen for add to cart events from other pages
        document.addEventListener('addToCart', (e) => {
            if (e.detail && e.detail.product) {
                this.addToCart(e.detail.product);
            }
        });
    },

    addToCart(product) {
        const existingItem = this.cart.find(item => item.id === product.id);
        
        if (existingItem) {
            existingItem.quantity += 1;
            this.showNotification(`Added another ${product.name} to cart`, 'success');
        } else {
            this.cart.push({
                id: product.id,
                name: product.name,
                price: product.price,
                image: product.image,
                quantity: 1
            });
            this.showNotification(`${product.name} added to cart!`, 'success');
        }

        this.saveCart();
        this.renderCart();
        this.animateCartIcon();
    },

    updateQuantity(productId, newQuantity) {
        const item = this.cart.find(item => item.id === productId);
        if (!item) return;

        newQuantity = Math.max(1, Math.min(99, newQuantity));
        const oldQuantity = item.quantity;
        
        if (newQuantity === oldQuantity) {
            // If quantity didn't change, just return
            return;
        }

        item.quantity = newQuantity;

        this.saveCart();

        // Update specific DOM elements for smoother transition
        const cartItemElement = document.querySelector(`.cart-item[data-product-id="${productId}"]`);
        if (cartItemElement) {
            const quantityInput = cartItemElement.querySelector('.quantity-input');
            const itemTotalElement = cartItemElement.querySelector('.cart-item-total');

            if (quantityInput) {
                quantityInput.value = newQuantity;
                // Add animation class to input if needed, or rely on button animation
            }

            if (itemTotalElement) {
                itemTotalElement.textContent = `₱${(item.price * newQuantity).toFixed(2)}`;
                // Add a subtle animation class
                itemTotalElement.classList.add('updated');
                setTimeout(() => itemTotalElement.classList.remove('updated'), 300);
            }
        }

        // Show notification only if quantity actually changed
        if (newQuantity > oldQuantity) {
            this.showNotification(`Increased quantity of ${item.name}`, 'info');
        } else if (newQuantity < oldQuantity) {
            this.showNotification(`Decreased quantity of ${item.name}`, 'info');
        }
        
        // Only re-render the full cart if an item was removed (which shouldn't happen with 1-99 limit)
        // this.renderCart(); // Removed this call here
    },

    removeItem(productId) {
        const item = this.cart.find(item => item.id === productId);
        if (!item) return;

        this.cart = this.cart.filter(item => item.id !== productId);
        this.saveCart();
        this.renderCart(); // Keep this call for structural changes
        this.showNotification(`${item.name} removed from cart`, 'info');
        this.animateCartIcon();
    },

    getProductQuantity(productId) {
        const item = this.cart.find(item => item.id === productId);
        return item ? item.quantity : 0;
    },

    calculateTotal() {
        return this.cart.reduce((total, item) => total + (item.price * item.quantity), 0);
    },

    updateCartCount() {
        const cartCount = document.getElementById('cart-count');
        if (cartCount) {
            const totalItems = this.cart.reduce((sum, item) => sum + item.quantity, 0);
            cartCount.textContent = totalItems;
            
            // Add animation class
            cartCount.classList.add('updated');
            setTimeout(() => cartCount.classList.remove('updated'), 300);
        }
    },

    updateCartTotal() {
        const cartTotal = document.getElementById('cart-total-amount');
        if (cartTotal) {
            const total = this.calculateTotal();
            cartTotal.textContent = `₱${total.toFixed(2)}`;
            
            // Add animation class
            cartTotal.classList.add('updated');
            setTimeout(() => cartTotal.classList.remove('updated'), 300);
        }
    },

    animateCartIcon() {
        const cartIcon = document.querySelector('.cart-icon');
        if (cartIcon) {
            cartIcon.classList.add('bounce');
            setTimeout(() => cartIcon.classList.remove('bounce'), 300);
        }
    },

    renderCart() {
        const cartItems = document.getElementById('cart-items');
        const emptyCart = document.getElementById('empty-cart');
        const cartTotal = document.getElementById('cart-total-amount');
        
        if (!cartItems || !emptyCart) return;

        if (this.cart.length === 0) {
            cartItems.innerHTML = '';
            emptyCart.style.display = 'block';
            if (cartTotal) cartTotal.textContent = '₱0.00';
                return;
            }
            
        emptyCart.style.display = 'none';
        const total = this.calculateTotal();

        cartItems.innerHTML = this.cart.map(item => `
            <div class="cart-item" data-product-id="${item.id}">
                <img src="${item.image}" alt="${item.name}" class="cart-item-image">
                <div class="cart-item-details">
                    <h3 class="cart-item-name">${item.name}</h3>
                    <p class="cart-item-price">₱${item.price.toFixed(2)}</p>
                </div>
                <div class="quantity-controls">
                    <button class="quantity-btn" data-product-id="${item.id}" data-change="-1">
                        <i class="fas fa-minus"></i>
                    </button>
                    <input type="number" class="quantity-input" value="${item.quantity}" 
                           min="1" max="99" data-product-id="${item.id}">
                    <button class="quantity-btn" data-product-id="${item.id}" data-change="1">
                        <i class="fas fa-plus"></i>
                    </button>
                </div>
                <div class="cart-item-total">₱${(item.price * item.quantity).toFixed(2)}</div>
                <button class="remove-item" data-product-id="${item.id}">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `).join('');

        if (cartTotal) cartTotal.textContent = `₱${total.toFixed(2)}`;
        this.updateCartCount();
    },

    handleCheckout() {
        if (this.cart.length === 0) {
            this.showNotification('Your cart is empty!', 'error');
                return;
            }

        const isLoggedIn = localStorage.getItem('user');
        if (!isLoggedIn) {
            this.showNotification('Please login to checkout', 'error');
            // Show login modal
            const loginTab = document.querySelector('.dropdown-tab[data-form="login"]');
            if (loginTab) {
                loginTab.click();
            }
            return;
        }

        // Proceed with checkout
        this.showNotification('Proceeding to checkout...', 'success');
        // Add your checkout logic here
    },

    showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
        notification.innerHTML = `
            <i class="fas fa-${type === 'success' ? 'check-circle' : 'info-circle'}"></i>
            <span>${message}</span>
        `;
    document.body.appendChild(notification);
    
        // Show notification with animation
        requestAnimationFrame(() => {
            notification.classList.add('show');
        });

        // Remove notification after 3 seconds
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => notification.remove(), 300);
    }, 3000);
}
};

// Initialize cart when the DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    CartManager.init();
});

// Add CSS animations
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }

    @keyframes bounce {
        0%, 100% { transform: scale(1); }
        50% { transform: scale(1.2); }
    }

    @keyframes fadeIn {
        from { opacity: 0; }
        to { opacity: 1; }
    }

    @keyframes fadeOut {
        from { opacity: 1; }
        to { opacity: 0; }
    }

    .notification {
        box-shadow: 0 2px 5px rgba(0,0,0,0.2);
        animation: slideIn 0.3s ease-out;
    }

    .notification.show {
        animation: slideIn 0.3s ease-out;
    }

    .notification.hide {
        animation: slideOut 0.3s ease-out;
    }

    .cart-icon.bounce {
        animation: bounce 0.3s ease-in-out;
    }

    .cart-item {
        animation: fadeIn 0.3s ease-out;
    }

    .cart-item.removing {
        animation: fadeOut 0.3s ease-out;
    }

    .quantity-btn.clicked {
        transform: scale(0.95);
    }

    #cart-count.updated {
        animation: bounce 0.3s ease-in-out;
    }

    #cart-total-amount.updated {
        animation: fadeIn 0.3s ease-out;
    }
`;
document.head.appendChild(style);