// Load header and footer
document.addEventListener('DOMContentLoaded', function() {
    initializeAdminUser();
    loadHeader();
    loadFooter();
    setupUserDropdown();
    checkAuthentication();
});

async function loadHeader() {
    const response = await fetch('includes/header.html');
    const headerHtml = await response.text();
    document.getElementById('header-placeholder').innerHTML = headerHtml;
    updateCartCount();
}

async function loadFooter() {
    const response = await fetch('includes/footer.html');
    const footerHtml = await response.text();
    document.getElementById('footer-placeholder').innerHTML = footerHtml;
}

function setupUserDropdown() {
    document.addEventListener('click', function(e) {
        const dropdown = document.getElementById('user-dropdown');
        const toggle = document.getElementById('user-dropdown-toggle');
        const overlay = document.getElementById('overlay');
        const closeBtn = document.getElementById('form-close');
        
        if (e.target === toggle || toggle?.contains(e.target)) {
            dropdown?.classList.toggle('active');
            overlay?.classList.toggle('active');
        } else if (!dropdown?.contains(e.target) || e.target === closeBtn) {
            dropdown?.classList.remove('active');
            overlay?.classList.remove('active');
        }
    });

    // Close button click handler
    document.getElementById('form-close')?.addEventListener('click', function() {
        const dropdown = document.getElementById('user-dropdown');
        const overlay = document.getElementById('overlay');
        dropdown?.classList.remove('active');
        overlay?.classList.remove('active');
    });

    // Tab switching
    document.querySelectorAll('.dropdown-tab').forEach(tab => {
        tab.addEventListener('click', function() {
            const formType = this.getAttribute('data-form');
            
            // Update active states
            document.querySelectorAll('.dropdown-tab').forEach(t => t.classList.remove('active'));
            document.querySelectorAll('.dropdown-form').forEach(f => f.classList.remove('active'));
            
            this.classList.add('active');
            document.getElementById(`${formType}-form`).classList.add('active');
        });
    });

    // Login form submission
    document.getElementById('login-form')?.addEventListener('submit', function(e) {
        e.preventDefault();
        const email = document.getElementById('login-email').value.trim();
        const password = document.getElementById('login-password').value;
        login(email, password);
    });

    // Register form submission
    document.getElementById('register-form')?.addEventListener('submit', function(e) {
        e.preventDefault();
        const name = document.getElementById('register-name').value.trim();
        const email = document.getElementById('register-email').value.trim();
        const password = document.getElementById('register-password').value;
        register(name, email, password);
    });

    // Clear form fields when switching tabs
    document.querySelectorAll('.dropdown-tab').forEach(tab => {
        tab.addEventListener('click', function() {
            document.getElementById('login-form').reset();
            document.getElementById('register-form').reset();
        });
    });
}

function login(email, password) {
    if (!email || !password) {
        showNotification('Please fill in all fields', 'error');
        return;
    }

    try {
        const users = JSON.parse(localStorage.getItem('users')) || [];
        console.log('Attempting login for:', email);
        
        const user = users.find(u => u.email === email && u.password === password);
        
        if (user) {
            console.log('User found:', user.role);
            const { password: _, ...userWithoutPassword } = user;
            localStorage.setItem('currentUser', JSON.stringify(userWithoutPassword));
            showNotification('Login successful');
            
            // Close the dropdown and overlay
            const dropdown = document.getElementById('user-dropdown');
            const overlay = document.getElementById('overlay');
            if (dropdown) dropdown.classList.remove('active');
            if (overlay) overlay.classList.remove('active');
            
            // Redirect based on role with delay to show notification
            setTimeout(() => {
                if (user.role === 'admin') {
                    console.log('Redirecting to admin dashboard...');
                    window.location.href = 'admin.html';
                } else {
                    console.log('Redirecting to user dashboard...');
                    window.location.href = 'user.html';
                }
            }, 1000);
        } else {
            console.log('Invalid credentials');
            showNotification('Invalid email or password', 'error');
        }
    } catch (error) {
        console.error('Login error:', error);
        showNotification('An error occurred during login', 'error');
    }
}

