# Quick Start: Fix Registration Issue

## The Problem

User registration doesn't persist to Firestore (user not saved after Firebase Auth account created).

## The Solution: 5-Step Fix

### Step 1: Update Firestore Security Rules (CRITICAL)

1. Open Firebase Console: https://console.firebase.google.com/project/tdelivery-71084/firestore/rules

2. Replace ALL content in the Rules editor with:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read, write: if request.auth.uid == userId;
    }
    match /products/{productId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null;
    }
    match /orders/{orderId} {
      allow read, write: if request.auth != null;
    }
    match /suppliers/{supplierId} {
      allow read, write: if request.auth.uid == supplierId;
    }
    match /test/{doc=**} {
      allow read, write: if request.auth != null;
    }
    match /{document=**} {
      allow read, write: if false;
    }
  }
}
```

3. Click **Publish** button and wait for confirmation (⏳ ~30-60 seconds)

### Step 2: Verify Environment Variables

```bash
cat /Users/mgt/Documents/deliveryReactNative/Tdelivery/.env.local
```

You should see:

- ✅ EXPO_PUBLIC_FIREBASE_API_KEY
- ✅ EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN
- ✅ EXPO_PUBLIC_FIREBASE_PROJECT_ID (should be: tdelivery-71084)
- ✅ EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET
- ✅ EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID
- ✅ EXPO_PUBLIC_FIREBASE_APP_ID
- ✅ EXPO_PUBLIC_FIREBASE_DATABASE_URL

### Step 3: Start Metro Bundler

```bash
cd /Users/mgt/Documents/deliveryReactNative/Tdelivery
npm start -- --web
```

Wait for:

```
Web Bundled 2282ms node_modules/expo/AppEntry.js (583 modules)
Web Bundled 391ms node_modules/expo/AppEntry.js (795 modules)
```

### Step 4: Test Registration

1. **Open Browser**: http://localhost:8082
2. **Open DevTools**: Press `F12` or `Cmd+Option+I` (Mac)
3. **Click**: "Create Account"
4. **Fill Form**:
   - Email: `test+123@example.com` (use NEW email each time!)
   - Password: `TestPassword123` (6+ chars)
   - Name: `Test User`
   - Role: Customer
5. **Click**: "Register"

### Step 5: Check Console Logs

In DevTools Console (F12), look for these logs:

**SUCCESS (Registration Works):**

```
[REGISTER] Starting registration...
[AUTH] Starting registration for: test@example.com
[AUTH] Creating Firebase auth user...
[AUTH] Auth user created with UID: ABC123xyz...
[AUTH] Updating profile with name: Test User
[AUTH] Profile updated
[AUTH] Creating Firestore document for user...
[AUTH] Writing to Firestore: {email, name, role, createdAt}
[AUTH] Firestore document created successfully
Alert: "Success! Account created"
```

**FAILURE (Firestore Write Blocked):**

```
[REGISTER] Starting registration...
[AUTH] Starting registration for: test@example.com
[AUTH] Creating Firebase auth user...
[AUTH] Auth user created with UID: ABC123xyz...
[AUTH] Updating profile with name: Test User
[AUTH] Profile updated
[AUTH] Creating Firestore document for user...
[AUTH] Registration error: Error: permission-denied
[AUTH] Error code: permission-denied
```

If you see "permission-denied" error:

- Go back to Step 1
- Verify you clicked "Publish" successfully
- Wait 60 seconds for rules to propagate
- Refresh browser and try again

## Verification: Check Firebase Console

### If Registration Succeeded:

1. **Firebase Auth**: https://console.firebase.google.com/project/tdelivery-71084/auth/users

   - You should see your test email in the users list

2. **Firestore Data**: https://console.firebase.google.com/project/tdelivery-71084/firestore/data/users
   - You should see a document with:
     ```
     {
       email: "test@example.com"
       name: "Test User"
       role: "customer"
       createdAt: <timestamp>
       updatedAt: <timestamp>
     }
     ```

If you see both ✅ → **Issue is FIXED!**

If Firebase Auth user exists but Firestore document missing ❌ → Rules still need updating

## Test Other Features (After Fixing)

### Test Login

- Click "Login"
- Use email/password from registration
- You should see the Customer dashboard

### Test as Supplier

- Register with role: "Supplier"
- You should see Supplier dashboard with Products tab

### Test as Courier

- Register with role: "Courier"
- You should see Courier dashboard with Available orders tab

### Test Debug Screen

- After login, look for "Debug" tab
- Click "Run Tests"
- All tests should show ✅ PASS

## Troubleshooting

| Issue                      | Solution                                                         |
| -------------------------- | ---------------------------------------------------------------- |
| "permission-denied" error  | Update security rules (Step 1) and publish                       |
| "email-already-in-use"     | Use new email: `test+<random>@example.com`                       |
| No console logs appear     | Hard refresh: Cmd+Shift+R (Mac) or Ctrl+Shift+R (Windows)        |
| Rules won't publish        | Check for syntax errors in rules, try again                      |
| Still no user in Firestore | Check Firebase Project ID in console (should be tdelivery-71084) |

## Files Modified

- ✅ `src/services/authService.ts` - Added debug logging
- ✅ `src/screens/auth/RegisterScreen.tsx` - Added validation + logging
- ✅ `src/screens/FirebaseDebugScreen.tsx` - NEW debug tool
- ✅ `src/navigation/RootNavigator.tsx` - Added Debug tab
- ✅ `.env.local` - All Firebase credentials (already set)

## Documentation Files

- `REGISTRATION_DEBUG_GUIDE.md` - Detailed debugging walkthrough
- `FIREBASE_SECURITY_RULES.md` - Complete security rules with explanations
- `FIREBASE_AUTH_GUIDE.md` - Firebase Auth API reference
- `FIREBASE_AUTH_ACTIVE.md` - Current auth implementation status

## Next Steps

After registration works:

1. ✅ Test all 3 user roles (Customer, Supplier, Courier)
2. ✅ Test CRUD operations (products, orders)
3. ✅ Test real-time sync (create order, see on courier screen)
4. ✅ Test image uploads (Supplier profile picture)
5. ✅ Plan production deployment

## Questions?

Check the detailed debug guide: `REGISTRATION_DEBUG_GUIDE.md`
