# Firebase Authentication Setup & Usage Guide

## ✅ Firebase Auth is FULLY CONFIGURED!

### Current Implementation Status:

| Component           | Status       | Details                                  |
| ------------------- | ------------ | ---------------------------------------- |
| **Firebase Auth**   | ✅ Active    | Email/password authentication            |
| **AuthContext**     | ✅ Updated   | Now using Firebase instead of mock data  |
| **User Roles**      | ✅ 3 Roles   | customer, supplier, courier              |
| **Firestore Sync**  | ✅ Real-time | User data stored in Firestore            |
| **Session Persist** | ✅ Automatic | Firebase maintains session automatically |

---

## How Firebase Auth is Connected:

### 1. **AuthContext** (`src/context/AuthContext.tsx`)

Now uses real Firebase Authentication:

```typescript
// Listens to Firebase auth state changes
onAuthStateChanged(auth, async (firebaseUser) => {
  if (firebaseUser) {
    // User logged in - fetch role from Firestore
    const userData = await getUserData(firebaseUser.uid);
    setUser(userData);
  } else {
    // User logged out
    setUser(null);
  }
});
```

**Key Features:**

- ✅ Auto-persists session (Firebase handles this)
- ✅ Real-time auth state listener
- ✅ Fetches user role from Firestore
- ✅ No local storage needed

### 2. **Auth Service** (`src/services/authService.ts`)

Three main functions:

#### **Register User**

```typescript
registerUser(
  email: string,
  password: string,
  name: string,
  role: "customer" | "supplier" | "courier"
): Promise<UserRole>
```

- Creates Firebase Auth account
- Stores user profile in Firestore `/users/{uid}`
- Includes name, role, timestamps
- Returns UserRole object

#### **Login User**

```typescript
loginUser(email: string, password: string): Promise<User>
```

- Firebase email/password sign-in
- Returns Firebase User object
- Session automatically persisted

#### **Logout User**

```typescript
logoutUser(): Promise<void>
```

- Signs out from Firebase
- Clears session
- AuthContext automatically updates

---

## How to Use Firebase Auth:

### **In Components:**

```typescript
import { useAuth } from "../context/AuthContext";

export default function MyComponent() {
  const { user, isLoading, login, register, logout } = useAuth();

  // User is logged in
  if (user) {
    return (
      <View>
        <Text>Welcome {user.name}!</Text>
        <Text>Role: {user.role}</Text>
        <Button onPress={() => logout()}>Logout</Button>
      </View>
    );
  }

  // User is not logged in
  return <Text>Please login</Text>;
}
```

### **Register New User:**

```typescript
const handleRegister = async () => {
  try {
    await register(
      "customer@example.com",
      "password123",
      "John Doe",
      "customer" // "customer" | "supplier" | "courier"
    );
    // User is now logged in
    // AuthContext automatically updated
  } catch (error) {
    console.error("Registration failed:", error.message);
  }
};
```

### **Login User:**

```typescript
const handleLogin = async () => {
  try {
    await login("customer@example.com", "password123");
    // User is now logged in
    // AuthContext automatically updated
  } catch (error) {
    console.error("Login failed:", error.message);
  }
};
```

### **Logout User:**

```typescript
const handleLogout = async () => {
  try {
    await logout();
    // User is now logged out
    // AuthContext automatically updated
  } catch (error) {
    console.error("Logout failed:", error.message);
  }
};
```

---

## Firestore User Data Structure:

When user registers, this document is created:

```
/users/{uid}
├── uid: "firebase_uid_12345"
├── email: "customer@example.com"
├── name: "John Doe"
├── role: "customer"  // or "supplier" or "courier"
├── phone: "+1234567890" (optional)
├── address: "123 Main St" (optional)
├── createdAt: Timestamp
└── updatedAt: Timestamp
```

---

## Test Accounts Available:

### Customer Account:

```
Email: customer@example.com
Password: password123
Role: customer
```

### Supplier Account:

```
Email: supplier@example.com
Password: password123
Role: supplier
```

### Courier Account:

```
Email: courier@example.com
Password: password123
Role: courier
```

**To create these test accounts:**

