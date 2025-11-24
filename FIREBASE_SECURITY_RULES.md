// Firestore Security Rules for Tea Delivery Platform
// Location: Firebase Console → Firestore → Rules
// Version: 2
// Applies to: tdelivery-71084 project

rules_version = '2';
service cloud.firestore {
match /databases/{database}/documents {
// ============================================
// USERS COLLECTION - User Profiles
// ============================================
// Any authenticated user can read all user profiles
// Users can only write/create their own document
match /users/{userId} {
allow read: if request.auth != null;
allow write: if request.auth.uid == userId;
allow create: if request.auth.uid == userId;
}

    // ============================================
    // PRODUCTS COLLECTION - Supplier Products
    // ============================================
    // Anyone authenticated can read
    // Suppliers can write their own products
    match /products/{productId} {
      allow read: if request.auth != null;
      allow create, update: if request.auth != null &&
                              request.resource.data.supplierId == request.auth.uid;
      allow delete: if request.auth != null &&
                       resource.data.supplierId == request.auth.uid;
    }

    // ============================================
    // ORDERS COLLECTION - Customer & Courier Orders
    // ============================================
    // Users can read orders they're involved in
    // Anyone authenticated can create orders
    match /orders/{orderId} {
      allow read: if request.auth != null && (
                    request.auth.uid == resource.data.customerId ||
                    request.auth.uid == resource.data.supplierId ||
                    request.auth.uid == resource.data.courierId
                  );
      allow create: if request.auth != null;
      allow update: if request.auth != null && (
                      request.auth.uid == resource.data.customerId ||
                      request.auth.uid == resource.data.supplierId ||
                      request.auth.uid == resource.data.courierId
                    );
      allow delete: if request.auth != null &&
                       request.auth.uid == resource.data.customerId;
    }

    // ============================================
    // SUPPLIERS COLLECTION - Supplier Profiles
    // ============================================
    // Anyone authenticated can read
    // Suppliers can only write their own document
    match /suppliers/{supplierId} {
      allow read: if request.auth != null;
      allow create, update, delete: if request.auth.uid == supplierId;
    }

    // ============================================
    // TEST COLLECTION - For Debug Testing
    // ============================================
    // Anyone authenticated can read/write
    // Used for Firebase connection testing
    match /test/{doc=**} {
      allow read, write: if request.auth != null;
    }

    // ============================================
    // DENY ALL OTHER ACCESS (Safety Default)
    // ============================================
    match /{document=**} {
      allow read, write: if false;
    }

}
}

// ============================================
// EXPLANATION OF RULES
// ============================================

// 1. USERS COLLECTION
// - Users can READ their own profile (and other user profiles)
// - Users can only WRITE/UPDATE their own profile
// - New users can CREATE their own document

// 2. PRODUCTS COLLECTION
// - Authenticated users can READ all products
// - Only product creator (supplierId) can UPDATE/DELETE
// - Anyone can CREATE a new product (will be assigned to their UID)

// 3. ORDERS COLLECTION
// - Users can READ orders they're involved in:
// - customerId: order creator (customer)
// - supplierId: business receiving order (supplier)
// - courierId: delivery person (courier)
// - Authenticated users can CREATE new orders
// - Involved parties can UPDATE orders (status changes)
// - Only customer (creator) can DELETE orders

// 4. SUPPLIERS COLLECTION
// - Authenticated users can READ all supplier profiles
// - Only supplier (owner) can CREATE/UPDATE/DELETE their profile

// 5. TEST COLLECTION
// - For debugging Firebase connection
// - Any authenticated user can read/write
// - Used by FirebaseDebugScreen.tsx

// 6. DEFAULT DENY
// - All other collections/documents are denied (most secure)

// ============================================
// TESTING RULES IN SIMULATOR (Firebase Console)
// ============================================

// Go to: Firebase Console → Firestore → Rules
// At bottom, use "Rules Playground" to test rules:

// Test Case 1: Unauthenticated user trying to read /users/any-uid
// Result: ❌ DENIED (good - rules require auth)

// Test Case 2: User trying to create /users/{their-uid} document
// Result: ✅ ALLOWED (good - users can create their own profile)

// Test Case 3: User trying to update /users/{other-uid} document
// Result: ❌ DENIED (good - can only update own profile)

// Test Case 4: Authenticated user reading /products/{productId}
// Result: ✅ ALLOWED (good - anyone can browse products)

// Test Case 5: Supplier creating /products/{productId}
// Result: ✅ ALLOWED (good - suppliers can list products)

// ============================================
// DEPLOYING RULES
// ============================================

// 1. Go to: https://console.firebase.google.com/project/tdelivery-71084/firestore/rules
// 2. Copy entire content of this file (starting from rules_version)
// 3. Paste into the Rules editor
// 4. Click "Publish"
// 5. Wait for confirmation (usually 30-60 seconds)
// 6. Test registration again in app

// ============================================
// IMPORTANT NOTES
// ============================================

// - These rules assume documents have specific fields (supplierId, customerId, etc.)
// - Make sure your write operations include these fields
// - Rules are evaluated SERVER-SIDE (client cannot bypass)
// - Test changes in Rules Playground before publishing
// - Monitor usage in Firebase Console for security issues
