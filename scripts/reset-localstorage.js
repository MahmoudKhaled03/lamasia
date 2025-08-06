
// Run this in browser console to reset localStorage products
// and sync with database products
localStorage.removeItem('admin_products');
// Force reload to pick up the new synced products from the server
window.location.reload();
