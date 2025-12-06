// Session Management
function checkAdminSession() {
    const adminSession = JSON.parse(localStorage.getItem('adminSession'));
    
    if (!adminSession) {
        window.location.href = 'admin-login.html';
        return false;
    }

    // Check if session is expired (24 hours)
    const now = new Date().getTime();
    const sessionAge = now - adminSession.timestamp;
    if (sessionAge > 24 * 60 * 60 * 1000) {
        localStorage.removeItem('adminSession');
        window.location.href = 'admin-login.html';
        return false;
    }

    // Update session timestamp
    adminSession.timestamp = now;
    localStorage.setItem('adminSession', JSON.stringify(adminSession));
    return true;
}

function logout() {
    localStorage.removeItem('adminSession');
    window.location.href = 'admin-login.html';
}

// Initialize Admin Dashboard
document.addEventListener('DOMContentLoaded', function() {
    if (!checkAdminSession()) return;
    
    initializeAdmin();
    loadDashboardData();
    setupEventListeners();
});

function initializeAdmin() {
    const adminSession = JSON.parse(localStorage.getItem('adminSession'));
    if (!adminSession) {
        window.location.href = 'admin-login.html';
        return;
    }

    // Update admin name in the dashboard
    document.getElementById('admin-name').textContent = `Welcome, ${adminSession.name}`;

    // Set up dashboard navigation
    const menuLinks = document.querySelectorAll('.dashboard-menu a');
    const sections = document.querySelectorAll('.dashboard-section');

    menuLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const targetSection = this.getAttribute('data-section');

            menuLinks.forEach(l => l.classList.remove('active'));
            this.classList.add('active');

            sections.forEach(section => {
                section.classList.remove('active');
                if (section.id === `${targetSection}-section`) {
                    section.classList.add('active');
                }
            });

            window.location.hash = targetSection;
        });
    });

    // Handle initial hash
    const hash = window.location.hash.slice(1) || 'overview';
    const activeLink = document.querySelector(`.dashboard-menu a[data-section="${hash}"]`);
    if (activeLink) {
        activeLink.click();
    }
}

function loadDashboardData() {
    // Load mock data for demonstration
    loadOverviewStats();
    loadProducts();
    loadOrders();
    loadUsers();
    loadCategories();
    loadSettings();
}

function loadOverviewStats() {
    const orders = JSON.parse(localStorage.getItem('orders')) || [];
    const users = JSON.parse(localStorage.getItem('users')) || [];
    const products = JSON.parse(localStorage.getItem('products')) || [];

    document.getElementById('total-orders').textContent = orders.length;
    document.getElementById('total-users').textContent = users.length;
    document.getElementById('total-products').textContent = products.length;
    
    const revenue = orders.reduce((total, order) => total + order.total, 0);
    document.getElementById('total-revenue').textContent = `$${revenue.toFixed(2)}`;
}

function loadProducts() {
    const products = JSON.parse(localStorage.getItem('products')) || [];
    const productsList = document.getElementById('products-list');

    productsList.innerHTML = products.map(product => `
        <tr>
            <td>${product.id}</td>
            <td><img src="assets/images/products/${product.id}.jpg" alt="${product.name}" width="50"></td>
            <td>${product.name}</td>
            <td>${product.category}</td>
            <td>$${product.price.toFixed(2)}</td>
            <td>${product.stock}</td>
            <td>
                <button class="action-btn edit" onclick="editProduct(${product.id})">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="action-btn delete" onclick="deleteProduct(${product.id})">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        </tr>
    `).join('');
}

// Order Management
let currentOrders = [];
let orderFilters = {
    status: '',
    date: '',
    search: ''
};

function loadOrders() {
    const orders = JSON.parse(localStorage.getItem('orders')) || [];
    currentOrders = orders;
    updateOrderStats(orders);
    applyOrderFilters();
}