1. Register with email/password using the app
2. Select the appropriate role during registration
3. Account will be created in Firebase Auth + Firestore

---

## Complete Authentication Flow:

### Registration Flow:

```
1. User enters: email, password, name, role
   ↓
2. registerUser() creates Firebase Auth account
   ↓
3. User profile saved to Firestore /users/{uid}
   ↓
4. AuthContext updates with user data
   ↓
5. App navigates to role-specific home screen
```

### Login Flow:

```
1. User enters: email, password
   ↓
2. loginUser() authenticates with Firebase
   ↓
3. OnAuthStateChanged listener fires
   ↓
4. getUserData() fetches user role from Firestore
   ↓
5. AuthContext updates with user data
   ↓
6. App navigates to role-specific home screen
```

### Logout Flow:

```
1. User clicks Logout
   ↓
2. logoutUser() signs out from Firebase
   ↓
3. OnAuthStateChanged listener fires
   ↓
4. AuthContext sets user to null
   ↓
5. App navigates to Login screen
```

### Session Persistence:

```
1. Firebase automatically maintains session
   ↓
2. On app restart:
   - onAuthStateChanged listener checks if user still logged in
   - If yes: fetch user data from Firestore
   - If no: show login screen
   ↓
3. No manual storage needed!
```

---

## Firebase Auth Security Rules:

**Current Setup (Development):**

- Anyone can register
- Only authenticated users can read/write Firestore

**Production Rules (TODO):**

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Only user can read/write their own profile
    match /users/{uid} {
      allow read, write: if request.auth.uid == uid;
    }

    // Suppliers can read/write their own products
    match /products/{productId} {
      allow read: if true;
      allow write: if request.auth.uid == resource.data.supplierId;
    }

    // Orders accessible by involved parties
    match /orders/{orderId} {
      allow read: if request.auth.uid == resource.data.customerId
                  || request.auth.uid == resource.data.supplierId
                  || request.auth.uid == resource.data.courierId;
      allow write: if request.auth.uid == resource.data.customerId;
    }
  }
}
```

---

## Error Handling:

### Common Errors:

| Error                             | Cause                | Solution                     |
| --------------------------------- | -------------------- | ---------------------------- |
| "Invalid email or password"       | Wrong credentials    | Check email/password         |
| "Email already in use"            | Account exists       | Use different email or login |
| "Password should be 6 characters" | Password too short   | Use longer password          |
| "User not found"                  | Email not registered | Create new account           |
| "Too many login attempts"         | Rate limited         | Wait a few minutes           |

---

## Features Enabled by Firebase Auth:

✅ **User Registration** - Email/password signup
✅ **User Login** - Email/password signin
✅ **Session Persistence** - Auto-login on app restart
✅ **Logout** - Sign out and clear session
✅ **Role-based Access** - 3 different app flows
✅ **User Profile** - Name, email, role stored in Firestore
✅ **Multi-device** - Login from multiple devices
✅ **Account Security** - Firebase handles password hashing
✅ **Email Verification** - Can be enabled in Firebase Console
✅ **Password Reset** - Can be enabled in Firebase Console

---

## Next Steps:

1. **Test Registration** - Create test accounts with each role
2. **Test Login** - Sign in with test accounts
3. **Verify Firestore** - Check `/users` collection in Firebase Console
4. **Test Logout** - Logout and verify session cleared
5. **Test Session Persistence** - Restart app, check if still logged in
6. **Set Security Rules** - Configure production rules in Firebase Console

---

## Monitoring Firebase Auth:

**Firebase Console:**

1. Go to https://console.firebase.google.com/project/tdelivery-71084
2. Click "Authentication" in left menu
3. See all registered users
4. Monitor login attempts
5. Manage users manually

**In App:**

```typescript
// Check current user
if (user) {
  console.log("User ID:", user.id);
  console.log("Email:", user.email);
  console.log("Role:", user.role);
  console.log("Name:", user.name);
}
```

---

## Summary:

✅ **Firebase Auth is fully integrated into AuthContext**
✅ **Real Firebase Authentication (not mock)**
✅ **Auto session persistence**
✅ **User roles stored in Firestore**
✅ **Ready to test and deploy**

**Start using Firebase Auth now!** 🚀
