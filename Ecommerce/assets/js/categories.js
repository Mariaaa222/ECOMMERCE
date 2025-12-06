document.addEventListener('DOMContentLoaded', function() {
    loadCategories();
    setupSearchAndFilter();
    setupViewToggle();
    updateCartCount();
    setupHoverEffects();
    setupFilterReset();
    setupSorting();

    
    const collectionCards = document.querySelectorAll('.collection-card');
    collectionCards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-10px)';
        });
        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0)';
        });
    });

  
    const categoryCards = document.querySelectorAll('.category-card');
    categoryCards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            const info = this.querySelector('.category-info');
            info.style.opacity = '1';
        });
        card.addEventListener('mouseleave', function() {
            const info = this.querySelector('.category-info');
            info.style.opacity = '0.8';
        });
    });

   
    const specialCards = document.querySelectorAll('.special-card');
    specialCards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            const content = this.querySelector('.special-content');
            content.style.transform = 'translateX(10px)';
        });
        card.addEventListener('mouseleave', function() {
            const content = this.querySelector('.special-content');
            content.style.transform = 'translateX(0)';
        });
    });

    
    const accessoryCards = document.querySelectorAll('.accessory-card');
    accessoryCards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'scale(1.05)';
        });
        card.addEventListener('mouseleave', function() {
            this.style.transform = 'scale(1)';
        });
    });
});

