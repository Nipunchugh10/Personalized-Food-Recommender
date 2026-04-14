// ══════════════════════════════════════════════
// search.js — Recipe search + modal
// ══════════════════════════════════════════════

Object.assign(App, {
    bindSearchForm() {
        const form = document.getElementById('search-form');
        if (!form) return;
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const query = form.querySelector('input[name="query"]').value.trim();
            if (!query) return;

            const btn = form.querySelector('button[type="submit"]');
            btn.innerHTML = '<span class="spinner"></span> Searching...';
            btn.disabled = true;

            try {
                const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
                const data = await res.json();
                this.renderRecipes(data.recipes);
            } catch {
                this.toast('Search failed. Try again!', 'error');
            } finally {
                btn.innerHTML = '🔍 Search';
                btn.disabled = false;
            }
        });
    },

    renderRecipes(recipes) {
        const container = document.getElementById('search-results');
        if (!recipes || recipes.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <div class="empty-emoji">🔍</div>
                    <p>No recipes found. Try a different search!</p>
                </div>`;
            return;
        }

        container.innerHTML = `
            <div class="recipe-grid">
                ${recipes.map((r, i) => `
                    <div class="recipe-card" style="animation-delay: ${i * 0.1}s" onclick="App.showRecipeModal(${i})">
                        <div class="recipe-image" style="background-image: url('${r.image}/preview')"></div>
                        <div class="recipe-info">
                            <h4 class="recipe-name">${r.name}</h4>
                            <div class="recipe-tags">
                                <span class="recipe-tag">${r.category || 'Food'}</span>
                                <span class="recipe-tag">${r.area || 'World'}</span>
                            </div>
                        </div>
                    </div>
                `).join('')}
            </div>`;

        this._currentRecipes = recipes;
    },

    showRecipeModal(index) {
        const recipe = this._currentRecipes?.[index];
        if (!recipe) return;

        const modal = document.getElementById('recipe-modal');
        const content = document.getElementById('recipe-modal-content');

        const ingredientsList = recipe.ingredients.map(i => `<li>${i}</li>`).join('');
        const instructions = recipe.instructions
            .split(/\r?\n/)
            .filter(s => s.trim())
            .map(s => `<p>${s}</p>`)
            .join('');

        content.innerHTML = `
            <div class="modal-header">
                <h2>${recipe.name}</h2>
                <button class="modal-close" onclick="App.closeModal()">✕</button>
            </div>
            <img src="${recipe.image}" alt="${recipe.name}" class="modal-image">
            <div class="modal-tags">
                <span class="recipe-tag">${recipe.category || ''}</span>
                <span class="recipe-tag">${recipe.area || ''}</span>
                ${recipe.video ? `<a href="${recipe.video}" target="_blank" class="recipe-tag video-tag">▶ Video</a>` : ''}
            </div>
            <div class="modal-section">
                <h3>🧾 Ingredients</h3>
                <ul class="ingredients-list">${ingredientsList}</ul>
            </div>
            <div class="modal-section">
                <h3>📝 Instructions</h3>
                <div class="instructions-text">${instructions}</div>
            </div>
        `;

        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    },

    closeModal() {
        document.getElementById('recipe-modal').classList.remove('active');
        document.body.style.overflow = '';
    },
});
