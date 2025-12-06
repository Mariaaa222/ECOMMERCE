// DOM Elements
const userDropdown = document.getElementById('user-dropdown');
const userDropdownToggle = document.getElementById('user-dropdown-toggle');
const formClose = document.getElementById('form-close');
const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');
const dropdownTabs = document.querySelectorAll('.dropdown-tab');
const formMessage = document.createElement('div');
formMessage.className = 'form-message';

// Form validation patterns
const patterns = {
    email: /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
    password: /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{8,}$/, // Minimum 8 characters, at least one letter and one number
    name: /^[a-zA-Z\s]{2,}$/ // At least 2 characters, letters and spaces only
};

// Toggle dropdown visibility
userDropdownToggle.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    userDropdown.classList.toggle('active');
});

// Close dropdown when clicking the close button
formClose.addEventListener('click', () => {
    userDropdown.classList.remove('active');
});

// Toggle between login and register forms
dropdownTabs.forEach(tab => {
    tab.addEventListener('click', () => {
        // Remove active class from all tabs and forms
        dropdownTabs.forEach(t => t.classList.remove('active'));
        document.querySelectorAll('.dropdown-form').forEach(form => form.classList.remove('active'));
        
        // Add active class to clicked tab and corresponding form
        tab.classList.add('active');
        const formType = tab.getAttribute('data-form');
        document.getElementById(`${formType}-form`).classList.add('active');
    });
});

// Show validation message
function showMessage(form, message, isError = true) {
    formMessage.textContent = message;
    formMessage.className = `form-message ${isError ? 'error' : 'success'}`;
    form.insertBefore(formMessage, form.firstChild);
    
    // Remove message after 3 seconds
    setTimeout(() => {
        formMessage.remove();
    }, 3000);
}

// Validate form input
function validateInput(input, pattern) {
    const value = input.value.trim();
    if (!value) {
        input.classList.add('error');
        return false;
    }
    if (pattern && !pattern.test(value)) {
        input.classList.add('error');
        return false;
    }
    input.classList.remove('error');
    return true;
}

// Handle input validation on blur
document.querySelectorAll('.form-group input').forEach(input => {
    input.addEventListener('blur', () => {
        const type = input.id.split('-')[1]; // Get input type from id (email, password, name)
        validateInput(input, patterns[type]);
    });

    // Remove error class on input focus
    input.addEventListener('focus', () => {
        input.classList.remove('error');
    });
});

// Handle login form submission
loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const email = loginForm.querySelector('#login-email');
    const password = loginForm.querySelector('#login-password');
    
    // Validate inputs
    const isEmailValid = validateInput(email, patterns.email);
    const isPasswordValid = validateInput(password, patterns.password);
    
    if (!isEmailValid || !isPasswordValid) {
        showMessage(loginForm, 'Please check your inputs and try again.');
        return;
    }
    
    try {
        // Here you would typically make an API call to your backend
        // For demonstration, we'll simulate a successful login
        showMessage(loginForm, 'Login successful! Redirecting...', false);
        
        // Simulate successful login
        setTimeout(() => {
            // Update UI to show logged in state
            userDropdownToggle.innerHTML = `<i class="fas fa-user"></i> ${email.value.split('@')[0]}`;
            userDropdown.classList.remove('active');
            
            // You might want to store the user session in localStorage
            localStorage.setItem('user', JSON.stringify({
                email: email.value,
                name: email.value.split('@')[0]
            }));
            
            // Reset form
            loginForm.reset();
        }, 1500);
        
    } catch (error) {
        showMessage(loginForm, 'Login failed. Please try again.');
    }
});

// Handle register form submission
registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const name = registerForm.querySelector('#register-name');
    const email = registerForm.querySelector('#register-email');
    const password = registerForm.querySelector('#register-password');
    
    // Validate inputs
    const isNameValid = validateInput(name, patterns.name);
    const isEmailValid = validateInput(email, patterns.email);
    const isPasswordValid = validateInput(password, patterns.password);
    
    if (!isNameValid || !isEmailValid || !isPasswordValid) {
        showMessage(registerForm, 'Please check your inputs and try again.');
        return;
    }
    
    try {
        // Here you would typically make an API call to your backend
        // For demonstration, we'll simulate a successful registration
        showMessage(registerForm, 'Registration successful! Please log in.', false);
        
        // Switch to login form after successful registration
        setTimeout(() => {
            dropdownTabs[0].click(); // Switch to login tab
            registerForm.reset();
        }, 1500);
        
    } catch (error) {
        showMessage(registerForm, 'Registration failed. Please try again.');
    }
});

// Handle forgot password
document.querySelector('.forgot-password').addEventListener('click', (e) => {
    e.preventDefault();
    const email = loginForm.querySelector('#login-email').value.trim();
    
    if (!email || !patterns.email.test(email)) {
        showMessage(loginForm, 'Please enter a valid email address.');
        return;
    }
    
    showMessage(loginForm, 'Password reset instructions sent to your email.', false);
});

// Handle social login buttons
document.querySelectorAll('.social-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
        e.preventDefault();
        const provider = btn.textContent.trim();
        showMessage(btn.closest('form'), `${provider} login coming soon!`);
    });
});

// Check for existing session on page load
document.addEventListener('DOMContentLoaded', () => {
    const user = JSON.parse(localStorage.getItem('user'));
    if (user) {
        userDropdownToggle.innerHTML = `<i class="fas fa-user"></i> ${user.name}`;
    }
}); 