document.addEventListener('DOMContentLoaded', function() {
    initializeDashboard();
    loadUserData();
    setupEventListeners();
    // Load cart if we're on the cart section
    if (window.location.hash === '#cart' || !window.location.hash) {
        loadCart();
    }
});

function initializeDashboard() {
    // Set up dashboard navigation
    const menuLinks = document.querySelectorAll('.dashboard-menu a');
    const sections = document.querySelectorAll('.dashboard-section');

    menuLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const targetSection = this.getAttribute('data-section');

            // Update active states
            menuLinks.forEach(l => l.classList.remove('active'));
            this.classList.add('active');

            sections.forEach(section => {
                section.classList.remove('active');
                if (section.id === `${targetSection}-section`) {
                    section.classList.add('active');
                }
            });

            // Update URL hash
            window.location.hash = targetSection;

            // Load section-specific content
            switch(targetSection) {
                case 'cart':
                    loadCart();
                    break;
                case 'orders':
                    loadOrders();
                    break;
                case 'favorites':
                    loadFavorites();
                    break;
                case 'subscriptions':
                    loadSubscriptions();
                    break;
            }
        });
    });

    // Handle initial hash
    const hash = window.location.hash.slice(1) || 'cart';
    const activeLink = document.querySelector(`.dashboard-menu a[data-section="${hash}"]`);
    if (activeLink) {
        activeLink.click();
    }
}

function loadUserData() {
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    if (!currentUser) {
        window.location.href = 'index.html';
        return;
    }

    // Update profile information
    document.getElementById('user-name').textContent = `Welcome back, ${currentUser.name}!`;
    
    // Update profile form
    document.getElementById('name').value = currentUser.name || '';
    document.getElementById('email').value = currentUser.email || '';
    document.getElementById('phone').value = currentUser.phone || '';
    document.getElementById('address').value = currentUser.address || '';
    
    // Set avatar preview
    const avatarPreview = document.getElementById('avatar-preview-img');
    if (avatarPreview) {
        avatarPreview.src = currentUser.avatar || DEFAULT_AVATAR;
    }

    // Load user-specific data
    loadFavorites();
    loadOrders();
    loadSubscriptions();
}

function loadFavorites() {
    const favorites = JSON.parse(localStorage.getItem('favorites')) || [];
    const favoritesGrid = document.getElementById('favorites-grid');
    
    if (!favoritesGrid) return;

    if (favorites.length === 0) {
        favoritesGrid.innerHTML = `
            <div class="empty-state animated fadeIn">
                <i class="fas fa-heart pulse"></i>
                <h3>Your Favorites Collection is Empty</h3>
                <p>Discover and save your favorite coffee products for quick access</p>
                <a href="products.html" class="cta-button hover-effect">Explore Products</a>
            </div>
        `;
        return;
    }

    favoritesGrid.innerHTML = favorites.map(product => `
        <div class="product-card animated fadeIn" data-product-id="${product.id}">
            <div class="product-image">
                <div class="image-wrapper">
                    <img src="${product.image}" alt="${product.name}" 
                         onerror="this.src='assets/images/placeholder.jpg'"
                         loading="lazy">
                    <div class="product-badges">
                        ${product.isNew ? '<span class="badge new">New</span>' : ''}
                        ${product.discount ? `<span class="badge discount">-${product.discount}%</span>` : ''}
                    </div>
                </div>
                <div class="product-actions">
                    <button class="action-btn add-to-cart" title="Add to Cart">
                        <i class="fas fa-shopping-cart"></i>
                        <span class="tooltip">Add to Cart</span>
                    </button>
                    <button class="action-btn remove-favorite" title="Remove from Favorites">
                        <i class="fas fa-heart text-danger"></i>
                        <span class="tooltip">Remove</span>
                    </button>
                </div>
            </div>
            <div class="product-info">
                <h3 class="product-title">${product.name}</h3>
                <p class="product-description">${product.description || ''}</p>
                <div class="product-meta">
                    ${product.rating ? `
                        <div class="rating">
                            ${Array(5).fill('').map((_, i) => `
                                <i class="fas fa-star${i < Math.floor(product.rating) ? ' filled' : ''}"></i>
                            `).join('')}
                            <span>(${product.ratingCount || 0})</span>
                        </div>
                    ` : ''}
                </div>
                <div class="product-footer">
                    <div class="price-container">
                        ${product.originalPrice ? `
                            <span class="original-price">₱${product.originalPrice.toFixed(2)}</span>
                        ` : ''}
                        <span class="current-price">₱${product.price.toFixed(2)}</span>
                    </div>
                    <button class="add-to-cart-btn hover-effect">
                        <i class="fas fa-shopping-cart"></i>
                    Add to Cart
                </button>
                </div>
            </div>
        </div>
    `).join('');

    setupFavoriteEventListeners();
}

