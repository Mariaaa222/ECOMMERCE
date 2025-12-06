document.addEventListener('DOMContentLoaded', function() {
    loadProducts();
    setupFilters();
});

let currentFilters = {
    roastLevel: '',
    origin: '',
    price: ''
};

let allProducts = [
    {
        id: 'ph-001',
        name: 'Batangas Barako',
        description: 'Bold and strong Liberica coffee with a distinctive flavor profile. Notes of dark chocolate, woody undertones, and a full-bodied finish.',
        price: 450,
        image: 'batangasbarako.jpg',
        origin: 'Batangas',
        roastLevel: 'Dark',
        type: 'Liberica',
        madeIn: 'Philippines'
    },
    {
        id: 'ph-002',
        name: 'Benguet Arabica',
        description: 'High-altitude Arabica with bright acidity, citrus notes, and a clean, sweet finish. Grown in the Cordillera mountains.',
        price: 550,
        image: 'benguetarabic.jpg',
        origin: 'Benguet',
        roastLevel: 'Medium',
        type: 'Arabica',
        madeIn: 'Philippines'
    },
    {
        id: 'ph-003',
        name: 'Sagada Mountain Tea',
        description: 'Rare, high-grown Arabica with floral notes, mild acidity, and hints of citrus. A delicate and complex cup.',
        price: 600,
        image: 'sagasa.jpg',
        origin: 'Sagada',
        roastLevel: 'Light',
        type: 'Arabica',
        madeIn: 'Philippines'
    },
    {
        id: 'ph-004',
        name: 'Bukidnon Reserve',
        description: 'Premium Robusta beans with notes of dark chocolate, earthy undertones, and a smooth finish. Perfect for espresso.',
        price: 400,
        image: 'bukidnon.jpg',
        origin: 'Bukidnon',
        roastLevel: 'Medium-Dark',
        type: 'Robusta',
        madeIn: 'Philippines'
    },
    {
        id: 'ph-005',
        name: 'Davao Peaberry',
        description: 'Selected peaberry beans with unique sweetness, full body, and notes of caramel and nuts.',
        price: 525,
        image: 'davao.jpg',
        origin: 'Davao',
        roastLevel: 'Medium',
        type: 'Arabica',
        madeIn: 'Philippines'
    },
    {
        id: 'ph-006',
        name: 'Sulu Royal Coffee',
        description: 'Rare Robusta variety with rich body, low acidity, and hints of spice and dark chocolate.',
        price: 475,
        image: 'sulu.jpg',
        origin: 'Sulu',
        roastLevel: 'Dark',
        type: 'Robusta',
        madeIn: 'Philippines'
    },
    {
        id: 'ph-007',
        name: 'Kalinga Organic',
        description: 'Organic Arabica from the highlands of Kalinga, featuring honey sweetness and mild fruit notes.',
        price: 575,
        image: 'kalinga.jpg',
        origin: 'Kalinga',
        roastLevel: 'Medium',
        type: 'Arabica',
        madeIn: 'Philippines'
    },
    {
        id: 'ph-008',
        name: 'Mount Apo Blend',
        description: 'A unique blend of Arabica and Robusta beans from the slopes of Mount Apo.',
        price: 500,
        image: 'APO.jpg',
        origin: 'Davao',
        roastLevel: 'Medium-Dark',
        type: 'Blend',
        madeIn: 'Philippines'
    },
    {
        id: 'ph-009',
        name: 'Matutum Estate',
        description: 'Single-estate coffee from Mount Matutum, featuring bright acidity and chocolate notes.',
        price: 525,
        image: 'MATUTUM.jpg',
        origin: 'South Cotabato',
        roastLevel: 'Medium',
        type: 'Arabica',
        madeIn: 'Philippines'
    },  
    {
        id: 'ph-010',
        name: 'Negros Blend',
        description: 'A smooth blend of Arabica and Robusta beans from the highlands of Negros.',
        price: 450,
        image: 'NEGROS.jpg',
        origin: 'Negros',
        roastLevel: 'Medium',
        type: 'Blend',
        madeIn: 'Philippines'
    }
];

function setupFilters() {
    const filterInputs = document.querySelectorAll('.filter-group select');
    filterInputs.forEach(input => {
        input.addEventListener('change', function() {
            currentFilters[this.id] = this.value;
            loadProducts();
        });
    });
}

