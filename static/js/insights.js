// ══════════════════════════════════════════════
// insights.js — Food personality & stats
// ══════════════════════════════════════════════

Object.assign(App, {
    async loadInsights() {
        const container = document.getElementById('insights-content');
        container.innerHTML = '<div class="loading"><span class="spinner"></span> Analyzing your taste...</div>';

        try {
            const res = await fetch('/api/insights');
            const data = await res.json();

            const moodEmojis = { happy: '😊', sad: '😢' };
            const weatherEmojis = { sunny: '☀️', rainy: '🌧️', cold: '❄️' };

            let topFoodsHTML = '';
            if (data.top_foods && data.top_foods.length > 0) {
                topFoodsHTML = `
                <div class="insight-card">
                    <h4>🏆 Your Top Foods</h4>
                    <div class="top-foods-list">
                        ${data.top_foods.map((f, i) => `
                            <div class="top-food-item">
                                <span class="top-rank">#${i + 1}</span>
                                <span class="top-emoji">${f.emoji}</span>
                                <span class="top-name">${f.name}</span>
                                <span class="top-count">${f.count}x</span>
                            </div>
                        `).join('')}
                    </div>
                </div>`;
            }

            container.innerHTML = `
                <div class="personality-card">
                    <div class="personality-emoji">${data.personality.emoji}</div>
                    <h2 class="personality-title">${data.personality.title}</h2>
                    <p class="personality-desc">${data.personality.desc}</p>
                </div>

                <div class="stats-grid">
                    <div class="stat-card">
                        <div class="stat-number">${data.total_recommendations}</div>
                        <div class="stat-label">Recommendations</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-number">${data.total_favorites}</div>
                        <div class="stat-label">Favorites</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-number">${data.avg_calories || '—'}</div>
                        <div class="stat-label">Avg Calories</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-number">${data.top_mood ? (moodEmojis[data.top_mood] || data.top_mood) : '—'}</div>
                        <div class="stat-label">Top Mood</div>
                    </div>
                </div>

                ${topFoodsHTML}

                ${data.top_weather ? `
                <div class="insight-card">
                    <h4>🌤️ Weather Pattern</h4>
                    <p>You mostly search for food when it's <strong>${weatherEmojis[data.top_weather] || ''} ${data.top_weather}</strong></p>
                </div>` : ''}

                ${data.top_category ? `
                <div class="insight-card">
                    <h4>🍽️ Favorite Category</h4>
                    <p>You lean towards <strong>${data.top_category}</strong> foods</p>
                </div>` : ''}
            `;
        } catch {
            container.innerHTML = '<div class="empty-state"><p>Could not load insights.</p></div>';
        }
    },
});