function setupFavoriteEventListeners() {
    // Add to cart buttons
    document.querySelectorAll('.add-to-cart, .add-to-cart-btn').forEach(button => {
        button.addEventListener('click', function(e) {
            e.preventDefault();
            const productCard = this.closest('.product-card');
            const productId = productCard.dataset.productId;
            const favorites = JSON.parse(localStorage.getItem('favorites')) || [];
            const product = favorites.find(p => p.id === productId);
            
            if (product) {
                addToCart({
                    id: product.id,
                    name: product.name,
                    price: product.price,
                    image: product.image,
                    quantity: 1
                });
            }
        });
    });

    // Remove from favorites buttons
    document.querySelectorAll('.remove-favorite').forEach(button => {
        button.addEventListener('click', function(e) {
            e.preventDefault();
            const productCard = this.closest('.product-card');
            const productId = productCard.dataset.productId;
            removeFavorite(productId);
        });
    });
}

function loadOrders() {
    const ordersList = document.getElementById('orders-list');
    if (!ordersList) return;

    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    const orders = JSON.parse(localStorage.getItem('orders')) || [];
    const userOrders = orders.filter(order => order.userId === currentUser.id);

    if (userOrders.length === 0) {
        ordersList.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-box-open"></i>
                <h3>No orders yet</h3>
                <p>Your order history will appear here</p>
                <a href="products.html" class="cta-button">Start Shopping</a>
            </div>
        `;
        return;
    }

    ordersList.innerHTML = userOrders.map(order => `
        <div class="order-card">
            <div class="order-header">
                <h3>Order #${order.id}</h3>
                <span class="order-date">${new Date(order.date).toLocaleDateString()}</span>
                <span class="order-status ${order.status.toLowerCase()}">${order.status}</span>
            </div>
            <div class="order-items">
                ${order.items.map(item => `
                    <div class="order-item">
                        <img src="${item.image}" alt="${item.name}" onerror="this.src='assets/images/placeholder.jpg'">
                        <div class="item-details">
                            <h4>${item.name}</h4>
                            <p>Quantity: ${item.quantity}</p>
                            <p>Price: ₱${item.price.toFixed(2)}</p>
                        </div>
                    </div>
                `).join('')}
            </div>
            <div class="order-footer">
                <div class="order-total">
                    <span>Total:</span>
                    <span class="total-amount">₱${order.total.toFixed(2)}</span>
                </div>
                <button class="reorder-btn" data-order-id="${order.id}">
                    <i class="fas fa-redo"></i> Reorder
                </button>
            </div>
        </div>
    `).join('');

    // Add event listeners for reorder buttons
    document.querySelectorAll('.reorder-btn').forEach(button => {
        button.addEventListener('click', function() {
            const orderId = this.dataset.orderId;
            reorder(orderId);
        });
    });
}

function loadSubscriptions() {
    const subscriptionsList = document.getElementById('subscriptions-list');
    if (!subscriptionsList) return;

    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    const subscriptions = JSON.parse(localStorage.getItem('subscriptions')) || [];
    const userSubscriptions = subscriptions.filter(sub => sub.userId === currentUser.id);

    if (userSubscriptions.length === 0) {
        subscriptionsList.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-sync"></i>
                <h3>No active subscriptions</h3>
                <p>Subscribe to receive fresh coffee regularly</p>
                <a href="subscription.html" class="cta-button">Browse Plans</a>
            </div>
        `;
        return;
    }

    // Render subscriptions if any exist
}

