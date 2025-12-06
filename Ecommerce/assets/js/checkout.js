document.addEventListener('DOMContentLoaded', function() {
    loadCheckoutData();
    setupEventListeners();
    updateOrderSummary();
});

let checkoutData = {
    shipping: {},
    payment: {},
    cart: JSON.parse(localStorage.getItem('cart')) || []
};

function loadCheckoutData() {
    // Check if user is logged in
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    if (!currentUser) {
        window.location.href = 'login.html?redirect=checkout';
        return;
    }

    // Pre-fill shipping form with user data
    document.getElementById('first-name').value = currentUser.name?.split(' ')[0] || '';
    document.getElementById('last-name').value = currentUser.name?.split(' ').slice(1).join(' ') || '';
    document.getElementById('email').value = currentUser.email || '';
    document.getElementById('phone').value = currentUser.phone || '';
    document.getElementById('address').value = currentUser.address || '';

    // Load cart items into summary
    loadOrderSummary();
}

function setupEventListeners() {
    // Shipping form submission
    document.getElementById('shipping-form').addEventListener('submit', function(e) {
        e.preventDefault();
        if (validateShippingForm()) {
            saveShippingData();
            showSection('payment');
        }
    });

    // Payment form submission
    document.getElementById('payment-form').addEventListener('submit', function(e) {
        e.preventDefault();
        if (validatePaymentForm()) {
            savePaymentData();
            showSection('review');
            updateReviewSection();
        }
    });

    // Payment method selection
    document.querySelectorAll('input[name="payment-method"]').forEach(input => {
        input.addEventListener('change', function() {
            togglePaymentForm(this.value);
        });
    });

    // Promo code application
    document.getElementById('apply-promo').addEventListener('click', function() {
        applyPromoCode();
    });

    // Place order button
    document.querySelector('.place-order-btn').addEventListener('click', function() {
        placeOrder();
    });
}

function validateShippingForm() {
    const requiredFields = [
        'first-name',
        'last-name',
        'email',
        'phone',
        'address',
        'city',
        'province',
        'postal-code'
    ];

    let isValid = true;
    requiredFields.forEach(field => {
        const input = document.getElementById(field);
        if (!input.value.trim()) {
            showFieldError(input, 'This field is required');
            isValid = false;
        } else {
            clearFieldError(input);
        }
    });

    // Validate email format
    const email = document.getElementById('email');
    if (email.value && !isValidEmail(email.value)) {
        showFieldError(email, 'Please enter a valid email address');
        isValid = false;
    }

    // Validate phone format
    const phone = document.getElementById('phone');
    if (phone.value && !isValidPhone(phone.value)) {
        showFieldError(phone, 'Please enter a valid phone number');
        isValid = false;
    }

    return isValid;
}

function validatePaymentForm() {
    const paymentMethod = document.querySelector('input[name="payment-method"]:checked').value;
    let isValid = true;

    if (paymentMethod === 'credit-card') {
        const cardFields = {
            'card-number': /^\d{16}$/,
            'expiry': /^(0[1-9]|1[0-2])\/([0-9]{2})$/,
            'cvv': /^\d{3,4}$/,
            'card-name': /^[a-zA-Z\s]{2,}$/
        };

        for (const [field, pattern] of Object.entries(cardFields)) {
            const input = document.getElementById(field);
            if (!pattern.test(input.value.trim())) {
                showFieldError(input, `Please enter a valid ${field.replace('-', ' ')}`);
                isValid = false;
            } else {
                clearFieldError(input);
            }
        }
    }

    return isValid;
}

function showSection(sectionId) {
    // Update steps
    document.querySelectorAll('.step').forEach(step => {
        step.classList.remove('active');
    });
    document.querySelector(`.step:nth-child(${getStepNumber(sectionId)})`).classList.add('active');

    // Show selected section
    document.querySelectorAll('.checkout-section').forEach(section => {
        section.classList.remove('active');
    });
    document.getElementById(`${sectionId}-section`).classList.add('active');
}

function getStepNumber(sectionId) {
    const steps = {
        'shipping': 1,
        'payment': 2,
        'review': 3
    };
    return steps[sectionId];
}

function saveShippingData() {
    checkoutData.shipping = {
        firstName: document.getElementById('first-name').value,
        lastName: document.getElementById('last-name').value,
        email: document.getElementById('email').value,
        phone: document.getElementById('phone').value,
        address: document.getElementById('address').value,
        city: document.getElementById('city').value,
        province: document.getElementById('province').value,
        postalCode: document.getElementById('postal-code').value,
        deliveryNotes: document.getElementById('delivery-notes').value
    };
}

function savePaymentData() {
    const paymentMethod = document.querySelector('input[name="payment-method"]:checked').value;
    checkoutData.payment = {
        method: paymentMethod,
        details: paymentMethod === 'credit-card' ? {
            cardNumber: document.getElementById('card-number').value,
            expiry: document.getElementById('expiry').value,
            cvv: document.getElementById('cvv').value,
            cardName: document.getElementById('card-name').value
        } : {}
    };
}

function togglePaymentForm(method) {
    const creditCardForm = document.getElementById('credit-card-form');
    creditCardForm.style.display = method === 'credit-card' ? 'block' : 'none';
}

function loadOrderSummary() {
    const summaryItems = document.getElementById('summary-items');
    const cart = checkoutData.cart;

    if (cart.length === 0) {
        window.location.href = 'cart.html';
        return;
    }

    summaryItems.innerHTML = cart.map(item => `
        <div class="summary-item">
            <img src="${item.image || `assets/images/${item.id}.jpg`}" 
                 alt="${item.name}"
                 onerror="this.src='assets/images/placeholder.jpg'">
            <div class="summary-item-details">
                <span class="summary-item-name">${item.name}</span>
                <span class="summary-item-variant">Quantity: ${item.quantity}</span>
            </div>
            <span class="summary-item-price">₱${(item.price * item.quantity).toFixed(2)}</span>
        </div>
    `).join('');

    updateOrderSummary();
}

