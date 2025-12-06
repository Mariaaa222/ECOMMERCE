// User Management Module
const UserManagement = {
    users: [],
    currentUser: null,

    // Initialize user management
    init() {
        this.loadUsers();
        this.setupEventListeners();
    },

    // Load users from localStorage or API
    loadUsers() {
        // For demo purposes, we'll use localStorage
        const storedUsers = localStorage.getItem('users');
        if (storedUsers) {
            this.users = JSON.parse(storedUsers);
        } else {
            // Default admin user
            this.users = [{
                id: 1,
                name: 'Admin User',
                email: 'admin@brewhub.com',
                role: 'admin',
                joined: new Date().toISOString(),
                password: 'hashed_password_here' // In real app, this would be properly hashed
            }];
            this.saveUsers();
        }
        this.renderUsers();
    },

    // Save users to localStorage
    saveUsers() {
        localStorage.setItem('users', JSON.stringify(this.users));
    },

    // Setup event listeners
    setupEventListeners() {
        // Add user button
        const addUserBtn = document.querySelector('#users-section .action-btn');
        if (addUserBtn) {
            addUserBtn.addEventListener('click', () => this.showUserModal());
        }

        // User form submission
        const userForm = document.getElementById('user-form');
        if (userForm) {
            userForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleUserFormSubmit(e.target);
            });
        }
    },

    // Render users in the table
    renderUsers() {
        const usersList = document.getElementById('users-list');
        if (!usersList) return;

        usersList.innerHTML = this.users.map(user => `
            <tr>
                <td>${user.name}</td>
                <td>${user.email}</td>
                <td><span class="role-badge ${user.role}">${user.role}</span></td>
                <td>${new Date(user.joined).toLocaleDateString()}</td>
                <td>
                    <button class="action-btn edit-user" data-user-id="${user.id}">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="action-btn delete-user" data-user-id="${user.id}">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `).join('');

        // Add event listeners to action buttons
        usersList.querySelectorAll('.edit-user').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const userId = e.currentTarget.dataset.userId;
                this.showUserModal(userId);
            });
        });

        usersList.querySelectorAll('.delete-user').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const userId = e.currentTarget.dataset.userId;
                this.deleteUser(userId);
            });
        });
    },

    // Show user modal for adding/editing
    showUserModal(userId = null) {
        const modal = document.getElementById('user-modal');
        if (!modal) {
            this.createUserModal();
        }

        const user = userId ? this.users.find(u => u.id === parseInt(userId)) : null;
        const form = document.getElementById('user-form');
        const title = document.getElementById('user-form-title');

        if (user) {
            title.textContent = 'Edit User';
            form.elements['user-name'].value = user.name;
            form.elements['user-email'].value = user.email;
            form.elements['user-role'].value = user.role;
            form.dataset.userId = user.id;
        } else {
            title.textContent = 'Add New User';
            form.reset();
            delete form.dataset.userId;
        }

        modal.style.display = 'block';
    },

    // Create user modal if it doesn't exist
    createUserModal() {
        const modalHTML = `
            <div id="user-modal" class="modal">
                <div class="modal-content">
                    <div class="modal-header">
                        <h2 id="user-form-title">Add New User</h2>
                        <button class="modal-close" data-modal="user-modal">&times;</button>
                    </div>
                    <div class="modal-body">
                        <form id="user-form" class="form-container">
                            <div class="form-group">
                                <label for="user-name">Name</label>
                                <input type="text" id="user-name" name="user-name" class="form-control" required>
                            </div>
                            <div class="form-group">
                                <label for="user-email">Email</label>
                                <input type="email" id="user-email" name="user-email" class="form-control" required>
                            </div>
                            <div class="form-group">
                                <label for="user-password">Password</label>
                                <input type="password" id="user-password" name="user-password" class="form-control">
                                <small class="form-text">Leave blank to keep existing password when editing</small>
                            </div>
                            <div class="form-group">
                                <label for="user-role">Role</label>
                                <select id="user-role" name="user-role" class="form-control" required>
                                    <option value="admin">Admin</option>
                                    <option value="manager">Manager</option>
                                    <option value="staff">Staff</option>
                                </select>
                            </div>
                        </form>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="action-btn secondary" data-modal="user-modal">Cancel</button>
                        <button type="submit" form="user-form" class="action-btn primary">Save User</button>
                    </div>
                </div>
            </div>
        `;

        document.body.insertAdjacentHTML('beforeend', modalHTML);

        // Add event listeners for modal
        const modal = document.getElementById('user-modal');
        const closeBtn = modal.querySelector('.modal-close');
        const cancelBtn = modal.querySelector('.action-btn.secondary');

        closeBtn.addEventListener('click', () => this.closeUserModal());
        cancelBtn.addEventListener('click', () => this.closeUserModal());
        window.addEventListener('click', (e) => {
            if (e.target === modal) {
                this.closeUserModal();
            }
        });
    },

    // Close user modal
    closeUserModal() {
        const modal = document.getElementById('user-modal');
        if (modal) {
            modal.style.display = 'none';
        }
    },

    // Handle user form submission
    handleUserFormSubmit(form) {
        const formData = new FormData(form);
        const userId = form.dataset.userId;
        const userData = {
            name: formData.get('user-name'),
            email: formData.get('user-email'),
            role: formData.get('user-role'),
            joined: new Date().toISOString()
        };

        if (userId) {
            // Update existing user
            const userIndex = this.users.findIndex(u => u.id === parseInt(userId));
            if (userIndex !== -1) {
                const password = formData.get('user-password');
                if (password) {
                    userData.password = password; // In real app, this would be properly hashed
                } else {
                    userData.password = this.users[userIndex].password;
                }
                this.users[userIndex] = { ...this.users[userIndex], ...userData };
            }
        } else {
            // Add new user
            userData.id = this.users.length + 1;
            userData.password = formData.get('user-password'); // In real app, this would be properly hashed
            this.users.push(userData);
        }

        this.saveUsers();
        this.renderUsers();
        this.closeUserModal();
    },

    // Delete user
    deleteUser(userId) {
        if (confirm('Are you sure you want to delete this user?')) {
            this.users = this.users.filter(user => user.id !== parseInt(userId));
            this.saveUsers();
            this.renderUsers();
        }
    }
};

// Initialize user management when the DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    UserManagement.init();
}); 