function updateOrderStats(orders) {
    const stats = {
        pending: 0,
        processing: 0,
        shipped: 0,
        delivered: 0
    };

    orders.forEach(order => {
        if (stats.hasOwnProperty(order.status)) {
            stats[order.status]++;
        }
    });

    document.getElementById('pending-orders-count').textContent = stats.pending;
    document.getElementById('processing-orders-count').textContent = stats.processing;
    document.getElementById('shipped-orders-count').textContent = stats.shipped;
    document.getElementById('delivered-orders-count').textContent = stats.delivered;

    // Update overview stats
    document.getElementById('total-orders').textContent = orders.length;
    const revenue = orders.reduce((total, order) => total + order.total, 0);
    document.getElementById('total-revenue').textContent = `₱${revenue.toFixed(2)}`;
}

function applyOrderFilters() {
    let filteredOrders = [...currentOrders];

    // Apply status filter
    if (orderFilters.status) {
        filteredOrders = filteredOrders.filter(order => order.status === orderFilters.status);
    }

    // Apply date filter
    if (orderFilters.date) {
        const now = new Date();
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        filteredOrders = filteredOrders.filter(order => {
            const orderDate = new Date(order.date);
            switch (orderFilters.date) {
                case 'today':
                    return orderDate >= today;
                case 'week':
                    const weekAgo = new Date(today);
                    weekAgo.setDate(weekAgo.getDate() - 7);
                    return orderDate >= weekAgo;
                case 'month':
                    const monthAgo = new Date(today);
                    monthAgo.setMonth(monthAgo.getMonth() - 1);
                    return orderDate >= monthAgo;
                default:
                    return true;
            }
        });
    }

    // Apply search filter
    if (orderFilters.search) {
        const searchTerm = orderFilters.search.toLowerCase();
        filteredOrders = filteredOrders.filter(order => 
            order.id.toLowerCase().includes(searchTerm) ||
            order.shipping.firstName.toLowerCase().includes(searchTerm) ||
            order.shipping.lastName.toLowerCase().includes(searchTerm) ||
            order.shipping.email.toLowerCase().includes(searchTerm)
        );
    }

    displayOrders(filteredOrders);
}

