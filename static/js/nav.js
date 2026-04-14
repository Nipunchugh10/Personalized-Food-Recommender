// ══════════════════════════════════════════════
// nav.js — Tab navigation
// ══════════════════════════════════════════════

Object.assign(App, {
    bindNavigation() {
        document.querySelectorAll('.nav-tab').forEach(tab => {
            tab.addEventListener('click', (e) => {
                e.preventDefault();
                const target = tab.dataset.tab;
                this.showTab(target);
            });
        });
    },

    showTab(tabName) {
        this.activeTab = tabName;

        document.querySelectorAll('.nav-tab').forEach(t => t.classList.remove('active'));
        const activeNav = document.querySelector(`.nav-tab[data-tab="${tabName}"]`);
        if (activeNav) activeNav.classList.add('active');

        document.querySelectorAll('.tab-content').forEach(s => {
            s.classList.remove('active');
            s.style.display = 'none';
        });
        const section = document.getElementById(`tab-${tabName}`);
        if (section) {
            section.style.display = 'block';
            void section.offsetWidth;
            section.classList.add('active');
        }

        if (tabName === 'favorites') this.loadFavorites();
        if (tabName === 'history') this.loadHistory();
        if (tabName === 'insights') this.loadInsights();
        if (tabName === 'profile') this.loadProfile();
    },
});
