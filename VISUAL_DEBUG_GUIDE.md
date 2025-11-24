# Visual Debugging Guide: Registration Issue

## 🔍 Problem Diagnosis Flowchart

```
USER REGISTRATION FAILS
         ↓
    [DO THIS]
         ↓
Open Browser DevTools (F12)
         ↓
Click "Register"
         ↓
Check Console for logs ↙️ See chart below
```

## 📊 Console Log Interpretation

### ✅ SUCCESS - User Registered (See this output)

```
[REGISTER] Starting registration...
         ↓
[AUTH] Starting registration for: user@example.com
         ↓
[AUTH] Creating Firebase auth user...
         ↓
[AUTH] Auth user created with UID: aBcDeFgHiJkLmNoPqRsT
         ↓
[AUTH] Updating profile with name: User Name
         ↓
[AUTH] Profile updated
         ↓
[AUTH] Creating Firestore document for user...
         ↓
[AUTH] Writing to Firestore: {...}
         ↓
[AUTH] Firestore document created successfully ⭐ KEY LOG
         ↓
Alert: "Success! Account created"
         ↓
✅ REGISTRATION WORKS!
```

### ❌ FAILURE - Permission Denied (See this output)

```
[REGISTER] Starting registration...
         ↓
[AUTH] Starting registration for: user@example.com
         ↓
[AUTH] Creating Firebase auth user...
         ↓
[AUTH] Auth user created with UID: aBcDeFgHiJkLmNoPqRsT
         ↓
[AUTH] Updating profile with name: User Name
         ↓
[AUTH] Profile updated
         ↓
[AUTH] Creating Firestore document for user...
         ↓
[AUTH] Writing to Firestore: {...}
         ↓
❌ [AUTH] Registration error: Error: Missing or insufficient permissions
         ↓
[AUTH] Error code: permission-denied
         ↓
Alert: "Registration Failed: Missing or insufficient permissions"
         ↓
🔧 FIX: Update Firestore security rules
```

## 🎯 Decision Tree

```
                    REGISTRATION ATTEMPT
                            ↓
                    Check Console Logs
                            ↓
                ┌───────────────────────┐
                ↓                       ↓
    "[AUTH] Auth user created"    No [AUTH] logs at all
            ↓                            ↓
    Check next log         → Hard refresh (Cmd+Shift+R)
            ↓                 → Check internet connection
    ┌───────────────────────────────────────┐
    ↓                                       ↓
"Firestore created"              "permission-denied"
            ↓                            ↓
    ✅ SUCCESS                      ❌ RULES ISSUE
    User saved!                  Update security rules
    Try to login                 at Firebase Console
            ↓                            ↓
    Check Firebase           Go to Firestore Rules
    Console for docs        Replace with provided rules
    /users/{uid}            Click Publish
                            Wait 60 seconds
                            Try again
```

## 🔐 Firestore Rules Status Check

### How to Verify Rules Are Correct

```
Browser Console Shows     Firestore Rules Status
─────────────────────────────────────────────────────
"permission-denied"        ❌ WRONG (too restrictive)
                            Action: UPDATE RULES

"Firestore document        ✅ CORRECT (allows writes)
 created successfully"      No action needed
```

### Quick Rule Check in Firebase Console

```
Firebase Console
       ↓
Firestore → Rules
       ↓
Look for this section:
       ↓
┌─────────────────────────────────┐
│ match /users/{userId} {         │
│   allow read, write:            │
│   if request.auth.uid ==        │
│      userId;                    │
│ }                               │
└─────────────────────────────────┘
       ↓
✅ If you see this → RULES ARE CORRECT
❌ If you see "allow read, write: if false;"
    → RULES ARE WRONG (update them)
```

## 🧪 Debug Screen Test Results

### Access Debug Screen

```
After Login
    ↓
Look at Tab Bar (bottom)
    ↓
Scroll right to "Debug" tab
    ↓
Click "Debug" tab
    ↓
Click "Run Tests" button
    ↓
View Results
```

### Interpret Results

```
TEST RESULTS
───────────────────────────────────────
✅ Firebase Config: PASS              → All good
✅ Firebase Auth: PASS                → All good
✅ Firestore Connection: PASS         → All good
❌ Firestore Write Permission: FAIL   → FIX RULES!
   Error: permission-denied
✅ Environment Variables: PASS        → All good

Action: If write permission fails
        → Update security rules
        → Run tests again
```

## 📋 Step-by-Step Verification

### 1. Check Browser Console

```
[Step 1] Open App at http://localhost:8082
         ↓
[Step 2] Press F12 (or Cmd+Option+I on Mac)
         ↓
[Step 3] Go to "Console" tab
         ↓
[Step 4] Click "Register" button
         ↓
[Step 5] Check console output (see patterns above)
```

### 2. Check Firebase Auth Console

```
[Step 1] Go to Firebase Console
         https://console.firebase.google.com

[Step 2] Select project: tdelivery-71084
         ↓
[Step 3] Go to: Authentication → Users
         ↓
[Step 4] Look for your test email
         ↓
✅ If you see it → Auth user was created
❌ If missing → Problem before Firestore
```