function displayOrders(orders) {
    const ordersList = document.getElementById('orders-list');
    
    if (orders.length === 0) {
        ordersList.innerHTML = `
            <tr>
                <td colspan="7" class="empty-state">
                    <div>
                        <i class="fas fa-box-open"></i>
                        <p>No orders found</p>
                    </div>
                </td>
            </tr>
        `;
        return;
    }

    ordersList.innerHTML = orders.map(order => `
        <tr>
            <td>${order.id}</td>
            <td>
                <div class="customer-info">
                    <span class="customer-name">${order.shipping.firstName} ${order.shipping.lastName}</span>
                    <span class="customer-email">${order.shipping.email}</span>
                </div>
            </td>
            <td>
                <div class="order-date">
                    <span class="date">${new Date(order.date).toLocaleDateString()}</span>
                    <span class="time">${new Date(order.date).toLocaleTimeString()}</span>
                </div>
            </td>
            <td>${order.items.length} items</td>
            <td>₱${order.total.toFixed(2)}</td>
            <td>
                <span class="status-badge ${order.status}">
                    ${order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                </span>
            </td>
            <td>
                <div class="action-buttons">
                    <button class="view-btn" onclick="viewOrder('${order.id}')">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="print-btn" onclick="printOrder('${order.id}')">
                        <i class="fas fa-print"></i>
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
}

function viewOrder(orderId) {
    const order = currentOrders.find(o => o.id === orderId);
    if (!order) return;

    // Populate modal with order details
    document.querySelector('.order-id').textContent = `Order #${order.id}`;
    document.querySelector('.order-date').textContent = new Date(order.date).toLocaleString();
    document.querySelector('.order-status').innerHTML = `
        <span class="status-badge ${order.status}">
            ${order.status.charAt(0).toUpperCase() + order.status.slice(1)}
        </span>
    `;

    // Customer info
    document.getElementById('customer-name').textContent = `${order.shipping.firstName} ${order.shipping.lastName}`;
    document.getElementById('customer-email').textContent = order.shipping.email;
    document.getElementById('customer-phone').textContent = order.shipping.phone;

    // Shipping info
    document.getElementById('shipping-address').textContent = order.shipping.address;
    document.getElementById('shipping-city').textContent = order.shipping.city;
    document.getElementById('shipping-province').textContent = order.shipping.province;
    document.getElementById('shipping-postal').textContent = order.shipping.postalCode;

    // Payment info
    document.getElementById('payment-method').textContent = formatPaymentMethod(order.payment.method);
    document.getElementById('payment-status').textContent = 'Paid';

    // Order items
    const itemsList = document.getElementById('order-items-list');
    itemsList.innerHTML = order.items.map(item => `
        <tr>
            <td>
                <div class="product-info">
                    <img src="${item.image || `assets/images/${item.id}.jpg`}" 
                         alt="${item.name}"
                         onerror="this.src='assets/images/placeholder.jpg'">
                    <span>${item.name}</span>
                </div>
            </td>
            <td>${item.quantity}</td>
            <td>₱${item.price.toFixed(2)}</td>
            <td>₱${(item.price * item.quantity).toFixed(2)}</td>
        </tr>
    `).join('');

    // Order summary
    const subtotal = order.items.reduce((total, item) => total + (item.price * item.quantity), 0);
    const shipping = 50;
    const discount = subtotal >= 1000 ? subtotal * 0.1 : 0;

    document.getElementById('order-subtotal').textContent = `₱${subtotal.toFixed(2)}`;
    document.getElementById('order-shipping').textContent = `₱${shipping.toFixed(2)}`;
    document.getElementById('order-discount').textContent = `₱${discount.toFixed(2)}`;
    document.getElementById('order-total').textContent = `₱${order.total.toFixed(2)}`;
    document.getElementById('order-discount-row').style.display = discount > 0 ? 'flex' : 'none';

    // Set current status in dropdown
    document.getElementById('status-update').value = order.status;

    // Show modal
    document.getElementById('order-modal').classList.add('active');
}

function updateOrderStatus(orderId, newStatus) {
    const orders = JSON.parse(localStorage.getItem('orders')) || [];
    const orderIndex = orders.findIndex(o => o.id === orderId);
    
    if (orderIndex !== -1) {
        orders[orderIndex].status = newStatus;
        localStorage.setItem('orders', JSON.stringify(orders));
        
        // Update current orders and refresh display
        currentOrders = orders;
        updateOrderStats(orders);
        applyOrderFilters();
        
        showNotification('Order status updated successfully');
    }
}

function printOrder(orderId) {
    const order = currentOrders.find(o => o.id === orderId);
    if (!order) return;

    // Create print window
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
        <html>
            <head>
                <title>Order #${order.id}</title>
                <style>
                    body { font-family: Arial, sans-serif; padding: 20px; }
                    .header { text-align: center; margin-bottom: 30px; }
                    .order-details { margin-bottom: 30px; }
                    table { width: 100%; border-collapse: collapse; }
                    th, td { padding: 10px; text-align: left; border-bottom: 1px solid #ddd; }
                    .total { font-weight: bold; }
                </style>
            </head>
            <body>
                <div class="header">
                    <h1>BrewJoo</h1>
                    <h2>Order #${order.id}</h2>
                    <p>Date: ${new Date(order.date).toLocaleString()}</p>
                </div>
                <div class="order-details">
                    <h3>Customer Information</h3>
                    <p>
                        ${order.shipping.firstName} ${order.shipping.lastName}<br>
                        ${order.shipping.email}<br>
                        ${order.shipping.phone}<br>
                        ${order.shipping.address}<br>
                        ${order.shipping.city}, ${order.shipping.province} ${order.shipping.postalCode}
                    </p>
                </div>
                <table>
                    <thead>
                        <tr>
                            <th>Product</th>
                            <th>Quantity</th>
                            <th>Price</th>
                            <th>Total</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${order.items.map(item => `
                            <tr>
                                <td>${item.name}</td>
                                <td>${item.quantity}</td>
                                <td>₱${item.price.toFixed(2)}</td>
                                <td>₱${(item.price * item.quantity).toFixed(2)}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                    <tfoot>
                        <tr>
                            <td colspan="3" class="total">Subtotal</td>
                            <td>₱${order.items.reduce((total, item) => total + (item.price * item.quantity), 0).toFixed(2)}</td>
                        </tr>
                        <tr>
                            <td colspan="3" class="total">Shipping</td>
                            <td>₱50.00</td>
                        </tr>
                        ${order.total >= 1000 ? `
                            <tr>
                                <td colspan="3" class="total">Discount (10%)</td>
                                <td>-₱${(order.total * 0.1).toFixed(2)}</td>
                            </tr>
                        ` : ''}
                        <tr>
                            <td colspan="3" class="total">Total</td>
                            <td>₱${order.total.toFixed(2)}</td>
                        </tr>
                    </tfoot>
                </table>
            </body>
        </html>
    `);
    printWindow.document.close();
    printWindow.print();
}

function exportOrders() {
    const orders = currentOrders.map(order => ({
        'Order ID': order.id,
        'Date': new Date(order.date).toLocaleString(),
        'Customer': `${order.shipping.firstName} ${order.shipping.lastName}`,
        'Email': order.shipping.email,
        'Status': order.status,
        'Items': order.items.length,
        'Total': order.total
    }));

    const csv = convertToCSV(orders);
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `orders_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
}

function convertToCSV(arr) {
    const array = [Object.keys(arr[0])].concat(arr);
    return array.map(row => {
        return Object.values(row).map(value => {
            return typeof value === 'string' ? `"${value.replace(/"/g, '""')}"` : value;
        }).join(',');
    }).join('\n');
}