function loadProducts() {
    const productsContainer = document.getElementById('products-container');
    if (!productsContainer) return;

    let filteredProducts = allProducts;

    // Apply filters
    if (currentFilters.roastLevel) {
        filteredProducts = filteredProducts.filter(p => p.roastLevel === currentFilters.roastLevel);
    }
    if (currentFilters.origin) {
        filteredProducts = filteredProducts.filter(p => p.origin === currentFilters.origin);
    }
    if (currentFilters.price) {
        filteredProducts = filteredProducts.filter(p => {
            switch (currentFilters.price) {
                case '0-400':
                    return p.price < 400;
                case '400-500':
                    return p.price >= 400 && p.price <= 500;
                case '500+':
                    return p.price > 500;
                default:
                    return true;
            }
        });
    }

    if (filteredProducts.length === 0) {
        productsContainer.innerHTML = `
            <div class="no-products">
                <i class="fas fa-coffee"></i>
                <h3>No products found</h3>
                <p>Try adjusting your filters to find what you're looking for.</p>
            </div>
        `;
        return;
    }

    productsContainer.innerHTML = filteredProducts.map(product => `
        <div class="product-card" data-product-id="${product.id}">
            <div class="product-image">
                <img src="${product.image}" alt="${product.name}" onerror="this.src='assets/images/placeholder.jpg'">
                <div class="product-actions">
                    <button class="add-to-cart" title="Add to Cart">
                        <i class="fas fa-shopping-cart"></i>
                    </button>
                    <button class="add-to-favorites" title="Add to Favorites">
                        <i class="far fa-heart"></i>
                    </button>
                </div>
            </div>
            <div class="product-info">
                <h3>${product.name}</h3>
                <p class="product-description">${product.description}</p>
                <div class="product-details">
                    <span class="roast-level">
                        <i class="fas fa-fire"></i> ${product.roastLevel}
                    </span>
                    <span class="origin">
                        <i class="fas fa-map-marker-alt"></i> ${product.origin}
                    </span>
                    <span class="type">
                        <i class="fas fa-coffee"></i> ${product.type}
                    </span>
                </div>
                <div class="product-footer">
                    <span class="product-price" data-price="${product.price}">₱${product.price.toFixed(2)}</span>
                    <button class="add-to-cart-btn">Add to Cart</button>
                </div>
            </div>
        </div>
    `).join('');

    setupCartButtons();
    setupFavoriteButtons();
}

function setupCartButtons() {
    document.querySelectorAll('.add-to-cart, .add-to-cart-btn').forEach(button => {
        button.addEventListener('click', function(e) {
            e.preventDefault();
            const productCard = this.closest('.product-card');
            const productId = productCard.dataset.productId;
            const product = allProducts.find(p => p.id === productId);
            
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
}

function setupFavoriteButtons() {
    document.querySelectorAll('.add-to-favorites').forEach(button => {
        button.addEventListener('click', function(e) {
            e.preventDefault();
            const productCard = this.closest('.product-card');
            const productId = productCard.dataset.productId;
            const product = allProducts.find(p => p.id === productId);
            
            if (product) {
                toggleFavorite(product);
                const icon = this.querySelector('i');
                icon.classList.toggle('far');
                icon.classList.toggle('fas');
                icon.classList.toggle('text-danger');
            }
        });
    });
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

function toggleFavorite(product) {
    let favorites = JSON.parse(localStorage.getItem('favorites')) || [];
    const index = favorites.findIndex(item => item.id === product.id);
    
    if (index === -1) {
        favorites.push(product);
        showNotification('Added to favorites!');
    } else {
        favorites.splice(index, 1);
        showNotification('Removed from favorites!');
    }
    
    localStorage.setItem('favorites', JSON.stringify(favorites));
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
    notification.className = `notification ${type}`;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    // Add styles
    notification.style.position = 'fixed';
    notification.style.bottom = '20px';
    notification.style.right = '20px';
    notification.style.backgroundColor = type === 'success' ? '#4CAF50' : '#f44336';
    notification.style.color = 'white';
    notification.style.padding = '1rem 2rem';
    notification.style.borderRadius = '5px';
    notification.style.zIndex = '1000';
    notification.style.animation = 'slideIn 0.3s ease-out';
    
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease-out';
        setTimeout(() => {
            notification.remove();
        }, 300);
    }, 3000);
} 