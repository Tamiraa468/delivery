# Registration Issue Debugging Guide

## Problem Statement

User reports: "when i use realtime database register is not registered"

This means:

- ❌ User account is **NOT** being saved to Firestore after Firebase Auth registration
- ❓ Unclear if Firebase Auth account is created (likely YES but Firestore write fails)

## Root Causes (Likely)

### 1. **Firestore Security Rules ⚠️ MOST LIKELY**

Firebase by default has restrictive security rules that block writes.

**Current Status:**

- Check Firebase Console at: https://console.firebase.google.com/project/tdelivery-71084/firestore/rules
- Rules need to allow authenticated users to write to `/users` collection

**Required Rules:**

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Allow authenticated users to read/write their own user document
    match /users/{userId} {
      allow read, write: if request.auth.uid == userId;
    }

    // Allow authenticated users to read/write products
    match /products/{productId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && request.auth.token.email_verified == true;
    }

    // Allow authenticated users to read/write orders
    match /orders/{orderId} {
      allow read, write: if request.auth != null;
    }

    // Allow authenticated users to read/write suppliers
    match /suppliers/{supplierId} {
      allow read, write: if request.auth.uid == supplierId;
    }

    // Test collection (for debug testing)
    match /test/{doc=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

### 2. **Firebase Auth Email Already In Use**

- Error: `auth/email-already-in-use`
- Solution: Try registration with a NEW email address

### 3. **Network Connectivity Issue**

- Firebase operation timed out
- Solution: Check internet connection, try again

### 4. **Firebase Credentials Not Loaded**

- Environment variables missing or incorrect
- Solution: Verify `.env.local` has all 7 Firebase variables

## Step-by-Step Debug Process

### Step 1: Check Environment Variables

```bash
cat /Users/mgt/Documents/deliveryReactNative/Tdelivery/.env.local
```

Verify these 7 variables are present:

- ✅ EXPO_PUBLIC_FIREBASE_API_KEY
- ✅ EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN
- ✅ EXPO_PUBLIC_FIREBASE_PROJECT_ID (should be `tdelivery-71084`)
- ✅ EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET
- ✅ EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID
- ✅ EXPO_PUBLIC_FIREBASE_APP_ID
- ✅ EXPO_PUBLIC_FIREBASE_DATABASE_URL

### Step 2: Start Metro Bundler (if not running)

```bash
cd /Users/mgt/Documents/deliveryReactNative/Tdelivery
npm start -- --web
```

Expected output:

```
Web Bundled 2282ms node_modules/expo/AppEntry.js (583 modules)
Web Bundled 391ms node_modules/expo/AppEntry.js (795 modules)
```

### Step 3: Open App in Browser

- URL: http://localhost:8082
- Wait for app to load (may take 10-20 seconds on first load)

### Step 4: Test Registration with Debug Logging

1. **Open Browser DevTools**

   - Press: `F12` or `Ctrl+Shift+I` or `Cmd+Option+I` (Mac)
   - Go to "Console" tab

2. **Attempt Registration**

   - Click "Create Account"
   - Fill in form:
     - Email: `test+<timestamp>@example.com` (use new email each time!)
     - Password: `TestPassword123` (min 6 chars)
     - Name: `Test User`
     - Role: Select one (Customer/Supplier/Courier)
   - Click "Register"

3. **Check Console Logs**
   - Look for logs starting with `[AUTH]` and `[REGISTER]`
   - Expected sequence (SUCCESS):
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
     [REGISTER] Success! Account created
     ```

### Step 5: Identify Where It Fails

**If logs stop at "[AUTH] Creating Firebase auth user..."**

- ❌ Firebase Auth creation failing
- Possible errors: `auth/email-already-in-use`, `auth/invalid-email`, `auth/weak-password`
- Action: Check error message in console, try different email

**If logs stop at "[AUTH] Creating Firestore document for user..."**

- ✅ Firebase Auth works, ❌ Firestore write fails
- Possible errors: `permission-denied`, `PERMISSION_DENIED`
- Action: **This is the issue!** Firestore security rules are blocking writes
- Solution: Update security rules (see below)

**If no logs appear at all**

- ❌ AuthContext not loading properly
- Action: Hard refresh browser (Cmd+Shift+R on Mac, Ctrl+Shift+R on Windows)

### Step 6: Test Firestore Write Permission

1. **Navigate to Firebase Debug Screen**

   - After login, go to the "Debug" tab (last tab in navigation)
   - Click "Run Tests"

2. **Check Test Results**

   - ✅ "Firestore Write Permission: PASS" → Rules are correct
   - ❌ "Firestore Write Permission: FAIL" → Rules need updating

3. **If Firestore Write Permission FAILS**
   - Error message will show: `permission-denied` or similar
   - Confirm issue is security rules
   - Proceed to Step 7

### Step 7: Update Firestore Security Rules

1. **Open Firebase Console**

   - URL: https://console.firebase.google.com/project/tdelivery-71084/firestore/rules

2. **Replace Rules with:**

   ```
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       // Allow authenticated users to read/write their own user document
       match /users/{userId} {
         allow read, write: if request.auth.uid == userId;
       }

       // Allow authenticated users to read/write products
       match /products/{productId} {
         allow read: if request.auth != null;
         allow write: if request.auth != null;
       }

       // Allow authenticated users to read/write orders
       match /orders/{orderId} {
         allow read, write: if request.auth != null;
       }

       // Allow authenticated users to read/write suppliers
       match /suppliers/{supplierId} {
         allow read, write: if request.auth.uid == supplierId;
       }

       // Test collection (for debug testing)
       match /test/{doc=**} {
         allow read, write: if request.auth != null;
       }
     }
   }
   ```

3. **Click "Publish"**

4. **Go back to Debug Screen**
   - Click "Run Tests" again
   - "Firestore Write Permission" should now show ✅ PASS

### Step 8: Retry Registration

1. **Back to Register Screen**
2. **Try registration again with new email**
3. **Check console logs**
4. **Verify user appears in Firebase Console**

## Verification in Firebase Console

### Check if User was Created in Firebase Auth

1. Go to: https://console.firebase.google.com/project/tdelivery-71084/auth/users
2. Look for your test email in the list
3. Click to see user UID and creation time

### Check if User Profile was Created in Firestore

1. Go to: https://console.firebase.google.com/project/tdelivery-71084/firestore/data/users
2. Look for a document with the UID from step 1
3. Document should contain:
   ```
   {
     email: "test@example.com",
     name: "Test User",
     role: "customer",
     createdAt: <timestamp>
   }
   ```

If Firestore document exists → Issue is resolved ✅

If Firestore document missing → Security rules issue (update and retry)

## Common Error Messages & Solutions

| Error                       | Meaning                     | Solution                        |
| --------------------------- | --------------------------- | ------------------------------- |
| `auth/email-already-in-use` | Email already registered    | Use a different email address   |
| `auth/invalid-email`        | Email format incorrect      | Use format: `user@example.com`  |
| `auth/weak-password`        | Password < 6 chars          | Use password with 6+ characters |
| `permission-denied`         | Firestore rules block write | Update security rules (Step 7)  |
| `PERMISSION_DENIED`         | Same as above               | Update security rules (Step 7)  |
| Network timeout             | No connection to Firebase   | Check internet, restart app     |

## Debug Files Modified

### authService.ts

- Added console.log at each step of registerUser()
- Logs: `[AUTH] Starting registration...`, `[AUTH] Auth user created...`, etc.
- Logs error.code and error.message on failure

### RegisterScreen.tsx

- Added password length validation (min 6 chars)
- Added console.log before registration: `[REGISTER] Starting registration...`
- Better error messages via Alert

### FirebaseDebugScreen.tsx

- New debug screen with "Run Tests" button
- Tests: Firebase config, Auth, Firestore connection, write permission
- Located in Debug tab (visible after login)

## Next Steps After Fixing

1. ✅ Test login with registered account
2. ✅ Verify session persists (close/reopen browser)
3. ✅ Test creating products (as Supplier)
4. ✅ Test placing orders (as Customer)
5. ✅ Test accepting orders (as Courier)

## Need Help?

Check these files for detailed code:

- Registration flow: `src/screens/auth/RegisterScreen.tsx`
- Auth service: `src/services/authService.ts`
- Firebase config: `src/config/firebase.ts`
- Security rules reference: `FIREBASE_SECURITY_RULES.md`
