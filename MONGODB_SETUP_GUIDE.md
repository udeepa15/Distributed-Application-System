# MongoDB Setup and Deployment Guide

## Complete Setup Guide for MongoDB-Based System

This guide covers setting up and deploying the application with **MongoDB** for database and **Firebase** for authentication and storage only.

---

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [MongoDB Atlas Setup](#mongodb-atlas-setup)
3. [Firebase Setup (Auth & Storage)](#firebase-setup-auth--storage)
4. [Local Development Setup](#local-development-setup)
5. [Deploy to Production](#deploy-to-production)
6. [Create First Admin User](#create-first-admin-user)
7. [Testing](#testing)
8. [Troubleshooting](#troubleshooting)

---

## Prerequisites

### Required Software
- **Node.js** v18+ ([Download](https://nodejs.org/))
- **npm** v9+ (comes with Node.js)
- **Git** ([Download](https://git-scm.com/))

### Required Accounts
- **MongoDB Atlas** account (free tier available - [Sign up](https://www.mongodb.com/cloud/atlas/register))
- **Firebase** account ([Sign up](https://firebase.google.com/))
- **Vercel** account for frontend hosting ([Sign up](https://vercel.com/signup))

---

## MongoDB Atlas Setup

### Step 1: Create MongoDB Cluster

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Sign in or create account
3. Click **"Build a Database"**
4. Select **FREE** (M0) cluster
5. Choose cloud provider & region:
   - Provider: **AWS**
   - Region: **Asia Pacific (Singapore)** or closest to Sri Lanka
6. Cluster Name: `OfficeSystemCluster`
7. Click **"Create Cluster"**

Wait 3-5 minutes for cluster creation.

### Step 2: Create Database User

1. In left sidebar, click **"Database Access"**
2. Click **"Add New Database User"**
3. Select **"Password"** authentication
4. Username: `officeadmin`
5. Password: **Generate secure password** (save it!)
6. User Privileges: **"Read and write to any database"**
7. Click **"Add User"**

### Step 3: Whitelist IP Addresses

1. In left sidebar, click **"Network Access"**
2. Click **"Add IP Address"**
3. Select **"Allow Access from Anywhere"** (0.0.0.0/0)
   - For production, restrict to specific IPs
4. Click **"Confirm"**

### Step 4: Get Connection String

1. Go to **"Database"** in left sidebar
2. Click **"Connect"** on your cluster
3. Select **"Connect your application"**
4. Driver: **Node.js**
5. Version: **6.7 or later**
6. Copy the connection string:
   ```
   mongodb+srv://officeadmin:<password>@officesystemcluster.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```
7. Replace `<password>` with your actual password
8. Add database name: `/office_system` after `.net`
   ```
   mongodb+srv://officeadmin:yourpassword@officesystemcluster.xxxxx.mongodb.net/office_system?retryWrites=true&w=majority
   ```

**Save this connection string securely!**

### Step 5: Create Database and Collections

MongoDB will automatically create the database and collections when you first write data, but you can create them manually:

1. Click **"Browse Collections"**
2. Click **"Add My Own Data"**
3. Database name: `office_system`
4. Collection name: `users`
5. Click **"Create"**
6. Repeat to create collections: `offices`, `applications`

---

## Firebase Setup (Auth & Storage)

### Step 1: Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click **"Add project"**
3. Project name: `office-management-system`
4. Disable Google Analytics (optional)
5. Click **"Create project"**

### Step 2: Enable Authentication

1. In left sidebar, click **"Authentication"**
2. Click **"Get started"**
3. Click **"Email/Password"**
4. Enable **"Email/Password"**
5. Click **"Save"**

### Step 3: Enable Storage

1. In left sidebar, click **"Storage"**
2. Click **"Get started"**
3. Select **"Production mode"** (we have custom rules)
4. Select location: **asia-south1** (Mumbai) or closest to Sri Lanka
5. Click **"Done"**

### Step 4: Get Firebase Configuration

1. Click gear icon → **"Project settings"**
2. Scroll to **"Your apps"**
3. Click web icon `</>`
4. App nickname: `Office Management Web App`
5. Click **"Register app"**
6. Copy the `firebaseConfig` object:

```javascript
const firebaseConfig = {
  apiKey: "AIzaSyC...",
  authDomain: "office-management-system.firebaseapp.com",
  projectId: "office-management-system",
  storageBucket: "office-management-system.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abc..."
};
```

**Save this configuration!**

### Step 5: Deploy Storage Rules

1. In project root, verify `storage.rules` file exists
2. Initialize Firebase in project:
   ```bash
   npm install -g firebase-tools
   firebase login
   firebase init
   ```
3. Select:
   - **Functions**
   - **Storage**
4. Select existing project: `office-management-system`
5. Deploy storage rules:
   ```bash
   firebase deploy --only storage
   ```

---

## Local Development Setup

### Step 1: Clone and Install Dependencies

```bash
cd /path/to/Distributed-Application-System

# Install frontend dependencies
npm install

# Install Cloud Functions dependencies
cd functions
npm install
cd ..
```

### Step 2: Configure Environment Variables

Create `.env` file in project root:

```bash
cp .env.example .env
```

Edit `.env` and add your Firebase config:

```env
# Firebase Configuration (Authentication & Storage only)
VITE_FIREBASE_API_KEY=AIzaSyC...
VITE_FIREBASE_AUTH_DOMAIN=office-management-system.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=office-management-system
VITE_FIREBASE_STORAGE_BUCKET=office-management-system.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abc...
VITE_FIREBASE_MEASUREMENT_ID=G-XXXXXXXXX

# MongoDB Configuration (not used in frontend, only in Cloud Functions)
VITE_MONGODB_URI=mongodb+srv://officeadmin:yourpassword@officesystemcluster.xxxxx.mongodb.net/office_system?retryWrites=true&w=majority
```

### Step 3: Configure Firebase Functions

Set MongoDB URI for Cloud Functions:

```bash
firebase functions:config:set mongodb.uri="mongodb+srv://officeadmin:yourpassword@officesystemcluster.xxxxx.mongodb.net/office_system?retryWrites=true&w=majority"
```

Verify configuration:
```bash
firebase functions:config:get
```

### Step 4: Test Locally

Start the development server:

```bash
npm run dev
```

Open browser to: `http://localhost:5173`

---

## Deploy to Production

### Step 1: Deploy Cloud Functions

```bash
# Deploy functions to Firebase
firebase deploy --only functions
```

**Expected output:**
```
✓ functions[createOffice] Successful create operation
✓ functions[registerUser] Successful create operation
✓ functions[submitApplication] Successful create operation
✓ functions[approveByCentral] Successful create operation
✓ functions[approveByIssuer] Successful create operation
✓ functions[getUserProfile] Successful create operation
✓ functions[getOffices] Successful create operation
✓ functions[getApplications] Successful create operation
✓ functions[getStatistics] Successful create operation

Deploy complete!
```

This will deploy **9 Cloud Functions** (3 more than Firestore version for data fetching).

### Step 2: Deploy Storage Rules

```bash
firebase deploy --only storage
```

### Step 3: Deploy Frontend to Vercel

```bash
# Install Vercel CLI
npm install -g vercel

# Login to Vercel
vercel login

# Deploy
vercel
```

Follow prompts:
- Set up and deploy? **Yes**
- Which scope? **Your account**
- Link to existing project? **No**
- Project name? **office-management-system**
- In which directory? **./  **
- Override settings? **No**

### Step 4: Configure Vercel Environment Variables

In Vercel Dashboard:
1. Go to your project
2. Click **"Settings"** → **"Environment Variables"**
3. Add all variables from `.env`:
   - `VITE_FIREBASE_API_KEY`
   - `VITE_FIREBASE_AUTH_DOMAIN`
   - `VITE_FIREBASE_PROJECT_ID`
   - `VITE_FIREBASE_STORAGE_BUCKET`
   - `VITE_FIREBASE_MESSAGING_SENDER_ID`
   - `VITE_FIREBASE_APP_ID`

4. Redeploy:
   ```bash
   vercel --prod
   ```

### Step 5: Add Vercel Domain to Firebase

1. Go to Firebase Console → **Authentication** → **Settings**
2. Scroll to **"Authorized domains"**
3. Click **"Add domain"**
4. Add your Vercel domain: `yourapp.vercel.app`
5. Click **"Add"**

---

## Create First Admin User

You need to create the first admin user manually.

### Step 1: Create Firebase Auth User

1. Go to Firebase Console → **Authentication** → **Users**
2. Click **"Add user"**
3. Email: `admin@office.lk`
4. Password: `Admin@123` (or your secure password)
5. Click **"Add user"**
6. **Copy the User UID** (e.g., `kD8mN9pQr2S3tU4vW5x6Y7z8`)

### Step 2: Add User to MongoDB

Using MongoDB Atlas:

1. Go to MongoDB Atlas → **"Browse Collections"**
2. Select database: `office_system`
3. Select collection: `users`
4. Click **"Insert Document"**
5. Add document:

```json
{
  "uid": "kD8mN9pQr2S3tU4vW5x6Y7z8",
  "email": "admin@office.lk",
  "name": "System Administrator",
  "role": "admin",
  "officeId": null,
  "createdAt": {"$date": "2025-12-30T00:00:00.000Z"},
  "updatedAt": {"$date": "2025-12-30T00:00:00.000Z"}
}
```

Replace the UID with your actual Firebase UID!

6. Click **"Insert"**

### Alternative: Use MongoDB Compass

1. Download [MongoDB Compass](https://www.mongodb.com/products/compass)
2. Connect using your connection string
3. Navigate to `office_system.users`
4. Click **"Add Data"** → **"Insert Document"**
5. Add the same JSON as above

---

## Testing

### Test 1: Login as Admin

1. Go to your deployed app: `https://yourapp.vercel.app`
2. Login:
   - Email: `admin@office.lk`
   - Password: `Admin@123`
3. You should see the Admin Dashboard

### Test 2: Create Central Office

1. In Admin Dashboard
2. Find **"Create Office"** section
3. Fill in:
   - Office Name: `Colombo Central Office`
   - Office Type: `central`
   - District: `Colombo`
4. Click **"Create Office"**
5. Click **"Refresh"** to see the new office

### Test 3: Create Central User

1. In Admin Dashboard
2. Find **"Create User"** section
3. Fill in:
   - Email: `central@office.lk`
   - Password: `Central@123`
   - Name: `Central Office Manager`
   - Role: `central`
   - Office: Select `Colombo Central Office`
4. Click **"Create User"**

### Test 4: Test Central Login

1. Logout
2. Login as:
   - Email: `central@office.lk`
   - Password: `Central@123`
3. You should see Central Dashboard

### Test 5: Complete Workflow

1. As Central: Create Sub Office
2. As Admin: Create Sub Office User
3. As Sub: Submit Application
4. As Central: Approve Application
5. As Admin: Create Issuer Office and User
6. As Issuer: Issue ID

---

## Troubleshooting

### Error: "MongoDB URI not configured"

**Solution:**
```bash
firebase functions:config:set mongodb.uri="your_connection_string"
firebase deploy --only functions
```

### Error: "User not found"

**Cause:** User exists in Firebase Auth but not in MongoDB

**Solution:**
1. Check Firebase Auth for user UID
2. Add user document to MongoDB `users` collection with matching UID

### Error: "Permission denied"

**Cause:** User role not set correctly in MongoDB

**Solution:**
1. Check MongoDB `users` collection
2. Verify `role` field is one of: `admin`, `central`, `sub`, `issuer`

### Error: "Cannot connect to MongoDB"

**Causes:**
- Wrong connection string
- IP not whitelisted
- Invalid credentials

**Solution:**
1. Verify MongoDB connection string
2. Check Network Access in MongoDB Atlas
3. Verify database user credentials

### Error: "Function not found"

**Cause:** Cloud Functions not deployed

**Solution:**
```bash
firebase deploy --only functions
```

### Check Cloud Functions Logs

```bash
firebase functions:log
```

### Test MongoDB Connection

Create test file `test-mongo.js`:

```javascript
const { MongoClient } = require('mongodb');

const uri = "your_connection_string_here";
const client = new MongoClient(uri);

async function test() {
  try {
    await client.connect();
    console.log("✓ Connected to MongoDB!");
    
    const db = client.db('office_system');
    const users = await db.collection('users').find({}).toArray();
    console.log("Users:", users);
    
  } catch (error) {
    console.error("✗ Connection failed:", error);
  } finally {
    await client.close();
  }
}

test();
```

Run:
```bash
cd functions
node test-mongo.js
```

---

## Production Checklist

Before going live:

- [ ] MongoDB cluster created and running
- [ ] Database user created with strong password
- [ ] Network access configured (IP whitelisting)
- [ ] Firebase project created
- [ ] Firebase Authentication enabled
- [ ] Firebase Storage enabled and rules deployed
- [ ] Cloud Functions deployed (all 9 functions)
- [ ] Frontend deployed to Vercel
- [ ] Environment variables set in Vercel
- [ ] Vercel domain added to Firebase authorized domains
- [ ] Admin user created in both Firebase Auth and MongoDB
- [ ] Tested login as admin
- [ ] Tested creating office
- [ ] Tested creating user
- [ ] Tested complete application workflow
- [ ] Monitored Cloud Functions logs for errors
- [ ] Verified MongoDB connections in logs

---

## Key Differences from Firestore Version

### What Changed:
✅ Database: **MongoDB** (was Firestore)
✅ Authentication: **Firebase** (unchanged)
✅ Storage: **Firebase** (unchanged)
✅ Real-time updates: **Manual refresh** (was automatic)
✅ Data access: **Cloud Functions only** (was client-side)
✅ Security: **Server-side** (was Firestore rules)

### Cloud Functions Count:
- **Before:** 6 functions (createOffice, registerUser, submitApplication, approveByCentral, approveByIssuer, getUserProfile)
- **After:** 9 functions (added getOffices, getApplications, getStatistics)

### Removed Files:
- `firestore.rules` → Deprecated
- `firestore.indexes.json` → Deprecated

### New Files:
- `src/api.js` → API helper functions
- `MONGODB_MIGRATION.md` → Migration guide
- `DASHBOARD_UPDATE_PATTERN.js` → Update pattern reference

---

## Support and Resources

### MongoDB Resources:
- [MongoDB Atlas Docs](https://docs.atlas.mongodb.com/)
- [MongoDB Node.js Driver](https://www.mongodb.com/docs/drivers/node/current/)
- [MongoDB University](https://university.mongodb.com/) (Free courses)

### Firebase Resources:
- [Firebase Docs](https://firebase.google.com/docs)
- [Cloud Functions Guide](https://firebase.google.com/docs/functions)

### Get Help:
1. Check Cloud Functions logs: `firebase functions:log`
2. Check MongoDB Atlas Metrics
3. Check browser console for frontend errors
4. Review `MONGODB_MIGRATION.md` for migration details
5. Review `DASHBOARD_UPDATE_PATTERN.js` for frontend patterns

---

## Next Steps

After successful deployment:

1. **Create office structure:**
   - Create central offices for all districts
   - Create sub offices under each central
   - Create issuer offices

2. **Create users:**
   - Create admin users for management
   - Create central office managers
   - Create sub office operators
   - Create ID issuers

3. **Monitor and optimize:**
   - Monitor Cloud Functions execution time
   - Monitor MongoDB cluster metrics
   - Set up alerts for errors
   - Implement pagination if needed

4. **Consider enhancements:**
   - Add real-time updates with WebSocket
   - Implement caching layer (Redis)
   - Add search functionality
   - Add data export features

---

**Congratulations!** Your MongoDB-based office management system is now deployed and ready to use! 🎉