function formatPaymentMethod(method) {
    const methods = {
        'credit-card': 'Credit Card',
        'gcash': 'GCash',
        'paypal': 'PayPal'
    };
    return methods[method] || method;
}

function loadUsers() {
    const users = JSON.parse(localStorage.getItem('users')) || [];
    const usersList = document.getElementById('users-list');

    usersList.innerHTML = users.map(user => `
        <tr>
            <td>${user.id}</td>
            <td>${user.name}</td>
            <td>${user.email}</td>
            <td>
                <span class="role-badge ${user.role}">
                    ${user.role}
                </span>
            </td>
            <td>${new Date(user.joinDate).toLocaleDateString()}</td>
            <td>
                <button class="action-btn edit" onclick="editUser(${user.id})">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="action-btn delete" onclick="deleteUser(${user.id})">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        </tr>
    `).join('');
}

function loadCategories() {
    const categories = JSON.parse(localStorage.getItem('categories')) || [];
    const products = JSON.parse(localStorage.getItem('products')) || [];
    const categoriesList = document.getElementById('categories-list');

    categoriesList.innerHTML = categories.map(category => {
        const productCount = products.filter(p => p.category === category.name).length;
        return `
            <tr>
                <td>${category.id}</td>
                <td>${category.name}</td>
                <td>${productCount}</td>
                <td>
                    <button class="action-btn edit" onclick="editCategory(${category.id})">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="action-btn delete" onclick="deleteCategory(${category.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `;
    }).join('');
}

function loadSettings() {
    const settings = JSON.parse(localStorage.getItem('storeSettings')) || {
        name: 'BrewHub',
        email: '',
        phone: '',
        address: ''
    };

    document.getElementById('store-name').value = settings.name;
    document.getElementById('store-email').value = settings.email;
    document.getElementById('store-phone').value = settings.phone;
    document.getElementById('store-address').value = settings.address;
}