function setupEventListeners() {
    // Handle avatar upload
    const avatarUpload = document.getElementById('avatar-upload');
    if (avatarUpload) {
        avatarUpload.addEventListener('change', function(e) {
            const file = e.target.files[0];
            if (file) {
                if (file.size > 5000000) { // 5MB limit
                    showNotification('Image size should be less than 5MB', 'error');
                    return;
                }

                const reader = new FileReader();
                reader.onload = function(e) {
                    const avatarPreview = document.getElementById('avatar-preview-img');
                    avatarPreview.src = e.target.result;
                };
                reader.readAsDataURL(file);
            }
        });
    }

    // Handle profile form submission
    const profileForm = document.getElementById('profile-form');
    if (profileForm) {
        profileForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const currentUser = JSON.parse(localStorage.getItem('currentUser'));
            const users = JSON.parse(localStorage.getItem('users')) || [];
            
            const updatedUser = {
                ...currentUser,
                name: document.getElementById('name').value,
                email: document.getElementById('email').value,
                phone: document.getElementById('phone').value,
                address: document.getElementById('address').value,
                avatar: document.getElementById('avatar-preview-img').src
            };

            // Update users array
            const userIndex = users.findIndex(u => u.id === currentUser.id);
            if (userIndex !== -1) {
                users[userIndex] = { ...users[userIndex], ...updatedUser };
                localStorage.setItem('users', JSON.stringify(users));
                localStorage.setItem('currentUser', JSON.stringify(updatedUser));
                
                // Update UI
                document.getElementById('user-name').textContent = `Welcome back, ${updatedUser.name}!`;
                
                showNotification('Profile updated successfully');
            }
        });
    }
}

function removeFavorite(productId) {
    let favorites = JSON.parse(localStorage.getItem('favorites')) || [];
    favorites = favorites.filter(item => item.id !== productId);
    localStorage.setItem('favorites', JSON.stringify(favorites));
    loadFavorites();
    showNotification('Removed from favorites');
}

function reorder(orderId) {
    const orders = JSON.parse(localStorage.getItem('orders')) || [];
    const order = orders.find(o => o.id === orderId);
    
    if (order) {
        let cart = JSON.parse(localStorage.getItem('cart')) || [];
        order.items.forEach(item => {
            const existingItem = cart.find(cartItem => cartItem.id === item.id);
            if (existingItem) {
                existingItem.quantity += item.quantity;
            } else {
                cart.push({ ...item });
            }
        });
        
        localStorage.setItem('cart', JSON.stringify(cart));
        updateCartCount();
        showNotification('Items added to cart');
        
        // Redirect to cart
        window.location.href = 'cart.html';
    }
}

function addToCart(product) {
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    const existingItem = cart.find(item => item.id === product.id);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push(product);
    }
    
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();
    showNotification('Product added to cart!');
}

function updateCartCount() {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const cartCount = document.querySelector('.cart-count');
    if (cartCount) {
        cartCount.textContent = cart.reduce((total, item) => total + item.quantity, 0);
    }
}

function showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.className = `notification ${type} animated slideInRight`;
    
    notification.innerHTML = `
        <div class="notification-icon">
            <i class="fas ${type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'}"></i>
        </div>
        <div class="notification-content">
            <p class="notification-message">${message}</p>
        </div>
        <button class="notification-close">
            <i class="fas fa-times"></i>
        </button>
    `;
    
    document.body.appendChild(notification);
    
    // Add styles
    notification.style.position = 'fixed';
    notification.style.bottom = '20px';
    notification.style.right = '20px';
    notification.style.backgroundColor = type === 'success' ? '#4CAF50' : '#f44336';
    notification.style.color = 'white';
    notification.style.padding = '1rem';
    notification.style.borderRadius = '8px';
    notification.style.boxShadow = '0 4px 6px rgba(0, 0, 0, 0.1)';
    notification.style.zIndex = '1000';
    notification.style.display = 'flex';
    notification.style.alignItems = 'center';
    notification.style.gap = '12px';
    notification.style.minWidth = '300px';
    
    // Add close button functionality
    const closeBtn = notification.querySelector('.notification-close');
    closeBtn.addEventListener('click', () => {
        notification.classList.replace('slideInRight', 'slideOutRight');
        setTimeout(() => notification.remove(), 300);
    });
    
    // Auto-remove after delay
    setTimeout(() => {
        notification.classList.replace('slideInRight', 'slideOutRight');
        setTimeout(() => notification.remove(), 300);
    }, 5000);
}

function loadCart() {
    const cartItems = document.getElementById('cart-items');
    if (!cartItems) return;

    const cart = JSON.parse(localStorage.getItem('cart')) || [];

    if (cart.length === 0) {
        cartItems.innerHTML = `
            <div class="empty-cart animated fadeIn">
                <div class="empty-cart-icon">
                    <i class="fas fa-shopping-cart pulse"></i>
                </div>
                <h2>Your Shopping Cart is Empty</h2>
                <p>Time to treat yourself! Explore our collection of premium coffee products.</p>
                <div class="empty-cart-actions">
                    <a href="products.html" class="cta-button hover-effect">
                        <i class="fas fa-coffee"></i>
                        Discover Products
                    </a>
                    <a href="categories.html" class="secondary-button hover-effect">
                        <i class="fas fa-th-large"></i>
                        Browse Categories
                    </a>
                </div>
            </div>
        `;
        updateSummary(0);
        return;
    }

    cartItems.innerHTML = `
        <div class="cart-header">
            <h2>Shopping Cart (${cart.length} items)</h2>
            <button class="clear-cart-btn" id="clear-cart">
                <i class="fas fa-trash"></i>
                Clear Cart
            </button>
        </div>
        ${cart.map(item => `
            <div class="cart-item animated fadeIn" data-id="${item.id}">
                <div class="item-image">
                    <div class="image-wrapper">
                        <img src="${item.image || `assets/images/${item.id}.jpg`}" 
                             alt="${item.name}" 
                             onerror="this.src='assets/images/placeholder.jpg'"
                             loading="lazy">
                    </div>
                </div>
                <div class="item-details">
                    <h3 class="item-title">${item.name}</h3>
                    <p class="item-meta">
                        ${item.variant ? `<span class="variant">${item.variant}</span>` : ''}
                        ${item.size ? `<span class="size">${item.size}</span>` : ''}
                    </p>
                    <p class="item-price">₱${item.price.toFixed(2)}</p>
                </div>
                <div class="item-quantity">
                    <button class="quantity-btn minus" data-id="${item.id}" data-change="-1">
                        <i class="fas fa-minus"></i>
                    </button>
                    <input type="number" class="quantity-input" value="${item.quantity}" 
                           min="1" max="99" data-id="${item.id}">
                    <button class="quantity-btn plus" data-id="${item.id}" data-change="1">
                        <i class="fas fa-plus"></i>
                    </button>
                </div>
                <div class="item-total">
                    <span class="total-label">Total:</span>
                    <span class="total-amount">₱${(item.price * item.quantity).toFixed(2)}</span>
                </div>
                <button class="remove-item hover-effect" data-id="${item.id}">
                    <i class="fas fa-trash"></i>
                    <span class="tooltip">Remove</span>
                </button>
            </div>
        `).join('')}
        <div class="cart-summary animated fadeIn">
            <div class="summary-row subtotal">
                <span>Subtotal:</span>
                <span id="subtotal">₱${calculateTotal(cart).toFixed(2)}</span>
            </div>
            <div class="summary-row shipping">
                <span>Shipping:</span>
                <span id="shipping">₱${cart.length > 0 ? '50.00' : '0.00'}</span>
            </div>
            ${calculateTotal(cart) >= 1000 ? `
                <div class="summary-row discount">
                    <span>Discount (10%):</span>
                    <span id="discount">-₱${(calculateTotal(cart) * 0.1).toFixed(2)}</span>
                </div>
            ` : ''}
            <div class="summary-row total">
                <span>Total:</span>
                <span id="total">₱${(calculateTotal(cart) + (cart.length > 0 ? 50 : 0) - (calculateTotal(cart) >= 1000 ? calculateTotal(cart) * 0.1 : 0)).toFixed(2)}</span>
            </div>
            <button id="checkout-btn" class="checkout-btn hover-effect ${cart.length === 0 ? 'disabled' : ''}">
                <i class="fas fa-lock"></i>
                Proceed to Checkout
            </button>
            <div class="secure-checkout">
                <i class="fas fa-shield-alt"></i>
                <span>Secure Checkout</span>
            </div>
            <div class="accepted-payments">
                <img src="assets/images/visa.png" alt="Visa">
                <img src="assets/images/mastercard.png" alt="Mastercard">
                <img src="assets/images/paypal.png" alt="PayPal">
            </div>
        </div>
    `;

    setupCartEventListeners();
    updateSummary(calculateTotal(cart));
}

