// ══════════════════════════════════════════════
// profile.js — Profile render + all profile handlers
// ══════════════════════════════════════════════

Object.assign(App, {
    async loadProfile() {
        const container = document.getElementById('profile-content');
        if (!this.currentUser) {
            container.innerHTML = '<div class="empty-state"><p>Please log in to view your profile.</p></div>';
            return;
        }

        container.innerHTML = '<div class="loading"><span class="spinner"></span> Loading profile...</div>';

        try {
            const res = await fetch('/api/auth/me');
            const data = await res.json();
            if (!data.authenticated) {
                this.showAuthModal();
                return;
            }
            this.currentUser = data.user;
            this.renderProfile(data.user);
        } catch {
            container.innerHTML = '<div class="empty-state"><p>Could not load profile.</p></div>';
        }
    },

    renderProfile(user) {
        const container = document.getElementById('profile-content');
        const avatarOptions = ['😊', '😎', '🤓', '🧑‍🍳', '🍕', '🌮', '🍣', '🎉', '🔥', '💪', '🌟', '🦊', '🐱', '🐶', '🌈', '🎨'];

        const memberDate = user.created_at ? new Date(user.created_at + 'Z').toLocaleDateString('en-US', {
            year: 'numeric', month: 'long', day: 'numeric'
        }) : 'Unknown';

        container.innerHTML = `
            <div class="profile-hero">
                <div class="profile-avatar-large">${user.avatar_emoji || '😊'}</div>
                <h2 class="profile-display-name">${user.display_name}</h2>
                <p class="profile-username">@${user.username}</p>
                <p class="profile-member-since">Member since ${memberDate}</p>
            </div>

            <div class="profile-sections">
                <div class="profile-section glass-card">
                    <h3>🎨 Avatar</h3>
                    <div class="avatar-grid">
                        ${avatarOptions.map(e => `
                            <button class="avatar-option ${e === user.avatar_emoji ? 'selected' : ''}"
                                    onclick="App.updateAvatar('${e}', this)">${e}</button>
                        `).join('')}
                    </div>
                </div>

                <div class="profile-section glass-card">
                    <h3>✏️ Personal Info</h3>
                    <form onsubmit="App.handleProfileUpdate(event)" id="profile-info-form">
                        <div class="profile-form-grid">
                            <div class="form-group">
                                <label>Display Name</label>
                                <input type="text" name="display_name" value="${user.display_name}" required>
                            </div>
                            <div class="form-group">
                                <label>Daily Calorie Goal</label>
                                <input type="number" name="calorie_goal" value="${user.calorie_goal || 2000}" min="500" max="5000">
                            </div>
                        </div>
                        <button type="submit" class="btn-primary btn-sm">Save Changes</button>
                    </form>
                </div>

                <div class="profile-section glass-card">
                    <h3>🍽️ Food Preferences</h3>
                    <form onsubmit="App.handlePreferencesUpdate(event)" id="profile-prefs-form">
                        <div class="profile-form-grid">
                            <div class="form-group">
                                <label>Default Diet</label>
                                <select name="default_diet">
                                    <option value="any" ${user.default_diet === 'any' ? 'selected' : ''}>No Preference</option>
                                    <option value="vegetarian" ${user.default_diet === 'vegetarian' ? 'selected' : ''}>Vegetarian</option>
                                    <option value="vegan" ${user.default_diet === 'vegan' ? 'selected' : ''}>Vegan</option>
                                    <option value="gluten-free" ${user.default_diet === 'gluten-free' ? 'selected' : ''}>Gluten-Free</option>
                                    <option value="pescatarian" ${user.default_diet === 'pescatarian' ? 'selected' : ''}>Pescatarian</option>
                                </select>
                            </div>
                            <div class="form-group">
                                <label>Spice Preference</label>
                                <select name="spice_preference">
                                    <option value="any" ${user.spice_preference === 'any' ? 'selected' : ''}>Any</option>
                                    <option value="none" ${user.spice_preference === 'none' ? 'selected' : ''}>No Spice</option>
                                    <option value="mild" ${user.spice_preference === 'mild' ? 'selected' : ''}>Mild</option>
                                    <option value="medium" ${user.spice_preference === 'medium' ? 'selected' : ''}>Medium</option>
                                    <option value="hot" ${user.spice_preference === 'hot' ? 'selected' : ''}>Hot & Spicy</option>
                                </select>
                            </div>
                        </div>
                        <div class="form-group">
                            <label>Allergies <span class="label-hint">(comma-separated)</span></label>
                            <input type="text" name="allergies" value="${user.allergies || ''}"
                                   placeholder="e.g., dairy, gluten, nuts, eggs, soy, shellfish">
                            <div class="allergy-chips">
                                ${['dairy', 'gluten', 'nuts', 'eggs', 'soy', 'shellfish'].map(a => {
                                    const isActive = (user.allergies || '').toLowerCase().includes(a);
                                    return `<button type="button" class="allergy-chip ${isActive ? 'active' : ''}"
                                                onclick="App.toggleAllergyChip('${a}', this)">${a}</button>`;
                                }).join('')}
                            </div>
                        </div>
                        <button type="submit" class="btn-primary btn-sm">Save Preferences</button>
                    </form>
                </div>

                <div class="profile-section glass-card">
                    <h3>🔒 Change Password</h3>
                    <form onsubmit="App.handlePasswordChange(event)" id="password-form">
                        <div class="profile-form-grid">
                            <div class="form-group">
                                <label>Current Password</label>
                                <input type="password" name="current_password" required>
                            </div>
                            <div class="form-group">
                                <label>New Password</label>
                                <input type="password" name="new_password" required minlength="4">
                            </div>
                        </div>
                        <button type="submit" class="btn-primary btn-sm">Change Password</button>
                    </form>
                </div>

                <div class="profile-section">
                    <button class="btn-danger" onclick="App.handleLogout()">🚪 Log Out</button>
                </div>
            </div>
        `;
    },

    async updateAvatar(emoji, btnEl) {
        try {
            const res = await fetch('/api/profile', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ avatar_emoji: emoji }),
            });
            const data = await res.json();
            if (res.ok) {
                this.currentUser = data.user;
                this.updateUserUI();
                document.querySelectorAll('.avatar-option').forEach(b => b.classList.remove('selected'));
                btnEl.classList.add('selected');
                document.querySelector('.profile-avatar-large').textContent = emoji;
                this.toast('Avatar updated!', 'success');
            }
        } catch {
            this.toast('Could not update avatar', 'error');
        }
    },

    toggleAllergyChip(allergy, chipEl) {
        chipEl.classList.toggle('active');
        const input = document.querySelector('#profile-prefs-form input[name="allergies"]');
        const activeChips = document.querySelectorAll('.allergy-chip.active');
        const allergies = Array.from(activeChips).map(c => c.textContent);
        input.value = allergies.join(', ');
    },

    async handleProfileUpdate(e) {
        e.preventDefault();
        const form = e.target;
        try {
            const res = await fetch('/api/profile', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    display_name: form.display_name.value,
                    calorie_goal: parseInt(form.calorie_goal.value),
                }),
            });
            const data = await res.json();
            if (res.ok) {
                this.currentUser = data.user;
                this.updateUserUI();
                document.querySelector('.profile-display-name').textContent = data.user.display_name;
                this.toast('Profile updated!', 'success');
            } else {
                this.toast(data.error || 'Update failed', 'error');
            }
        } catch {
            this.toast('Connection error', 'error');
        }
    },

    async handlePreferencesUpdate(e) {
        e.preventDefault();
        const form = e.target;
        try {
            const res = await fetch('/api/profile', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    default_diet: form.default_diet.value,
                    spice_preference: form.spice_preference.value,
                    allergies: form.allergies.value,
                }),
            });
            const data = await res.json();
            if (res.ok) {
                this.currentUser = data.user;
                const dietSelect = document.getElementById('diet-select');
                if (dietSelect && data.user.default_diet !== 'any') {
                    dietSelect.value = data.user.default_diet;
                }
                this.toast('Preferences saved! Recommendations will adapt.', 'success');
            } else {
                this.toast(data.error || 'Update failed', 'error');
            }
        } catch {
            this.toast('Connection error', 'error');
        }
    },

    async handlePasswordChange(e) {
        e.preventDefault();
        const form = e.target;
        try {
            const res = await fetch('/api/profile/password', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    current_password: form.current_password.value,
                    new_password: form.new_password.value,
                }),
            });
            const data = await res.json();
            if (res.ok) {
                form.reset();
                this.toast('Password changed!', 'success');
            } else {
                this.toast(data.error || 'Failed', 'error');
            }
        } catch {
            this.toast('Connection error', 'error');
        }
    },
});
