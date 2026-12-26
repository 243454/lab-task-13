const API = '/api';

function currentUser() {
    const saved = localStorage.getItem('scentifyUser');
    return saved ? JSON.parse(saved) : null;
}

function money(value) {
    return '$' + Number(value || 0).toFixed(2);
}

function showMessage(elementId, message, type = 'danger') {
    const element = document.getElementById(elementId);
    if (element) element.innerHTML = `<div class="alert alert-${type} mb-0">${message}</div>`;
}

async function apiRequest(url, options = {}) {
    const response = await fetch(`${API}${url}`, {
        ...options,
        headers: { 'Content-Type': 'application/json', ...(options.headers || {}) }
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(result.message || 'Request failed');
    return result;
}

function requireLogin() {
    const user = currentUser();
    if (!user) {
        alert('Please login first to use your shopping cart.');
        window.location.href = 'login.html';
        return null;
    }
    return user;
}

async function updateCartCount() {
    const badge = document.getElementById('cart-count');
    if (!badge) return;
    const user = currentUser();
    if (!user) { badge.textContent = '0'; return; }
    try {
        const items = await apiRequest(`/cart/${user.id}`);
        badge.textContent = items.reduce((sum, item) => sum + item.quantity, 0);
    } catch (_) { badge.textContent = '0'; }
}

async function loadProducts() {
    const container = document.getElementById('products-list');
    if (!container) return;
    try {
        const products = await apiRequest('/products');
        if (!products.length) {
            container.innerHTML = '<div class="col-12"><p class="text-muted text-center">No perfumes are available right now.</p></div>';
            return;
        }
        container.innerHTML = products.map(product => `
            <div class="col-md-6 col-lg-3">
                <div class="card product-card h-100">
                    <div class="product-image">${escapeHtml(product.name.split(' ')[0])}</div>
                    <div class="card-body">
                        <h5>${escapeHtml(product.name)}</h5>
                        <p class="text-muted">${escapeHtml(product.description || 'A beautiful Scentify fragrance.')}</p>
                        <h5>${money(product.price)}</h5>
                        <p class="small text-muted">Stock: ${Number(product.stock || 0)}</p>
                        <button class="btn btn-dark w-100" onclick="addToCart(${product.id})" ${Number(product.stock) <= 0 ? 'disabled' : ''}>
                            <i class="bi bi-cart-plus"></i> Add to Cart
                        </button>
                    </div>
                </div>
            </div>`).join('');
    } catch (error) {
        container.innerHTML = `<div class="col-12"><div class="alert alert-danger">${escapeHtml(error.message)}</div></div>`;
    }
}

function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
}

async function addToCart(productId) {
    const user = requireLogin();
    if (!user) return;
    try {
        await apiRequest(`/cart/${user.id}/items`, {
            method: 'POST', body: JSON.stringify({ productId, quantity: 1 })
        });
        alert('Product added to cart.');
        updateCartCount();
    } catch (error) { alert(error.message); }
}

async function loadCart() {
    const container = document.getElementById('cart-items');
    if (!container) return;
    const user = currentUser();
    if (!user) {
        container.innerHTML = '<div class="alert alert-info">Please <a href="login.html">login</a> to view your cart.</div>';
        document.getElementById('checkout-link').classList.add('disabled');
        return;
    }
    try {
        const items = await apiRequest(`/cart/${user.id}`);
        if (!items.length) {
            container.innerHTML = '<div class="alert alert-info">Your cart is empty. <a href="index.html">Continue shopping</a>.</div>';
            document.getElementById('cart-summary-items').innerHTML = '';
            document.getElementById('cart-total').textContent = money(0);
            document.getElementById('checkout-link').classList.add('disabled');
            return;
        }
        document.getElementById('checkout-link').classList.remove('disabled');
        container.innerHTML = items.map(item => `
            <div class="card mb-3 shadow-sm"><div class="card-body"><div class="row align-items-center">
                <div class="col-md-3"><div class="cart-product-image">${escapeHtml((item.product?.name || 'Item').split(' ')[0])}</div></div>
                <div class="col-md-4"><h5>${escapeHtml(item.product?.name || 'Product unavailable')}</h5><p class="text-muted">${money(item.product?.price)}</p></div>
                <div class="col-md-3"><label class="form-label">Quantity</label>
                    <select class="form-select" onchange="changeQuantity(${item.productId}, this.value)">
                        ${[1,2,3,4,5,6,7,8,9,10].map(n => `<option value="${n}" ${n === item.quantity ? 'selected' : ''}>${n}</option>`).join('')}
                    </select></div>
                <div class="col-md-2"><button class="btn btn-outline-danger mt-3" onclick="removeCartItem(${item.productId})">Remove</button></div>
            </div></div></div>`).join('');
        const total = items.reduce((sum, item) => sum + Number(item.product?.price || 0) * item.quantity, 0);
        document.getElementById('cart-summary-items').innerHTML = items.map(item => `<div class="d-flex justify-content-between mt-2"><span>${escapeHtml(item.product?.name || 'Product')} × ${item.quantity}</span><span>${money(Number(item.product?.price || 0) * item.quantity)}</span></div>`).join('');
        document.getElementById('cart-total').textContent = money(total);
        updateCartCount();
    } catch (error) { showMessage('cart-message', escapeHtml(error.message)); }
}

async function changeQuantity(productId, quantity) {
    const user = requireLogin(); if (!user) return;
    try {
        await apiRequest(`/cart/${user.id}/items/${productId}`, { method: 'PUT', body: JSON.stringify({ quantity: Number(quantity) }) });
        loadCart();
    } catch (error) { showMessage('cart-message', escapeHtml(error.message)); }
}

async function removeCartItem(productId) {
    const user = requireLogin(); if (!user) return;
    try {
        await apiRequest(`/cart/${user.id}/items/${productId}`, { method: 'DELETE' });
        loadCart();
    } catch (error) { showMessage('cart-message', escapeHtml(error.message)); }
}

async function loadCheckoutSummary() {
    const summary = document.getElementById('checkout-summary-items');
    if (!summary) return;
    const user = currentUser();
    if (!user) { summary.innerHTML = '<p>Please login before checkout.</p>'; return; }
    try {
        const items = await apiRequest(`/cart/${user.id}`);
        if (!items.length) { summary.innerHTML = '<p class="text-muted">Your cart is empty.</p>'; return; }
        summary.innerHTML = items.map(item => `<div class="d-flex justify-content-between mb-3"><span>${escapeHtml(item.product?.name || 'Product')} × ${item.quantity}</span><span>${money(Number(item.product?.price || 0) * item.quantity)}</span></div>`).join('');
        const total = items.reduce((sum, item) => sum + Number(item.product?.price || 0) * item.quantity, 0);
        document.getElementById('checkout-total').textContent = money(total);
        const name = document.getElementById('checkout-name');
        const email = document.getElementById('checkout-email');
        if (name && !name.value) name.value = user.name;
        if (email && !email.value) email.value = user.email;
    } catch (error) { showMessage('checkout-message', escapeHtml(error.message)); }
}

async function setupForms() {
    const loginForm = document.getElementById('login-form');
    if (loginForm) loginForm.addEventListener('submit', async event => {
        event.preventDefault();
        try {
            const user = await apiRequest('/users/login', { method: 'POST', body: JSON.stringify({
                email: document.getElementById('login-email').value.trim(),
                password: document.getElementById('login-password').value
            }) });
            localStorage.setItem('scentifyUser', JSON.stringify(user));
            showMessage('form-message', 'Login successful! Redirecting...', 'success');
            setTimeout(() => window.location.href = 'index.html', 700);
        } catch (error) { showMessage('form-message', escapeHtml(error.message)); }
    });

    const signupForm = document.getElementById('signup-form');
    if (signupForm) signupForm.addEventListener('submit', async event => {
        event.preventDefault();
        const password = document.getElementById('signup-password').value;
        const confirm = document.getElementById('signup-confirm').value;
        if (password !== confirm) { showMessage('form-message', 'Passwords do not match.'); return; }
        try {
            await apiRequest('/users/signup', { method: 'POST', body: JSON.stringify({
                name: document.getElementById('signup-name').value.trim(),
                email: document.getElementById('signup-email').value.trim(), password
            }) });
            showMessage('form-message', 'Account created successfully. Please login.', 'success');
            signupForm.reset();
            setTimeout(() => window.location.href = 'login.html', 900);
        } catch (error) { showMessage('form-message', escapeHtml(error.message)); }
    });

    const checkoutForm = document.getElementById('checkout-form');
    if (checkoutForm) checkoutForm.addEventListener('submit', async event => {
        event.preventDefault();
        const user = requireLogin(); if (!user) return;
        try {
            const result = await apiRequest('/orders', { method: 'POST', body: JSON.stringify({
                userId: user.id,
                address: document.getElementById('checkout-address').value.trim(),
                phone: document.getElementById('checkout-phone').value.trim()
            }) });
            showMessage('checkout-message', `Order #${result.order.id} placed successfully! Total: ${money(result.order.total)}`, 'success');
            checkoutForm.reset();
            document.getElementById('checkout-summary-items').innerHTML = '<p>Your order has been placed.</p>';
            document.getElementById('checkout-total').textContent = money(0);
            updateCartCount();
        } catch (error) { showMessage('checkout-message', escapeHtml(error.message)); }
    });
}

document.addEventListener('DOMContentLoaded', () => {
    setupForms();
    loadProducts();
    loadCart();
    loadCheckoutSummary();
    updateCartCount();
});