// Default avatar as base64 (light gray user silhouette)
const DEFAULT_AVATAR = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCI+PHBhdGggZmlsbD0iI2NjY2NjYyIgZD0iTTEyIDJDNi40OCAyIDIgNi40OCAyIDEyczQuNDggMTAgMTAgMTAgMTAtNC40OCAxMC0xMFMxNy41MiAyIDEyIDJ6bTAgM2MyLjY3IDAgNC44NCAyLjE3IDQuODQgNC44NFMxNC42NyAxNC42OCAxMiAxNC42OHMtNC44NC0yLjE3LTQuODQtNC44NFM5LjMzIDUgMTIgNXptMCAxM2MtMi4yMSAwLTQuMi45NS01LjU4IDIuNDhDNy45OCAxOS4yIDkuODggMjAgMTIgMjBzNC4wMi0uOCA1LjU4LTIuNTJDMTYuMiAxOC45NSAxNC4yMSAxOCAxMiAxOHoiLz48L3N2Zz4=';

function register(name, email, password) {
    if (!name || !email || !password) {
        showNotification('Please fill in all fields', 'error');
        return;
    }

    if (password.length < 6) {
        showNotification('Password must be at least 6 characters', 'error');
        return;
    }

    if (!email.includes('@')) {
        showNotification('Please enter a valid email address', 'error');
        return;
    }

    try {
        const users = JSON.parse(localStorage.getItem('users')) || [];
        console.log('Attempting registration for:', email);
        
        if (users.some(u => u.email === email)) {
            console.log('Email already exists');
            showNotification('Email already registered', 'error');
            return;
        }

        const newUser = {
            id: users.length + 1,
            name,
            email,
            password,
            role: 'user',
            avatar: DEFAULT_AVATAR,
            joinDate: new Date().toISOString()
        };

        users.push(newUser);
        localStorage.setItem('users', JSON.stringify(users));
        console.log('User registered successfully');

        // Auto login after registration
        const { password: _, ...userWithoutPassword } = newUser;
        localStorage.setItem('currentUser', JSON.stringify(userWithoutPassword));
        
        showNotification('Registration successful');

        // Close the dropdown and overlay
        const dropdown = document.getElementById('user-dropdown');
        const overlay = document.getElementById('overlay');
        if (dropdown) dropdown.classList.remove('active');
        if (overlay) overlay.classList.remove('active');
        
        // Redirect to user dashboard with delay to show notification
        setTimeout(() => {
            console.log('Redirecting to user dashboard...');
            window.location.href = 'user.html';
        }, 1000);
    } catch (error) {
        console.error('Registration error:', error);
        showNotification('An error occurred during registration', 'error');
    }
}

function logout() {
    try {
        localStorage.removeItem('currentUser');
        showNotification('Logged out successfully');
        
        // Redirect with delay to show notification
        setTimeout(() => {
            console.log('Redirecting to home page...');
            window.location.href = 'index.html';
        }, 1000);
    } catch (error) {
        console.error('Logout error:', error);
        showNotification('An error occurred during logout', 'error');
    }
}

