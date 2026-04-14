// ══════════════════════════════════════════════
// history.js — Recommendation history timeline
// ══════════════════════════════════════════════

Object.assign(App, {
    async loadHistory() {
        const container = document.getElementById('history-content');
        container.innerHTML = '<div class="loading"><span class="spinner"></span> Loading history...</div>';

        try {
            const res = await fetch('/api/history');
            const data = await res.json();

            if (!data.history || data.history.length === 0) {
                container.innerHTML = `
                    <div class="empty-state">
                        <div class="empty-emoji">📭</div>
                        <h3>No history yet</h3>
                        <p>Get some recommendations and your journey will be tracked here!</p>
                    </div>`;
                return;
            }

            const moodEmojis = { happy: '😊', sad: '😢' };
            const weatherEmojis = { sunny: '☀️', rainy: '🌧️', cold: '❄️' };
            const timeEmojis = { morning: '🌅', night: '🌙' };

            let html = `
                <div class="history-header">
                    <h3 class="section-subtitle">📜 Your Food Journey</h3>
                    <button class="clear-btn" onclick="App.clearHistory()">Clear All 🗑️</button>
                </div>
                <div class="timeline">`;

            data.history.forEach((h, i) => {
                const date = new Date(h.created_at + 'Z');
                const timeAgo = this.timeAgo(date);
                const foodTags = h.foods.map(f => `<span class="food-tag">${f.emoji} ${f.name}</span>`).join('');

                html += `
                <div class="timeline-item" style="animation-delay: ${i * 0.08}s">
                    <div class="timeline-dot"></div>
                    <div class="timeline-card">
                        <div class="timeline-meta">
                            <span>${timeAgo}</span>
                            <div class="timeline-context">
                                ${moodEmojis[h.mood] || '😊'} ${h.mood} ·
                                ${weatherEmojis[h.weather] || '☀️'} ${h.weather} ·
                                ${timeEmojis[h.time] || '🌅'} ${h.time}
                            </div>
                        </div>
                        <div class="timeline-foods">${foodTags}</div>
                    </div>
                </div>`;
            });

            html += '</div>';
            container.innerHTML = html;
        } catch {
            container.innerHTML = '<div class="empty-state"><p>Could not load history.</p></div>';
        }
    },

    async clearHistory() {
        if (!confirm('Clear all recommendation history?')) return;
        try {
            await fetch('/api/history', { method: 'DELETE' });
            this.toast('History cleared!', 'success');
            this.loadHistory();
        } catch {
            this.toast('Could not clear history', 'error');
        }
    },
});
