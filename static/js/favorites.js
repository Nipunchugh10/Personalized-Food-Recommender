// ══════════════════════════════════════════════
// favorites.js — Toggle + load favorites
// ══════════════════════════════════════════════

Object.assign(App, {
    async toggleFavorite(foodId, btnEl) {
        try {
            const res = await fetch(`/api/favorites/${foodId}`, { method: 'POST' });
            if (res.status === 401) { this.showAuthModal(); return; }
            const data = await res.json();
            if (data.action === 'added') {
                btnEl.classList.add('active');
                btnEl.innerHTML = '❤️';
                this.toast('Added to favorites!', 'success');
            } else {
                btnEl.classList.remove('active');
                btnEl.innerHTML = '🤍';
                this.toast('Removed from favorites', 'info');
            }
            if (this.activeTab === 'favorites') this.loadFavorites();
        } catch {
            this.toast('Could not update favorite', 'error');
        }
    },

    async loadFavorites() {
        const container = document.getElementById('favorites-content');
        container.innerHTML = '<div class="loading"><span class="spinner"></span> Loading favorites...</div>';

        try {
            const res = await fetch('/api/favorites');
            const data = await res.json();

            if (!data.favorites || data.favorites.length === 0) {
                container.innerHTML = `
                    <div class="empty-state">
                        <div class="empty-emoji">💝</div>
                        <h3>No favorites yet</h3>
                        <p>Heart the foods you love from recommendations and they'll appear here!</p>
                    </div>`;
                return;
            }

            container.innerHTML = `
                <div class="cards-grid">
                    ${data.favorites.map((f, i) => this.foodCardHTML(f, i)).join('')}
                </div>`;
        } catch {
            container.innerHTML = '<div class="empty-state"><p>Could not load favorites.</p></div>';
        }
    },
});
