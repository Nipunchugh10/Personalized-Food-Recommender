// ══════════════════════════════════════════════
// auth.js — Login, signup, logout, session check
// ══════════════════════════════════════════════

Object.assign(App, {
    async checkAuth() {
        try {
            const res = await fetch('/api/auth/me');
            const data = await res.json();
            if (data.authenticated) {
                this.currentUser = data.user;
                this.onLoginSuccess();
            } else {
                this.showAuthModal();
            }
        } catch {
            this.showAuthModal();
        }
    },

    showAuthModal() {
        document.getElementById('auth-modal').classList.add('active');
        document.getElementById('app-shell').classList.add('blurred');
        this.switchAuthMode('login');
    },

    hideAuthModal() {
        document.getElementById('auth-modal').classList.remove('active');
        document.getElementById('app-shell').classList.remove('blurred');
    },

    switchAuthMode(mode) {
        const loginForm = document.getElementById('login-form');
        const signupForm = document.getElementById('signup-form');
        const loginTab = document.getElementById('auth-tab-login');
        const signupTab = document.getElementById('auth-tab-signup');

        if (mode === 'login') {
            loginForm.style.display = 'block';
            signupForm.style.display = 'none';
            loginTab.classList.add('active');
            signupTab.classList.remove('active');
        } else {
            loginForm.style.display = 'none';
            signupForm.style.display = 'block';
            loginTab.classList.remove('active');
            signupTab.classList.add('active');
        }
        document.getElementById('auth-error').textContent = '';
    },

    async handleLogin(e) {
        e.preventDefault();
        const form = e.target;
        const btn = form.querySelector('button[type="submit"]');
        const errorEl = document.getElementById('auth-error');
        errorEl.textContent = '';
        btn.innerHTML = '<span class="spinner"></span> Logging in...';
        btn.disabled = true;

        try {
            const res = await fetch('/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    username: form.username.value,
                    password: form.password.value,
                }),
            });
            const data = await res.json();
            if (!res.ok) {
                errorEl.textContent = data.error || 'Login failed';
                return;
            }
            this.currentUser = data.user;
            this.onLoginSuccess();
            this.toast(data.message, 'success');
        } catch {
            errorEl.textContent = 'Connection error. Try again.';
        } finally {
            btn.innerHTML = 'Log In';
            btn.disabled = false;
        }
    },

    async handleSignup(e) {
        e.preventDefault();
        const form = e.target;
        const btn = form.querySelector('button[type="submit"]');
        const errorEl = document.getElementById('auth-error');
        errorEl.textContent = '';
        btn.innerHTML = '<span class="spinner"></span> Creating...';
        btn.disabled = true;

        try {
            const res = await fetch('/api/auth/signup', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    username: form.username.value,
                    password: form.password.value,
                    display_name: form.display_name.value,
                }),
            });
            const data = await res.json();
            if (!res.ok) {
                errorEl.textContent = data.error || 'Signup failed';
                return;
            }
            this.currentUser = data.user;
            this.onLoginSuccess();
            this.toast('Welcome! Your account is ready 🎉', 'success');
        } catch {
            errorEl.textContent = 'Connection error. Try again.';
        } finally {
            btn.innerHTML = 'Create Account';
            btn.disabled = false;
        }
    },

    onLoginSuccess() {
        this.hideAuthModal();
        this.updateUserUI();
        this.showTab('recommend');

        if (this.currentUser?.default_diet && this.currentUser.default_diet !== 'any') {
            const dietSelect = document.getElementById('diet-select');
            if (dietSelect) dietSelect.value = this.currentUser.default_diet;
        }
    },

    updateUserUI() {
        const userArea = document.getElementById('nav-user-area');
        if (!this.currentUser) {
            userArea.innerHTML = '<button class="btn-ghost" onclick="App.showAuthModal()">Log In</button>';
            return;
        }
        userArea.innerHTML = `
            <div class="nav-user" onclick="App.showTab('profile')">
                <span class="nav-avatar">${this.currentUser.avatar_emoji || '😊'}</span>
                <span class="nav-username">${this.currentUser.display_name}</span>
            </div>
        `;
    },

    async handleLogout() {
        try {
            await fetch('/api/auth/logout', { method: 'POST' });
        } catch {}
        this.currentUser = null;
        this.updateUserUI();
        this.showAuthModal();
        this.toast('Logged out', 'info');
    },
});
