// Product Management Module
const ProductManagement = {
    products: [],
    categories: [
        { id: 'coffee-beans', name: 'Coffee Beans' },
        { id: 'ground-coffee', name: 'Ground Coffee' },
        { id: 'coffee-equipment', name: 'Coffee Equipment' }
    ],
    currentSort: { field: 'name', direction: 'asc' },
    currentFilter: null,

    // Initialize product management
    init() {
        this.loadProducts();
        this.setupEventListeners();
        this.setupSearchAndFilter();
        this.updateStats();
    },

    // Load products from localStorage or API
    loadProducts() {
        const storedProducts = localStorage.getItem('products');
        if (storedProducts) {
            this.products = JSON.parse(storedProducts);
        } else {
            // Sample products for demo
            this.products = [
                {
                    id: 1,
                    name: 'Arabica Coffee Beans',
                    category: 'coffee-beans',
                    price: 15.99,
                    stock: 100,
                    description: 'Premium Arabica coffee beans, known for their smooth and sweet taste with hints of chocolate and nuts.',
                    image: 'assets/images/products/arabica-beans.jpg',
                    status: 'active',
                    createdAt: new Date().toISOString()
                },
                {
                    id: 2,
                    name: 'Robusta Coffee Beans',
                    category: 'coffee-beans',
                    price: 12.99,
                    stock: 150,
                    description: 'Strong and bold Robusta coffee beans with a rich, earthy flavor and higher caffeine content.',
                    image: 'assets/images/products/robusta-beans.jpg',
                    status: 'active',
                    createdAt: new Date().toISOString()
                },
                {
                    id: 3,
                    name: 'Medium Roast Ground Coffee',
                    category: 'ground-coffee',
                    price: 9.99,
                    stock: 200,
                    description: 'Perfectly balanced medium roast ground coffee, ideal for drip coffee makers and pour-over methods.',
                    image: 'assets/images/products/medium-roast-ground.jpg',
                    status: 'active',
                    createdAt: new Date().toISOString()
                },
                {
                    id: 4,
                    name: 'Dark Roast Ground Coffee',
                    category: 'ground-coffee',
                    price: 10.99,
                    stock: 180,
                    description: 'Rich and bold dark roast ground coffee with intense flavor and low acidity.',
                    image: 'assets/images/products/dark-roast-ground.jpg',
                    status: 'active',
                    createdAt: new Date().toISOString()
                },
                {
                    id: 5,
                    name: 'Coffee Maker',
                    category: 'coffee-equipment',
                    price: 49.99,
                    stock: 30,
                    description: 'Automatic drip coffee maker with programmable settings and thermal carafe.',
                    image: 'assets/images/products/coffee-maker.jpg',
                    status: 'active',
                    createdAt: new Date().toISOString()
                },
                {
                    id: 6,
                    name: 'Coffee Grinder',
                    category: 'coffee-equipment',
                    price: 29.99,
                    stock: 25,
                    description: 'Electric coffee grinder with multiple grind settings for different brewing methods.',
                    image: 'assets/images/products/coffee-grinder.jpg',
                    status: 'active',
                    createdAt: new Date().toISOString()
                },
                {
                    id: 7,
                    name: 'French Press',
                    category: 'coffee-equipment',
                    price: 24.99,
                    stock: 40,
                    description: 'Classic French press for rich and full-bodied coffee brewing.',
                    image: 'assets/images/products/french-press.jpg',
                    status: 'active',
                    createdAt: new Date().toISOString()
                },
                {
                    id: 8,
                    name: 'Coffee Filters',
                    category: 'coffee-equipment',
                    price: 5.99,
                    stock: 300,
                    description: 'Premium coffee filters, compatible with most drip coffee makers.',
                    image: 'assets/images/products/coffee-filters.jpg',
                    status: 'active',
                    createdAt: new Date().toISOString()
                },
                {
                    id: 9,
                    name: 'Coffee Mug Set',
                    category: 'coffee-equipment',
                    price: 19.99,
                    stock: 50,
                    description: 'Set of 4 ceramic coffee mugs with modern design.',
                    image: 'assets/images/products/coffee-mugs.jpg',
                    status: 'active',
                    createdAt: new Date().toISOString()
                },
                {
                    id: 10,
                    name: 'Coffee Storage Container',
                    category: 'coffee-equipment',
                    price: 14.99,
                    stock: 35,
                    description: 'Airtight coffee storage container to keep your coffee fresh.',
                    image: 'assets/images/products/coffee-storage.jpg',
                    status: 'active',
                    createdAt: new Date().toISOString()
                }
            ];
            this.saveProducts();
        }
        this.renderProducts();
    },

    // Save products to localStorage
    saveProducts() {
        localStorage.setItem('products', JSON.stringify(this.products));
        this.updateStats();
    },

    // Update dashboard stats
    updateStats() {
        const totalProducts = this.products.length;
        const lowStockProducts = this.products.filter(p => p.stock < 10).length;
        const totalValue = this.products.reduce((sum, p) => sum + (p.price * p.stock), 0);

        document.getElementById('total-products').textContent = totalProducts;
        document.getElementById('low-stock-products').textContent = lowStockProducts;
        document.getElementById('total-inventory-value').textContent = `₱${totalValue.toFixed(2)}`;
    },

    // Setup event listeners
    setupEventListeners() {
        // Add product button
        const addProductBtn = document.getElementById('add-product-btn');
        if (addProductBtn) {
            addProductBtn.addEventListener('click', () => this.showProductModal());
        }

        // Product form submission
        const productForm = document.getElementById('product-form');
        if (productForm) {
            productForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleProductFormSubmit(e.target);
            });
        }

        // Image preview
        const imageInput = document.getElementById('product-image');
        if (imageInput) {
            imageInput.addEventListener('change', (e) => this.handleImagePreview(e));
        }

        // Modal close buttons
        document.querySelectorAll('.modal-close, [data-modal]').forEach(button => {
            button.addEventListener('click', () => {
                const modalId = button.dataset.modal;
                if (modalId) {
                    this.closeProductModal();
                }
            });
        });

        // Bulk actions
        const bulkActionSelect = document.getElementById('bulk-action');
        if (bulkActionSelect) {
            bulkActionSelect.addEventListener('change', (e) => this.handleBulkAction(e.target.value));
        }

        // Select all checkbox
        const selectAllCheckbox = document.getElementById('select-all-products');
        if (selectAllCheckbox) {
            selectAllCheckbox.addEventListener('change', (e) => this.toggleSelectAll(e.target.checked));
        }
    },

    // Setup search and filter functionality
    setupSearchAndFilter() {
        const searchInput = document.getElementById('product-search');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                this.currentFilter = e.target.value.toLowerCase();
                this.renderProducts();
            });
        }

        const categoryFilter = document.getElementById('category-filter');
        if (categoryFilter) {
            categoryFilter.addEventListener('change', (e) => {
                this.currentFilter = e.target.value;
                this.renderProducts();
            });
        }

        // Sort headers
        document.querySelectorAll('.sortable').forEach(header => {
            header.addEventListener('click', () => {
                const field = header.dataset.sort;
                this.currentSort.direction = this.currentSort.field === field && 
                    this.currentSort.direction === 'asc' ? 'desc' : 'asc';
                this.currentSort.field = field;
                this.renderProducts();
            });
        });
    },

    // Toggle select all products
    toggleSelectAll(checked) {
        document.querySelectorAll('.product-checkbox').forEach(checkbox => {
            checkbox.checked = checked;
        });
    },

    // Handle bulk actions
    handleBulkAction(action) {
        const selectedProducts = Array.from(document.querySelectorAll('.product-checkbox:checked'))
            .map(checkbox => parseInt(checkbox.dataset.productId));

        if (selectedProducts.length === 0) {
            this.showNotification('Please select products first', 'error');
            return;
        }

        switch (action) {
            case 'delete':
                if (confirm(`Are you sure you want to delete ${selectedProducts.length} products?`)) {
                    this.products = this.products.filter(p => !selectedProducts.includes(p.id));
                    this.saveProducts();
                    this.renderProducts();
                    this.showNotification('Selected products deleted successfully', 'success');
                }
                break;
            case 'update-status':
                this.showBulkStatusModal(selectedProducts);
                break;
        }
    },

    // Show bulk status update modal
    showBulkStatusModal(productIds) {
        const modal = document.getElementById('bulk-status-modal');
        if (!modal) return;

        modal.style.display = 'block';
        const form = document.getElementById('bulk-status-form');
        form.dataset.productIds = JSON.stringify(productIds);

        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const status = form.elements['bulk-status'].value;
            this.updateBulkStatus(productIds, status);
            modal.style.display = 'none';
        });
    },

    // Update bulk status
    updateBulkStatus(productIds, status) {
        this.products = this.products.map(product => {
            if (productIds.includes(product.id)) {
                return { ...product, status };
            }
            return product;
        });
        this.saveProducts();
        this.renderProducts();
        this.showNotification('Product status updated successfully', 'success');
    },

    // Render products in the table
    renderProducts() {
        const productsList = document.getElementById('products-list');
        if (!productsList) return;

        // Filter and sort products
        let filteredProducts = [...this.products];
        
        if (this.currentFilter) {
            filteredProducts = filteredProducts.filter(product => 
                product.name.toLowerCase().includes(this.currentFilter) ||
                product.category.toLowerCase().includes(this.currentFilter)
            );
        }

        filteredProducts.sort((a, b) => {
            const aValue = a[this.currentSort.field];
            const bValue = b[this.currentSort.field];
            
            if (typeof aValue === 'string') {
                return this.currentSort.direction === 'asc' 
                    ? aValue.localeCompare(bValue)
                    : bValue.localeCompare(aValue);
            }
            
            return this.currentSort.direction === 'asc'
                ? aValue - bValue
                : bValue - aValue;
        });

        productsList.innerHTML = filteredProducts.map(product => `
            <tr class="${product.stock < 10 ? 'low-stock' : ''}">
                <td>
                    <input type="checkbox" class="product-checkbox" data-product-id="${product.id}">
                </td>
                <td>
                    <img src="${product.image}" alt="${product.name}" class="product-thumbnail">
                </td>
                <td>${product.name}</td>
                <td>${this.getCategoryName(product.category)}</td>
                <td>₱${product.price.toFixed(2)}</td>
                <td>
                    <span class="stock-badge ${product.stock < 10 ? 'low' : 'good'}">
                        ${product.stock}
                    </span>
                </td>
                <td>
                    <span class="status-badge ${product.status}">
                        ${product.status}
                    </span>
                </td>
                <td>
                    <button class="action-btn edit-product" data-product-id="${product.id}">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="action-btn delete-product" data-product-id="${product.id}">
                        <i class="fas fa-trash"></i>
                    </button>
                    <button class="action-btn view-product" data-product-id="${product.id}">
                        <i class="fas fa-eye"></i>
                    </button>
                </td>
            </tr>
        `).join('');

        // Add event listeners to action buttons
        this.setupProductActionListeners(productsList);
    },

    // Setup product action listeners
    setupProductActionListeners(container) {
        container.querySelectorAll('.edit-product').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const productId = e.currentTarget.dataset.productId;
                this.showProductModal(productId);
            });
        });

        container.querySelectorAll('.delete-product').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const productId = e.currentTarget.dataset.productId;
                this.deleteProduct(productId);
            });
        });

        container.querySelectorAll('.view-product').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const productId = e.currentTarget.dataset.productId;
                this.showProductDetails(productId);
            });
        });
    },

    // Show product details
    showProductDetails(productId) {
        const product = this.products.find(p => p.id === parseInt(productId));
        if (!product) return;

        const modal = document.getElementById('product-details-modal');
        if (!modal) return;

        modal.querySelector('.product-details-content').innerHTML = `
            <div class="product-details-grid">
                <div class="product-image">
                    <img src="${product.image}" alt="${product.name}">
                </div>
                <div class="product-info">
                    <h3>${product.name}</h3>
                    <p class="category">${this.getCategoryName(product.category)}</p>
                    <p class="price">₱${product.price.toFixed(2)}</p>
                    <p class="stock">Stock: ${product.stock}</p>
                    <p class="status">Status: ${product.status}</p>
                    <p class="description">${product.description}</p>
                    <p class="created">Added: ${new Date(product.createdAt).toLocaleDateString()}</p>
                </div>
            </div>
        `;

        modal.style.display = 'block';
    },

    // Get category name from ID
    getCategoryName(categoryId) {
        const category = this.categories.find(c => c.id === categoryId);
        return category ? category.name : categoryId;
    },

    // Show product modal for adding/editing
    showProductModal(productId = null) {
        const modal = document.getElementById('product-modal');
        if (!modal) return;

        const product = productId ? this.products.find(p => p.id === parseInt(productId)) : null;
        const form = document.getElementById('product-form');
        const title = document.getElementById('product-form-title');

        if (product) {
            title.textContent = 'Edit Product';
            form.elements['product-name'].value = product.name;
            form.elements['product-category'].value = product.category;
            form.elements['product-price'].value = product.price;
            form.elements['product-stock'].value = product.stock;
            form.elements['product-description'].value = product.description;
            form.elements['product-status'].value = product.status;
            form.dataset.productId = product.id;

            // Show current image preview
            const imagePreview = document.getElementById('image-preview');
            if (imagePreview) {
                imagePreview.innerHTML = `<img src="${product.image}" alt="Current product image">`;
            }
        } else {
            title.textContent = 'Add New Product';
            form.reset();
            delete form.dataset.productId;
            
            // Clear image preview
            const imagePreview = document.getElementById('image-preview');
            if (imagePreview) {
                imagePreview.innerHTML = '';
            }
        }

        modal.style.display = 'block';
    },

    // Handle image preview
    handleImagePreview(event) {
        const file = event.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        const imagePreview = document.getElementById('image-preview');

        reader.onload = (e) => {
            imagePreview.innerHTML = `<img src="${e.target.result}" alt="Product image preview">`;
        };

        reader.readAsDataURL(file);
    },

    // Handle product form submission
    handleProductFormSubmit(form) {
        const formData = new FormData(form);
        const productId = form.dataset.productId;
        const imageFile = formData.get('product-image');
        
        const productData = {
            name: formData.get('product-name'),
            category: formData.get('product-category'),
            price: parseFloat(formData.get('product-price')),
            stock: parseInt(formData.get('product-stock')),
            description: formData.get('product-description'),
            status: formData.get('product-status') || 'active',
            createdAt: productId ? 
                this.products.find(p => p.id === parseInt(productId))?.createdAt : 
                new Date().toISOString()
        };

        // Handle image
        if (imageFile && imageFile.size > 0) {
            const reader = new FileReader();
            reader.onload = (e) => {
                productData.image = e.target.result;
                this.saveProduct(productId, productData);
            };
            reader.readAsDataURL(imageFile);
        } else {
            // Keep existing image if editing
            if (productId) {
                const existingProduct = this.products.find(p => p.id === parseInt(productId));
                if (existingProduct) {
                    productData.image = existingProduct.image;
                }
            } else {
                // Default image for new products
                productData.image = 'assets/images/products/default-product.jpg';
            }
            this.saveProduct(productId, productData);
        }
    },

    // Save product (add or update)
    saveProduct(productId, productData) {
        if (productId) {
            // Update existing product
            const productIndex = this.products.findIndex(p => p.id === parseInt(productId));
            if (productIndex !== -1) {
                this.products[productIndex] = { ...this.products[productIndex], ...productData };
            }
        } else {
            // Add new product
            productData.id = this.products.length + 1;
            this.products.push(productData);
        }

        this.saveProducts();
        this.renderProducts();
        this.closeProductModal();
        this.showNotification('Product saved successfully!', 'success');
    },

    // Delete product
    deleteProduct(productId) {
        if (confirm('Are you sure you want to delete this product?')) {
            this.products = this.products.filter(product => product.id !== parseInt(productId));
            this.saveProducts();
            this.renderProducts();
            this.showNotification('Product deleted successfully!', 'success');
        }
    },

    // Show notification
    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.innerHTML = `
            <i class="fas fa-${type === 'success' ? 'check-circle' : 'info-circle'}"></i>
            <span>${message}</span>
        `;
        document.body.appendChild(notification);

        // Show notification
        setTimeout(() => notification.classList.add('show'), 100);

        // Remove notification after 3 seconds
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    },

    // Close product modal
    closeProductModal() {
        const modal = document.getElementById('product-modal');
        if (modal) {
            modal.style.display = 'none';
        }
    }
};

// Initialize product management when the DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    ProductManagement.init();
}); 