function updateOrderSummary() {
    const cart = checkoutData.cart;
    const subtotal = cart.reduce((total, item) => total + (item.price * item.quantity), 0);
    const shipping = 50;
    let discount = 0;

    if (subtotal >= 1000) {
        discount = subtotal * 0.1;
        document.getElementById('discount-row').style.display = 'flex';
    } else {
        document.getElementById('discount-row').style.display = 'none';
    }

    const total = subtotal + shipping - discount;

    document.getElementById('subtotal').textContent = `₱${subtotal.toFixed(2)}`;
    document.getElementById('shipping').textContent = `₱${shipping.toFixed(2)}`;
    document.getElementById('discount').textContent = `-₱${discount.toFixed(2)}`;
    document.getElementById('total').textContent = `₱${total.toFixed(2)}`;
}

function updateReviewSection() {
    // Update shipping review
    document.getElementById('shipping-review').innerHTML = `
        <p>${checkoutData.shipping.firstName} ${checkoutData.shipping.lastName}</p>
        <p>${checkoutData.shipping.address}</p>
        <p>${checkoutData.shipping.city}, ${checkoutData.shipping.province} ${checkoutData.shipping.postalCode}</p>
        <p>Email: ${checkoutData.shipping.email}</p>
        <p>Phone: ${checkoutData.shipping.phone}</p>
    `;

    // Update payment review
    document.getElementById('payment-review').innerHTML = `
        <p>Payment Method: ${formatPaymentMethod(checkoutData.payment.method)}</p>
        ${checkoutData.payment.method === 'credit-card' ? `
            <p>Card Number: •••• •••• •••• ${checkoutData.payment.details.cardNumber.slice(-4)}</p>
            <p>Expiry: ${checkoutData.payment.details.expiry}</p>
        ` : ''}
    `;

    // Update order items
    document.getElementById('order-items').innerHTML = checkoutData.cart.map(item => `
        <div class="review-item">
            <img src="${item.image || `assets/images/${item.id}.jpg`}" 
                 alt="${item.name}"
                 onerror="this.src='assets/images/placeholder.jpg'">
            <div class="item-details">
                <h4>${item.name}</h4>
                <p>Quantity: ${item.quantity}</p>
                <p>Price: ₱${item.price.toFixed(2)}</p>
            </div>
        </div>
    `).join('');
}

function formatPaymentMethod(method) {
    const methods = {
        'credit-card': 'Credit Card',
        'gcash': 'GCash',
        'paypal': 'PayPal'
    };
    return methods[method] || method;
}

function applyPromoCode() {
    const promoInput = document.getElementById('promo-input');
    const promoCode = promoInput.value.trim().toUpperCase();

    // Simple promo code validation
    if (promoCode === 'WELCOME10') {
        showNotification('Promo code applied successfully!');
        // Apply discount logic here
        updateOrderSummary();
    } else {
        showNotification('Invalid promo code', 'error');
    }
}

async function placeOrder() {
    try {
        const orderBtn = document.querySelector('.place-order-btn');
        orderBtn.classList.add('loading');
        orderBtn.disabled = true;

        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 2000));

        const order = {
            id: generateOrderId(),
            userId: JSON.parse(localStorage.getItem('currentUser')).id,
            items: checkoutData.cart,
            shipping: checkoutData.shipping,
            payment: checkoutData.payment,
            status: 'pending',
            date: new Date().toISOString(),
            total: parseFloat(document.getElementById('total').textContent.replace('₱', ''))
        };

        // Save order to localStorage
        const orders = JSON.parse(localStorage.getItem('orders')) || [];
        orders.push(order);
        localStorage.setItem('orders', JSON.stringify(orders));

        // Clear cart
        localStorage.setItem('cart', '[]');

        // Show success message and redirect
        showNotification('Order placed successfully!');
        setTimeout(() => {
            window.location.href = `order-confirmation.html?id=${order.id}`;
        }, 1500);

    } catch (error) {
        showNotification('Error placing order. Please try again.', 'error');
        orderBtn.classList.remove('loading');
        orderBtn.disabled = false;
    }
}

function generateOrderId() {
    return 'ORD' + Date.now().toString().slice(-8) + Math.random().toString(36).slice(-4).toUpperCase();
}

function showFieldError(input, message) {
    const errorDiv = input.parentElement.querySelector('.field-error') || document.createElement('div');
    errorDiv.className = 'field-error';
    errorDiv.textContent = message;
    if (!input.parentElement.querySelector('.field-error')) {
        input.parentElement.appendChild(errorDiv);
    }
    input.classList.add('error');
}

function clearFieldError(input) {
    const errorDiv = input.parentElement.querySelector('.field-error');
    if (errorDiv) {
        errorDiv.remove();
    }
    input.classList.remove('error');
}

function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function isValidPhone(phone) {
    return /^[\d\s\-\+\(\)]{10,}$/.test(phone);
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
    
    const closeBtn = notification.querySelector('.notification-close');
    closeBtn.addEventListener('click', () => {
        notification.classList.replace('slideInRight', 'slideOutRight');
        setTimeout(() => notification.remove(), 300);
    });
    
    setTimeout(() => {
        notification.classList.replace('slideInRight', 'slideOutRight');
        setTimeout(() => notification.remove(), 300);
    }, 5000);
} 