### 3. Check Firestore Console

```
[Step 1] Go to Firebase Console
         https://console.firebase.google.com

[Step 2] Select project: tdelivery-71084
         ↓
[Step 3] Go to: Firestore Database → Data
         ↓
[Step 4] Click on "users" collection
         ↓
[Step 5] Look for document matching UID from step 2
         ↓
✅ If you see it → Registration complete!
   Document should have:
   - email: "your@email.com"
   - name: "Your Name"
   - role: "customer"
   - createdAt: <timestamp>

❌ If missing → Firestore write failed
   Likely cause: Security rules too restrictive
```

## 🔧 Rule Fix Process

### Visual Step-by-Step

```
STEP 1: Go to Firebase Console
   └─→ https://console.firebase.google.com

STEP 2: Select Project
   └─→ Click "tdelivery-71084"

STEP 3: Navigate to Firestore Rules
   └─→ Left menu: Firestore Database
       └─→ Rules tab (top)

STEP 4: Clear Existing Rules
   └─→ Select all text (Ctrl+A)
       └─→ Delete

STEP 5: Paste New Rules
   └─→ Copy from FIREBASE_SECURITY_RULES.md
       └─→ Paste into Rules editor

STEP 6: Verify Syntax
   └─→ Look for error indicators (red lines)
       └─→ Should see: "No issues" message

STEP 7: Publish Rules
   └─→ Click "Publish" button
       └─→ Confirm dialog appears
       └─→ Click "Publish"

STEP 8: Wait for Deployment
   └─→ ⏳ 30-60 seconds
       └─→ You'll see: "✓ Rules updated"

STEP 9: Go Back to App
   └─→ http://localhost:8082
       └─→ Hard refresh (Cmd+Shift+R)
       └─→ Try registration again

STEP 10: Check Console
   └─→ Should now see success logs ✅
```

## 📲 Error Messages Guide

### Permission Denied

**You See This:**

```
[AUTH] Registration error: Error: Missing or insufficient permissions
[AUTH] Error code: permission-denied
```

**What It Means:**
Firestore security rules blocked the write operation

**How To Fix:**

1. Go to Firebase Console → Firestore → Rules
2. Replace with rules from FIREBASE_SECURITY_RULES.md
3. Click Publish
4. Refresh browser and try again

### Email Already In Use

**You See This:**

```
[AUTH] Registration error: Error: The email address is already in use
[AUTH] Error code: auth/email-already-in-use
```

**What It Means:**
This email was already used to create an account

**How To Fix:**
Use a different email:

- `test+1@example.com`
- `test+2@example.com`
- `myemail+12345@example.com`

### Weak Password

**You See This:**

```
[AUTH] Registration error: Error: Password should be at least 6 characters
[AUTH] Error code: auth/weak-password
```

**What It Means:**
Password is less than 6 characters

**How To Fix:**
Use password with 6+ characters:

- ✅ `TestPassword123`
- ✅ `MySecurePass99`
- ❌ `pass` (only 4 chars)

### Invalid Email

**You See This:**

```
[AUTH] Registration error: Error: The email address is badly formatted
[AUTH] Error code: auth/invalid-email
```

**What It Means:**
Email format is incorrect

**How To Fix:**
Use valid email format:

- ✅ `user@example.com`
- ✅ `test.user@domain.co.uk`
- ❌ `userexample.com` (missing @)
- ❌ `user@` (missing domain)

## ✅ Success Confirmation Checklist

```
After attempting registration, confirm:

□ Console shows [AUTH] logs (good network)
□ "[AUTH] Auth user created" appears (Auth works)
□ "[AUTH] Firestore created successfully" appears (Rules work)
□ User appears in Firebase Auth Console
□ User document appears in Firestore /users
□ No red error lines in browser console
□ Login works with registered email
□ Session persists after page refresh

If all boxes checked ✅ → REGISTRATION FIXED!
If any box unchecked ❌ → Use decision tree above
```

## 🎓 Learning Resources

**Understanding the Flow:**

1. User clicks Register
2. RegisterScreen validates input
3. AuthContext calls registerUser() from authService
4. authService creates Firebase Auth user
5. authService writes user document to Firestore
6. Firestore security rules evaluate the write
7. If allowed: ✅ document is saved
8. If denied: ❌ error returned

**Key Point:**
Security rules run on Firebase servers, not in your browser. They validate every read/write request before allowing it.

**Default Firestore Rules:**

```
// Default: DENY EVERYTHING
allow read, write: if false;
```

**Our Rules:**

```
// Allow authenticated users to write their own user doc
match /users/{userId} {
  allow read, write: if request.auth.uid == userId;
}
```

The second one allows writes, so registration succeeds!

---

**Questions? Check:**

- QUICK_START_FIX.md for fast solution
- REGISTRATION_DEBUG_GUIDE.md for detailed walkthrough
- Browser console (F12) for error messages
- Firebase Console for data verification