function setupCartEventListeners() {
    // Quantity buttons
    document.querySelectorAll('.quantity-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const id = this.dataset.id;
            const change = parseInt(this.dataset.change);
            updateQuantity(id, change);
        });
    });

    // Remove buttons
    document.querySelectorAll('.remove-item').forEach(btn => {
        btn.addEventListener('click', function() {
            const id = this.dataset.id;
            removeItem(id);
        });
    });

    // Checkout button
    const checkoutBtn = document.getElementById('checkout-btn');
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', function() {
            const cart = JSON.parse(localStorage.getItem('cart')) || [];
            if (cart.length === 0) {
                showNotification('Your cart is empty', 'error');
                return;
            }
            
            const currentUser = JSON.parse(localStorage.getItem('currentUser'));
            if (!currentUser) {
                showNotification('Please login to checkout', 'error');
                return;
            }

            // Here you would typically redirect to a checkout page
            window.location.href = 'checkout.html';
        });
    }
}

function updateQuantity(productId, change) {
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    const item = cart.find(item => item.id === productId);
    
    if (item) {
        item.quantity += change;
        if (item.quantity <= 0) {
            cart = cart.filter(item => item.id !== productId);
        }
        localStorage.setItem('cart', JSON.stringify(cart));
        loadCart();
        updateCartCount();
        showNotification(item.quantity <= 0 ? 'Item removed from cart' : 'Quantity updated');
    }
}

function removeItem(productId) {
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    cart = cart.filter(item => item.id !== productId);
    localStorage.setItem('cart', JSON.stringify(cart));
    loadCart();
    updateCartCount();
    showNotification('Item removed from cart');
}

function calculateTotal(cart) {
    return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
}

function updateSummary(subtotal) {
    const shipping = subtotal > 0 ? 50 : 0; // ₱50 shipping fee
    const total = subtotal + shipping;

    document.getElementById('subtotal').textContent = `₱${subtotal.toFixed(2)}`;
    document.getElementById('shipping').textContent = `₱${shipping.toFixed(2)}`;
    document.getElementById('total').textContent = `₱${total.toFixed(2)}`;

    const checkoutBtn = document.getElementById('checkout-btn');
    if (checkoutBtn) {
        checkoutBtn.disabled = subtotal === 0;
    }
} 