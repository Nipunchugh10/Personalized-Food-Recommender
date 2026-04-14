// ══════════════════════════════════════════════
// core.js — App state + init entry point
// ══════════════════════════════════════════════

const App = {
    activeTab: 'recommend',
    currentUser: null,
    _currentRecipes: [],

    async init() {
        this.bindNavigation();
        this.bindRecommendForm();
        this.bindSearchForm();
        await this.checkAuth();
    },
};