function loadCategories() {
    const categories = JSON.parse(localStorage.getItem('categories')) || [];
    const products = JSON.parse(localStorage.getItem('products')) || [];
    
    // Load main categories
    const categoriesGrid = document.querySelector('.categories-grid');
    if (categoriesGrid) {
        if (categories.length === 0) {
            categoriesGrid.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-coffee"></i>
                    <h3>No Categories Found</h3>
                    <p>Categories will appear here once they are added.</p>
                </div>
            `;
            return;
        }

        categoriesGrid.innerHTML = categories.map(category => {
            const categoryProducts = products.filter(p => p.category === category.name);
            const image = categoryProducts[0]?.image || 'assets/images/default-category.jpg';
            const rating = getAverageRating(categoryProducts);
            
            return `
                <div class="category-card" data-category="${category.name}">
                    <div class="category-image">
                        <img src="${image}" alt="${category.name}">
                        <div class="category-overlay">
                            <span class="category-count">${categoryProducts.length} Products</span>
                        </div>
                    </div>
                    <div class="category-content">
                        <h2>${category.name}</h2>
                        <p>${getCategoryDescription(category.name)}</p>
                        <div class="category-stats">
                            <span><i class="fas fa-coffee"></i> ${categoryProducts.length} Products</span>
                            <span><i class="fas fa-star"></i> ${rating}</span>
                        </div>
                        <div class="category-actions">
                            <a href="products.html?category=${encodeURIComponent(category.name)}" class="category-link">Explore Collection</a>
                            <button class="quick-view-btn" data-category="${category.name}">
                                <i class="fas fa-eye"></i> Quick View
                            </button>
                        </div>
                    </div>
                </div>
            `;
        }).join('');

        // Add event listeners for quick view buttons
        document.querySelectorAll('.quick-view-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                const category = this.dataset.category;
                showQuickView(category);
            });
        });
    }

    // Load featured collections
    const collectionsGrid = document.querySelector('.collections-grid');
    if (collectionsGrid) {
        const featuredCollections = [
            {
                name: 'Seasonal Specials',
                description: 'Limited time offerings featuring unique flavors and exclusive roasts',
                image: 'assets/images/gift.jpg',
                link: 'products.html?collection=seasonal'
            },
            {
                name: 'Bestsellers',
                description: 'Our most popular coffees, loved by coffee enthusiasts worldwide',
                image: 'DARK.jpg',
                link: 'products.html?collection=bestsellers'
            },
            {
                name: 'Gift Sets',
                description: 'Curated collections perfect for gifting to coffee lovers',
                image: 'assets/images/giftsets.jpg',
                link: 'products.html?collection=gifts'
            }
        ];

        collectionsGrid.innerHTML = featuredCollections.map(collection => `
            <div class="collection-card">
                <div class="collection-image">
                    <img src="${collection.image}" alt="${collection.name}">
                    <div class="collection-overlay">
                        <span class="collection-tag">Featured</span>
                    </div>
                </div>
                <div class="collection-content">
                    <h3>${collection.name}</h3>
                    <p>${collection.description}</p>
                    <a href="${collection.link}" class="collection-link">View Collection</a>
                </div>
            </div>
        `).join('');
    }
}

function getCategoryDescription(categoryName) {
    const descriptions = {
        'Premium Coffee': 'Exceptional quality beans with unique flavor profiles and perfect roasting',
        'Specialty Coffee': 'Rare and distinctive coffee varieties from around the world',
        'Coffee Blends': 'Expertly crafted combinations for the perfect balance of flavors',
        'Limited Edition': 'Exclusive seasonal releases with unique characteristics',
        'Single Origin': 'Pure, unblended coffees showcasing regional characteristics',
        'Espresso': 'Perfectly roasted beans for rich and bold espresso shots',
        'Cold Brew': 'Specially selected beans for smooth and refreshing cold brew',
        'Decaf': 'Carefully processed decaffeinated coffees without compromising flavor'
    };
    return descriptions[categoryName] || 'Explore our curated selection of premium coffees';
}

function getAverageRating(products) {
    if (products.length === 0) return 'No ratings';
    const totalRating = products.reduce((sum, product) => sum + (product.rating || 0), 0);
    const average = totalRating / products.length;
    return average.toFixed(1) + '/5.0';
}

function setupSearchAndFilter() {
    const searchInput = document.createElement('input');
    searchInput.type = 'text';
    searchInput.placeholder = 'Search categories...';
    searchInput.className = 'category-search';
    
    const categoriesSection = document.querySelector('.categories-grid');
    if (categoriesSection) {
        categoriesSection.parentElement.insertBefore(searchInput, categoriesSection);
        
        searchInput.addEventListener('input', function(e) {
            const searchTerm = e.target.value.toLowerCase();
            const categoryCards = document.querySelectorAll('.category-card');
            
            categoryCards.forEach(card => {
                const categoryName = card.querySelector('h2').textContent.toLowerCase();
                const categoryDesc = card.querySelector('p').textContent.toLowerCase();
                
                if (categoryName.includes(searchTerm) || categoryDesc.includes(searchTerm)) {
                    card.style.display = 'block';
                } else {
                    card.style.display = 'none';
                }
            });
        });
    }

    // Setup filter event listeners
    const roastFilter = document.getElementById('roast-filter');
    const originFilter = document.getElementById('origin-filter');

    if (roastFilter) {
        roastFilter.addEventListener('change', filterCategories);
    }
    if (originFilter) {
        originFilter.addEventListener('change', filterCategories);
    }
}

function filterCategories() {
    const roastFilter = document.getElementById('roast-filter');
    const originFilter = document.getElementById('origin-filter');
    const categoryCards = document.querySelectorAll('.category-card');
    
    categoryCards.forEach(card => {
        const category = card.dataset.category;
        const products = JSON.parse(localStorage.getItem('products')) || [];
        const categoryProducts = products.filter(p => p.category === category);
        
        const roastMatch = !roastFilter.value || categoryProducts.some(p => p.roastLevel === roastFilter.value);
        const originMatch = !originFilter.value || categoryProducts.some(p => p.origin === originFilter.value);
        
        card.style.display = roastMatch && originMatch ? 'block' : 'none';
    });
}

function setupViewToggle() {
    const viewButtons = document.querySelectorAll('.view-btn');
    const categoriesGrid = document.querySelector('.categories-grid');
    
    viewButtons.forEach(button => {
        button.addEventListener('click', function() {
            const view = this.dataset.view;
            
            // Update active button
            viewButtons.forEach(btn => btn.classList.remove('active'));
            this.classList.add('active');
            
            // Update grid view
            if (view === 'list') {
                categoriesGrid.classList.add('list-view');
            } else {
                categoriesGrid.classList.remove('list-view');
            }
        });
    });
}

function setupHoverEffects() {
    // Collection cards hover effect
    const collectionCards = document.querySelectorAll('.collection-card');
    collectionCards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-10px)';
        });
        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0)';
        });
    });

    // Category cards hover effect
    const categoryCards = document.querySelectorAll('.category-card');
    categoryCards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            const info = this.querySelector('.category-info');
            if (info) {
                info.style.opacity = '1';
            }
        });
        card.addEventListener('mouseleave', function() {
            const info = this.querySelector('.category-info');
            if (info) {
                info.style.opacity = '0.8';
            }
        });
    });
}

function setupFilterReset() {
    const resetButton = document.createElement('button');
    resetButton.className = 'reset-filters-btn';
    resetButton.innerHTML = '<i class="fas fa-undo"></i> Reset Filters';
    
    const filterSection = document.querySelector('.category-filters');
    if (filterSection) {
        filterSection.appendChild(resetButton);
        
        resetButton.addEventListener('click', function() {
            const roastFilter = document.getElementById('roast-filter');
            const originFilter = document.getElementById('origin-filter');
            
            if (roastFilter) roastFilter.value = '';
            if (originFilter) originFilter.value = '';
            
            filterCategories();
        });
    }
}

function setupSorting() {
    const sortSelect = document.createElement('select');
    sortSelect.className = 'sort-select';
    sortSelect.innerHTML = `
        <option value="">Sort By</option>
        <option value="name-asc">Name (A-Z)</option>
        <option value="name-desc">Name (Z-A)</option>
        <option value="products-asc">Products (Low to High)</option>
        <option value="products-desc">Products (High to Low)</option>
    `;
    
    const categoriesHeader = document.querySelector('.categories-header');
    if (categoriesHeader) {
        const sortContainer = document.createElement('div');
        sortContainer.className = 'sort-container';
        sortContainer.appendChild(sortSelect);
        categoriesHeader.querySelector('.categories-actions').appendChild(sortContainer);
        
        sortSelect.addEventListener('change', function() {
            const value = this.value;
            const categoriesGrid = document.querySelector('.categories-grid');
            const cards = Array.from(categoriesGrid.children);
            
            cards.sort((a, b) => {
                const aName = a.querySelector('h2').textContent;
                const bName = b.querySelector('h2').textContent;
                const aProducts = parseInt(a.querySelector('.category-count').textContent);
                const bProducts = parseInt(b.querySelector('.category-count').textContent);
                
                switch(value) {
                    case 'name-asc':
                        return aName.localeCompare(bName);
                    case 'name-desc':
                        return bName.localeCompare(aName);
                    case 'products-asc':
                        return aProducts - bProducts;
                    case 'products-desc':
                        return bProducts - aProducts;
                    default:
                        return 0;
                }
            });
            
            categoriesGrid.innerHTML = '';
            cards.forEach(card => categoriesGrid.appendChild(card));
        });
    }
}

function showQuickView(category) {
    const products = JSON.parse(localStorage.getItem('products')) || [];
    const categoryProducts = products.filter(p => p.category === category);
    
    const modal = document.createElement('div');
    modal.className = 'quick-view-modal';
    modal.innerHTML = `
        <div class="quick-view-content">
            <button class="close-modal"><i class="fas fa-times"></i></button>
            <h2>${category}</h2>
            <div class="quick-view-products">
                ${categoryProducts.slice(0, 4).map(product => `
                    <div class="quick-view-product">
                        <img src="${product.image}" alt="${product.name}">
                        <h3>${product.name}</h3>
                        <p>${product.price}</p>
                    </div>
                `).join('')}
            </div>
            <a href="products.html?category=${encodeURIComponent(category)}" class="view-all-btn">View All Products</a>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    modal.querySelector('.close-modal').addEventListener('click', function() {
        modal.remove();
    });
    
    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            modal.remove();
        }
    });
}

function updateCartCount() {
    const cartCount = document.getElementById('cart-count');
    if (cartCount) {
        const cart = JSON.parse(localStorage.getItem('cart')) || [];
        cartCount.textContent = cart.length;
    }
}

// Add smooth scroll animation for category links
document.querySelectorAll('.category-link, .collection-link').forEach(link => {
    link.addEventListener('click', function(e) {
        e.preventDefault();
        const targetUrl = this.getAttribute('href');
        
        // Add fade-out animation
        document.body.style.opacity = '0';
        
        setTimeout(() => {
            window.location.href = targetUrl;
        }, 300);
    });
}); 