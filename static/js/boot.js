// ══════════════════════════════════════════════
// boot.js — App initialization on DOM ready
// ══════════════════════════════════════════════

document.addEventListener('DOMContentLoaded', () => App.init());
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') App.closeModal();
});
