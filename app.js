// ============================================================
//  app.js  –  Laravel API Front-End (ACTIVITY23)
// ============================================================
const API_BASE = '/ACTIVITY23/public/api';
const APP_URL  = '/ACTIVITY23/public';

/* ── Toast notifications ─────────────────────────────────── */
function showToast(message, type = 'info') {
    let container = document.getElementById('toast-container');
    if (!container) {
        container = document.createElement('div');
        container.id = 'toast-container';
        container.className = 'toast-container';
        document.body.appendChild(container);
    }
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    container.appendChild(toast);
    requestAnimationFrame(() => toast.classList.add('show'));
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 350);
    }, 3500);
}

/* ── Local storage helpers ───────────────────────────────── */
const Auth = {
    getToken: () => localStorage.getItem('sw_token'),
    getUser:  () => { try { return JSON.parse(localStorage.getItem('sw_user')); } catch { return null; } },
    setAuth:  (token, user) => { localStorage.setItem('sw_token', token); localStorage.setItem('sw_user', JSON.stringify(user)); },
    clear:    () => { localStorage.removeItem('sw_token'); localStorage.removeItem('sw_user'); },
    isLoggedIn: () => !!localStorage.getItem('sw_token'),
};

/* ── Fetch wrapper ───────────────────────────────────────── */
async function api(endpoint, options = {}) {
    const headers = { 'Content-Type': 'application/json', ...options.headers };
    const token = Auth.getToken();
    if (token) headers['Authorization'] = 'Bearer ' + token;

    if (options.body instanceof FormData) {
        delete headers['Content-Type']; // let browser set multipart
    }

    const resp = await fetch(API_BASE + endpoint, { ...options, headers });
    const data = await resp.json().catch(() => ({}));

    if (resp.status === 401) {
        Auth.clear();
        window.location.href = APP_URL + '/login.html';
        return;
    }
    return { ok: resp.ok, status: resp.status, data };
}

/* ── Navbar auth state ───────────────────────────────────── */
function updateNavbar() {
    const loggedIn = Auth.isLoggedIn();
    const user = Auth.getUser();

    document.querySelectorAll('[data-show-auth]').forEach(el => {
        el.style.display = loggedIn ? '' : 'none';
    });
    document.querySelectorAll('[data-hide-auth]').forEach(el => {
        el.style.display = loggedIn ? 'none' : '';
    });
    const nameEl = document.getElementById('nav-user-name');
    if (nameEl && user) nameEl.textContent = user.first_name;

    const avatarEl = document.getElementById('nav-avatar');
    if (avatarEl && user) {
        avatarEl.src = user.profile_picture || 'https://ui-avatars.com/api/?name=' + encodeURIComponent((user.first_name || 'U') + '+' + (user.last_name || '')) + '&background=8B0000&color=fff';
    }
}

/* ── Logout ──────────────────────────────────────────────── */
async function logout() {
    await api('/logout', { method: 'POST' });
    Auth.clear();
    showToast('Logged out successfully.', 'info');
    setTimeout(() => window.location.href = APP_URL + '/index.html', 800);
}

/* ── Format currency ─────────────────────────────────────── */
function formatPrice(price) {
    return '₱' + parseFloat(price || 0).toLocaleString('en-PH', { minimumFractionDigits: 2 });
}

/* ── Redirect if not authenticated ──────────────────────── */
function requireAuth() {
    if (!Auth.isLoggedIn()) {
        window.location.href = APP_URL + '/login.html';
    }
}

/* ── Redirect if already authenticated ──────────────────── */
function redirectIfAuth() {
    if (Auth.isLoggedIn()) {
        window.location.href = APP_URL + '/dashboard.html';
    }
}

/* run on every page load */
document.addEventListener('DOMContentLoaded', () => {
    updateNavbar();

    // universal logout button
    document.getElementById('logout-btn')?.addEventListener('click', e => {
        e.preventDefault();
        logout();
    });
});