function checkAuthentication() {
    try {
        const currentUser = JSON.parse(localStorage.getItem('currentUser'));
        const userDropdown = document.getElementById('user-dropdown-toggle');
        const currentPage = window.location.pathname.split('/').pop() || 'index.html';
        
        console.log('Checking authentication for:', currentPage);
        console.log('Current user:', currentUser);
        
        if (currentUser) {
            // Update user icon to show logged in state
            if (userDropdown) {
                userDropdown.innerHTML = `
                    <div class="user-avatar-small">
                        <img src="${currentUser.avatar || DEFAULT_AVATAR}" alt="${currentUser.name}" class="avatar-img">
                    </div>
                `;
                
                // Replace dropdown content with user menu
                document.getElementById('user-dropdown').innerHTML = `
                    <div class="user-menu">
                        <div class="user-info">
                            <div class="user-avatar-large">
                                <img src="${currentUser.avatar || DEFAULT_AVATAR}" alt="${currentUser.name}" class="avatar-img">
                            </div>
                            <h3>${currentUser.name}</h3>
                            <p>${currentUser.email}</p>
                        </div>
                        <div class="user-links">
                            <a href="${currentUser.role === 'admin' ? 'admin.html' : 'user.html'}">
                                <i class="fas fa-user-circle"></i> Dashboard
                            </a>
                            <a href="#" onclick="logout()">
                                <i class="fas fa-sign-out-alt"></i> Logout
                            </a>
                        </div>
                    </div>
                `;
            }

            // Handle page access based on user role
            if (currentPage === 'admin.html' && currentUser.role !== 'admin') {
                console.log('Unauthorized access to admin page');
                showNotification('Access denied. Redirecting to user dashboard...', 'error');
                setTimeout(() => window.location.href = 'user.html', 1000);
                return;
            }
        } else {
            // If not logged in and trying to access protected pages
            if (currentPage === 'admin.html' || currentPage === 'user.html') {
                console.log('Unauthorized access, redirecting to home');
                showNotification('Please log in to access this page', 'error');
                setTimeout(() => window.location.href = 'index.html', 1000);
                return;
            }
        }
    } catch (error) {
        console.error('Authentication check error:', error);
        showNotification('An error occurred while checking authentication', 'error');
    }
}

function updateCartCount() {
    const cartItems = JSON.parse(localStorage.getItem('cart')) || [];
    const cartCount = document.getElementById('cart-count');
    if (cartCount) {
        cartCount.textContent = cartItems.reduce((total, item) => total + item.quantity, 0);
    }
}

function showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease-out';
        setTimeout(() => {
            notification.remove();
        }, 300);
    }, 3000);
}

// Initialize admin user if not exists
function initializeAdminUser() {
    try {
        const users = JSON.parse(localStorage.getItem('users')) || [];
        const adminExists = users.some(user => user.role === 'admin');

        if (!adminExists) {
            console.log('Creating default admin user...');
            const adminUser = {
                id: users.length + 1,
                name: 'Admin',
                email: 'admin@brewhub.com',
                password: 'admin123',
                role: 'admin',
                avatar: DEFAULT_AVATAR,
                joinDate: new Date().toISOString()
            };

            users.push(adminUser);
            localStorage.setItem('users', JSON.stringify(users));
            console.log('Default admin user created');
        }
    } catch (error) {
        console.error('Error initializing admin user:', error);
    }
}

// Initialize sample data
function initializeSampleData() {
    // Initialize admin user
    initializeAdminUser();

    // Initialize sample categories if not exist
    const categories = JSON.parse(localStorage.getItem('categories')) || [];
    if (categories.length === 0) {
        const sampleCategories = [
            { id: 1, name: 'Light Roast' },
            { id: 2, name: 'Medium Roast' },
            { id: 3, name: 'Dark Roast' },
            { id: 4, name: 'Espresso' }
        ];
        localStorage.setItem('categories', JSON.stringify(sampleCategories));
    }

    // Initialize sample products if not exist
    const products = JSON.parse(localStorage.getItem('products')) || [];
    if (products.length === 0) {
        const sampleProducts = [
            { id: 1, name: 'Morning Light', category: 'Light Roast', price: 14.99, stock: 50 },
            { id: 2, name: 'Sunset Medium', category: 'Medium Roast', price: 15.99, stock: 45 },
            { id: 3, name: 'Midnight Dark', category: 'Dark Roast', price: 16.99, stock: 40 }
        ];
        localStorage.setItem('products', JSON.stringify(sampleProducts));
    }
} 