function setupEventListeners() {
    // Add logout button event listener
    document.getElementById('logout-btn').addEventListener('click', logout);

    // Add Product Button
    document.getElementById('add-product-btn').addEventListener('click', () => {
        resetProductForm();
        document.getElementById('product-modal').classList.add('active');
    });

    // Add Category Button
    document.getElementById('add-category-btn').addEventListener('click', () => {
        // Show add category modal/form
        showNotification('Add category functionality will be implemented');
    });

    // Store Settings Form
    document.getElementById('store-settings-form').addEventListener('submit', function(e) {
        e.preventDefault();
        
        const settings = {
            name: document.getElementById('store-name').value,
            email: document.getElementById('store-email').value,
            phone: document.getElementById('store-phone').value,
            address: document.getElementById('store-address').value
        };

        localStorage.setItem('storeSettings', JSON.stringify(settings));
        showNotification('Store settings updated successfully');
    });

    // Order filters
    document.getElementById('order-status-filter').addEventListener('change', function(e) {
        orderFilters.status = e.target.value;
        applyOrderFilters();
    });

    document.getElementById('order-date-filter').addEventListener('change', function(e) {
        orderFilters.date = e.target.value;
        applyOrderFilters();
    });

    document.getElementById('order-search').addEventListener('input', function(e) {
        orderFilters.search = e.target.value;
        applyOrderFilters();
    });

    // Export orders
    document.getElementById('export-orders').addEventListener('click', exportOrders);

    // Modal close buttons
    document.querySelectorAll('.modal-close, .cancel-btn').forEach(button => {
        button.addEventListener('click', function() {
            const modalId = this.dataset.modal;
            if (modalId) {
                document.getElementById(modalId).classList.remove('active');
                if (modalId === 'product-modal') {
                    resetProductForm();
                }
            }
        });
    });

    setupProductForm();

    // Update order status
    document.querySelector('.update-status-btn').addEventListener('click', function() {
        const orderId = document.querySelector('.order-id').textContent.replace('Order #', '');
        const newStatus = document.getElementById('status-update').value;
        updateOrderStatus(orderId, newStatus);
        document.getElementById('order-modal').classList.remove('active');
    });

    // Load initial data
    loadOrders();

    // Avatar Upload Handling
    document.getElementById('avatar-upload').addEventListener('change', function(e) {
        const file = e.target.files[0];
        if (file) {
            if (file.type.startsWith('image/')) {
                const reader = new FileReader();
                reader.onload = function(e) {
                    const avatar = document.getElementById('admin-avatar');
                    avatar.src = e.target.result;
                    avatar.classList.add('new'); // Add animation class
                    
                    // Store avatar in localStorage
                    localStorage.setItem('adminAvatar', e.target.result);
                    
                    // Remove animation class after 3 seconds
                    setTimeout(() => {
                        avatar.classList.remove('new');
                    }, 3000);
                    
                    // Show success notification
                    showNotification('Avatar updated successfully!', 'success');
                };
                reader.readAsDataURL(file);
            } else {
                showNotification('Please upload an image file', 'error');
            }
        }
    });

    // Load saved avatar on page load
    document.addEventListener('DOMContentLoaded', function() {
        const savedAvatar = localStorage.getItem('adminAvatar');
        if (savedAvatar) {
            document.getElementById('admin-avatar').src = savedAvatar;
        }
        
        // Initialize other admin dashboard functionality
        initializeDashboard();
    });
}

