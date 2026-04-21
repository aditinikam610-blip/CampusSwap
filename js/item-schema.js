// Item Schema and Helper Functions

const itemSchema = {
    // Basic Information
    title: "", // string - Title of the item
    description: "", // string - Detailed description
    price: 0, // number - Price of the item
    category: "", // string - Category of the item (e.g., "Books", "Electronics", "Furniture")
    
    // Images
    images: [], // array of strings - URLs of item images
    mainImage: "", // string - URL of the main image
    
    // Condition and Details
    condition: "", // string - Condition of the item (e.g., "New", "Like New", "Good", "Fair")
    brand: "", // string - Brand of the item (if applicable)
    model: "", // string - Model number/name (if applicable)
    
    // Location and Availability
    location: "", // string - Location where the item can be picked up
    isAvailable: true, // boolean - Whether the item is still available
    
    // Seller Information
    sellerId: "", // string - UID of the seller
    sellerName: "", // string - Display name of the seller
    sellerEmail: "", // string - Email of the seller
    sellerContact: "", // string - Contact number of the seller
    
    // Timestamps
    createdAt: null, // timestamp - When the item was listed
    updatedAt: null, // timestamp - When the item was last updated
    
    // Status
    status: "active", // string - Status of the listing ("active", "sold", "inactive")
    
    // Additional Details
    tags: [], // array of strings - Tags for better searchability
    views: 0, // number - Number of views
    favorites: 0, // number - Number of times favorited
    
    // Negotiation
    isNegotiable: false, // boolean - Whether the price is negotiable
    
    // College Specific
    collegeId: "", // string - ID of the college
    collegeName: "", // string - Name of the college
};

// Helper function to create a new item listing
async function createItemListing(itemData) {
    try {
        const user = auth.currentUser;
        if (!user) {
            throw new Error('User must be logged in to create a listing');
        }

        // Get user data
        const userDoc = await db.collection('users').doc(user.uid).get();
        const userData = userDoc.data();

        // Create the item document
        const item = {
            ...itemSchema,
            ...itemData,
            sellerId: user.uid,
            sellerName: userData.displayName,
            sellerEmail: userData.email,
            sellerContact: userData.contactNumber,
            collegeId: userData.collegeId,
            collegeName: userData.collegeName,
            createdAt: new Date(),
            updatedAt: new Date(),
            status: 'active',
            views: 0,
            favorites: 0
        };

        // Add to Firestore
        const docRef = await db.collection('items').add(item);
        
        // Update user's isSeller status if not already set
        if (!userData.isSeller) {
            await db.collection('users').doc(user.uid).update({
                isSeller: true
            });
        }

        return docRef.id;
    } catch (error) {
        console.error('Error creating item listing:', error);
        throw error;
    }
}

// Helper function to update an item listing
async function updateItemListing(itemId, updateData) {
    try {
        const user = auth.currentUser;
        if (!user) {
            throw new Error('User must be logged in to update a listing');
        }

        // Verify ownership
        const itemDoc = await db.collection('items').doc(itemId).get();
        if (!itemDoc.exists) {
            throw new Error('Item not found');
        }

        const itemData = itemDoc.data();
        if (itemData.sellerId !== user.uid) {
            throw new Error('You do not have permission to update this listing');
        }

        // Update the item
        await db.collection('items').doc(itemId).update({
            ...updateData,
            updatedAt: new Date()
        });

        return true;
    } catch (error) {
        console.error('Error updating item listing:', error);
        throw error;
    }
}

// Helper function to delete an item listing
async function deleteItemListing(itemId) {
    try {
        const user = auth.currentUser;
        if (!user) {
            throw new Error('User must be logged in to delete a listing');
        }

        // Verify ownership
        const itemDoc = await db.collection('items').doc(itemId).get();
        if (!itemDoc.exists) {
            throw new Error('Item not found');
        }

        const itemData = itemDoc.data();
        if (itemData.sellerId !== user.uid) {
            throw new Error('You do not have permission to delete this listing');
        }

        // Delete the item
        await db.collection('items').doc(itemId).delete();
        return true;
    } catch (error) {
        console.error('Error deleting item listing:', error);
        throw error;
    }
}

// Export the functions
window.itemSchema = itemSchema;
window.createItemListing = createItemListing;
window.updateItemListing = updateItemListing;
window.deleteItemListing = deleteItemListing; 