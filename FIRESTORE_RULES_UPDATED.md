# Updated Firestore Security Rules

Copy and paste this into Firebase Console → Firestore → Rules tab:

```firestore
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // USERS COLLECTION
    match /users/{userId} {
      allow read: if request.auth != null;
      allow write: if request.auth.uid == userId;
      allow create: if request.auth.uid == userId;
    }

    // PRODUCTS COLLECTION
    match /products/{productId} {
      allow read: if request.auth != null;
      allow create, update: if request.auth != null;
      allow delete: if request.auth != null && request.auth.uid == resource.data.supplierId;
    }

    // ORDERS COLLECTION
    match /orders/{orderId} {
      allow read: if request.auth != null;
      allow create, update: if request.auth != null;
      allow delete: if request.auth != null && request.auth.uid == resource.data.customerId;
    }

    // SUPPLIERS COLLECTION
    match /suppliers/{supplierId} {
      allow read: if request.auth != null;
      allow write: if request.auth.uid == supplierId;
      allow create: if request.auth.uid == supplierId;
    }

    // TEST COLLECTION (Debug)
    match /test/{doc=**} {
      allow read, write: if request.auth != null;
    }

    // DENY ALL OTHER ACCESS
    match /{document=**} {
      allow read, write: if false;
    }
  }
}
```

## Steps:

1. Go to: https://console.firebase.google.com/project/tdelivery-71084/firestore/rules
2. Select ALL text (Ctrl+A or Cmd+A)
3. Delete and paste the rules above
4. Click "Publish"
5. Wait ~60 seconds
6. Go back to app and click "Debug" → "Run Tests" again
