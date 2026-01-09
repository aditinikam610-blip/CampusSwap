// Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDD9cRS9zCnNyNCyXNfCmk-MkexihR7PtU",
  authDomain: "campusswap-6316e.firebaseapp.com",
  projectId: "campusswap-6316e",
  storageBucket: "campusswap-6316e.firebasestorage.app",
  messagingSenderId: "522628388451",
  appId: "1:522628388451:web:2ef31087a25f2fccb70a56",
  measurementId: "G-3Q7M3PW0CX"
};

// Initialize Firebase
if (!firebase.apps.length) {
    firebase.initializeApp(firebaseConfig);
}

// Initialize Firebase services
const auth = firebase.auth();
const db = firebase.firestore();

// Export to window object for global access
window.auth = auth;
window.db = db;

// Function to check if user is admin
async function isUserAdmin(userId) {
    try {
        const userDoc = await db.collection('users').doc(userId).get();
        return userDoc.exists && userDoc.data().isAdmin === true;
    } catch (error) {
        console.error('Error checking admin status:', error);
        return false;
    }
}

// Function to create admin user (run this once to set up admin)
async function createAdminUser(email, password) {
    try {
        // Create user with email and password
        const userCredential = await auth.createUserWithEmailAndPassword(email, password);
        const user = userCredential.user;

        // Set admin status in Firestore
        await db.collection('users').doc(user.uid).set({
            email: email,
            isAdmin: true,
            createdAt: firebase.firestore.FieldValue.serverTimestamp()
        });

        console.log('Admin user created successfully');
        return user;
    } catch (error) {
        console.error('Error creating admin user:', error);
        throw error;
    }
}

// Function to make an existing user an admin
async function makeUserAdmin(userId) {
    try {
        await db.collection('users').doc(userId).update({
            isAdmin: true
        });
        console.log('User is now an admin');
    } catch (error) {
        console.error('Error making user admin:', error);
        throw error;
    }
}

// Export functions
window.isUserAdmin = isUserAdmin;
window.createAdminUser = createAdminUser;
window.makeUserAdmin = makeUserAdmin; 