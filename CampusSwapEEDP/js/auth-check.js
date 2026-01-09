// Authentication check utility
function requireAuth() {
    return new Promise((resolve, reject) => {
        const unsubscribe = auth.onAuthStateChanged(user => {
            unsubscribe();
            if (user) {
                resolve(user);
            } else {
                reject(new Error('Authentication required'));
                // Redirect to login page
                window.location.href = 'login.html';
            }
        });
    });
}

// Export the function
window.requireAuth = requireAuth; 