// Helper Functions
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <i class="fas ${type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'}"></i>
        <span>${message}</span>
    `;
    
    document.body.appendChild(notification);
    
    // Animate in
    setTimeout(() => {
        notification.classList.add('show');
    }, 10);
    
    // Remove after 3 seconds
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => {
            notification.remove();
        }, 300);
    }, 3000);
}

// CRUD Operations
function editProduct(productId) {
    const products = JSON.parse(localStorage.getItem('products')) || [];
    const product = products.find(p => p.id === productId);
    
    if (product) {
        document.getElementById('product-form-title').textContent = 'Edit Product';
        document.getElementById('product-name').value = product.name;
        document.getElementById('product-category').value = product.category;
        document.getElementById('product-price').value = product.price;
        document.getElementById('product-stock').value = product.stock;
        document.getElementById('product-description').value = product.description || '';
        
        if (product.image) {
            const preview = document.getElementById('image-preview');
            preview.innerHTML = `<img src="${product.image}" alt="${product.name}">`;
        }
        
        const form = document.getElementById('product-form');
        form.dataset.productId = productId;
        document.getElementById('product-modal').classList.add('active');
    }
}

function setupProductForm() {
    const form = document.getElementById('product-form');
    const imageInput = document.getElementById('product-image');
    const preview = document.getElementById('image-preview');

    // Handle image preview
    imageInput.addEventListener('change', function(e) {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = function(e) {
                preview.innerHTML = `<img src="${e.target.result}" alt="Preview">`;
            };
            reader.readAsDataURL(file);
        }
    });

    // Handle form submission
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const productData = {
            name: document.getElementById('product-name').value,
            category: document.getElementById('product-category').value,
            price: parseFloat(document.getElementById('product-price').value),
            stock: parseInt(document.getElementById('product-stock').value),
            description: document.getElementById('product-description').value,
        };

        // Handle image
        const imageFile = imageInput.files[0];
        if (imageFile) {
            const reader = new FileReader();
            reader.onload = function(e) {
                productData.image = e.target.result;
                saveProduct(productData, form.dataset.productId);
            };
            reader.readAsDataURL(imageFile);
        } else {
            saveProduct(productData, form.dataset.productId);
        }
    });
}

function saveProduct(productData, productId) {
    let products = JSON.parse(localStorage.getItem('products')) || [];
    
    if (productId) {
        // Update existing product
        const index = products.findIndex(p => p.id === parseInt(productId));
        if (index !== -1) {
            products[index] = { ...products[index], ...productData };
            showNotification('Product updated successfully');
        }
    } else {
        // Add new product
        const newProduct = {
            id: Date.now(),
            ...productData,
            createdAt: new Date().toISOString()
        };
        products.push(newProduct);
        showNotification('Product added successfully');
    }
    
    localStorage.setItem('products', JSON.stringify(products));
    loadProducts();
    document.getElementById('product-modal').classList.remove('active');
    resetProductForm();
}

function resetProductForm() {
    const form = document.getElementById('product-form');
    form.reset();
    delete form.dataset.productId;
    document.getElementById('image-preview').innerHTML = '';
    document.getElementById('product-form-title').textContent = 'Add New Product';
}

function deleteProduct(productId) {
    if (confirm('Are you sure you want to delete this product?')) {
        let products = JSON.parse(localStorage.getItem('products')) || [];
        products = products.filter(p => p.id !== productId);
        localStorage.setItem('products', JSON.stringify(products));
        loadProducts();
        loadOverviewStats();
        showNotification('Product deleted successfully');
    }
}

function editUser(userId) {
    // Implement edit user functionality
    showNotification('Edit user functionality will be implemented');
}

function deleteUser(userId) {
    if (confirm('Are you sure you want to delete this user?')) {
        let users = JSON.parse(localStorage.getItem('users')) || [];
        users = users.filter(u => u.id !== userId);
        localStorage.setItem('users', JSON.stringify(users));
        loadUsers();
        loadOverviewStats();
        showNotification('User deleted successfully');
    }
}

function editCategory(categoryId) {
    // Implement edit category functionality
    showNotification('Edit category functionality will be implemented');
}

function deleteCategory(categoryId) {
    if (confirm('Are you sure you want to delete this category?')) {
        let categories = JSON.parse(localStorage.getItem('categories')) || [];
        categories = categories.filter(c => c.id !== categoryId);
        localStorage.setItem('categories', JSON.stringify(categories));
        loadCategories();
        showNotification('Category deleted successfully');
    }
} 