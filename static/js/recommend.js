// ══════════════════════════════════════════════
// recommend.js — Recommendation form + food cards
// ══════════════════════════════════════════════

Object.assign(App, {
    bindRecommendForm() {
        const form = document.getElementById('recommend-form');
        if (!form) return;
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const btn = form.querySelector('button[type="submit"]');
            btn.innerHTML = '<span class="spinner"></span> Thinking...';
            btn.disabled = true;

            const data = {
                mood: form.mood.value,
                weather: form.weather.value,
                time: form.time.value,
                diet: form.diet.value,
            };

            try {
                const res = await fetch('/api/recommend', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(data),
                });
                if (res.status === 401) {
                    this.showAuthModal();
                    return;
                }
                const result = await res.json();
                this.renderRecommendations(result.foods);
            } catch {
                this.toast('Something went wrong. Try again!', 'error');
            } finally {
                btn.innerHTML = 'Get Recommendations 🚀';
                btn.disabled = false;
            }
        });
    },

    renderRecommendations(foods) {
        const container = document.getElementById('results-area');
        if (!foods || foods.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <div class="empty-emoji">😢</div>
                    <p>No matches found. Try different preferences!</p>
                </div>`;
            return;
        }

        container.innerHTML = `
            <h3 class="section-subtitle">✨ Personalized just for you</h3>
            <div class="cards-grid">
                ${foods.map((f, i) => this.foodCardHTML(f, i)).join('')}
            </div>`;
    },

    foodCardHTML(food, index) {
        const isFav = food.is_favorite;
        const maxCal = 600;
        const calPercent = Math.min((food.calories / maxCal) * 100, 100);
        const proteinPercent = Math.min((food.protein / 30) * 100, 100);
        const carbsPercent = Math.min((food.carbs / 60) * 100, 100);
        const fatPercent = Math.min((food.fat / 35) * 100, 100);

        const scoreTag = food.score !== undefined
            ? `<span class="match-badge">${Math.round((food.score / 3.8) * 100)}% match</span>`
            : '';

        return `
        <div class="food-card" style="animation-delay: ${index * 0.1}s">
            <button class="fav-btn ${isFav ? 'active' : ''}" onclick="App.toggleFavorite(${food.id}, this)" title="Toggle favorite">
                ${isFav ? '❤️' : '🤍'}
            </button>
            ${scoreTag}
            <div class="food-emoji">${food.emoji}</div>
            <div class="food-name">${food.name}</div>
            <div class="food-desc">${food.desc}</div>
            <div class="food-meta">
                <span class="meta-tag" title="Prep time">⏱ ${food.prep_time}m</span>
                <span class="meta-tag" title="Spice level">${this.spiceIcon(food.spice)}</span>
                <span class="meta-tag" title="Category">${food.category}</span>
            </div>
            <div class="nutrition-bars">
                <div class="nutri-row">
                    <span class="nutri-label">🔥 ${food.calories} cal</span>
                    <div class="nutri-bar"><div class="nutri-fill cal-fill" style="width: ${calPercent}%"></div></div>
                </div>
                <div class="nutri-row">
                    <span class="nutri-label">💪 ${food.protein}g</span>
                    <div class="nutri-bar"><div class="nutri-fill protein-fill" style="width: ${proteinPercent}%"></div></div>
                </div>
                <div class="nutri-row">
                    <span class="nutri-label">🌾 ${food.carbs}g</span>
                    <div class="nutri-bar"><div class="nutri-fill carbs-fill" style="width: ${carbsPercent}%"></div></div>
                </div>
                <div class="nutri-row">
                    <span class="nutri-label">🧈 ${food.fat}g</span>
                    <div class="nutri-bar"><div class="nutri-fill fat-fill" style="width: ${fatPercent}%"></div></div>
                </div>
            </div>
        </div>`;
    },

    spiceIcon(level) {
        const map = { none: '🧊 Mild', mild: '🌶️ Mild', medium: '🌶️🌶️ Med', hot: '🔥 Hot' };
        return map[level] || '🌶️';
    },
});
