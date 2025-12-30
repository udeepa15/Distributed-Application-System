# Distributed Office Application Management System

A production-ready distributed office management system built with React, MongoDB, and Firebase.

## 🏗️ Architecture

- **Frontend**: React (Vite) + Tailwind CSS
- **Backend**: Firebase Cloud Functions (Node.js 18)
- **Database**: MongoDB Atlas (NoSQL)
- **Authentication**: Firebase Authentication
- **Storage**: Firebase Storage
- **Hosting**: Vercel (Frontend), Firebase (Backend)

## 🔐 User Roles & Permissions

### 1. Admin (Super User)
- Create Central Offices, Sub Offices, and ID Issuer offices
- Register users for any role
- Full system access

### 2. Central Office
- Create Sub Offices under their jurisdiction
- Receive and review applications from Sub Offices
- Approve/reject applications
- Forward approved applications to ID Issuers

### 3. Sub Office
- Create and submit applications
- Upload applicant photos
- Track application status

### 4. ID Issuer
- Receive centrally-approved applications
- Final approval and ID issuance
- Reject applications if needed

## 📊 System Workflow

```
Sub Office → Creates Application → Uploads Photo
                ↓
Central Office → Reviews Application → Approves/Rejects
                ↓
ID Issuer → Final Review → Issues ID
```

## 🗂️ Database Schema (MongoDB)

### Collections

#### users
```javascript
{
  _id: ObjectId,                    // MongoDB ID
  uid: String,                      // Firebase Auth UID
  name: String,
  email: String,
  role: String,                     // 'admin' | 'central' | 'sub' | 'issuer'
  officeId: String | null,          // Reference to offices._id
  createdAt: Date,
  updatedAt: Date
}
// Indexes: uid (unique), email (unique)
```

#### offices
```javascript
{
  _id: ObjectId,                    // MongoDB ID
  name: String,
  type: String,                     // 'central' | 'sub' | 'issuer'
  district: String | null,          // For central offices
  parentOfficeId: String | null,    // Reference to parent office _id
  createdBy: String,                // User UID
  createdAt: Date,
  updatedAt: Date
}
// Indexes: type, parentOfficeId
```

#### applications
```javascript
{
  _id: ObjectId,                    // MongoDB ID
  applicantName: String,
  nic: String,
  address: String,
  photoURL: String,                 // Firebase Storage URL
  parentNIC: String | null,
  parentName: String | null,
  status: String,                   // 'pending' | 'centralApproved' | 'issued' | 'rejected'
  subOfficeId: String,              // Office _id reference
  centralOfficeId: String,          // Office _id reference
  issuerOfficeId: String | null,    // Office _id reference
  submittedBy: String,              // User UID
  centralApprovedBy: String | null, // User UID
  centralApprovedAt: Date | null,
  issuerApprovedBy: String | null,  // User UID
  issuerApprovedAt: Date | null,
  rejectionReason: String | null,
  createdAt: Date,
  updatedAt: Date
}
// Indexes: subOfficeId, centralOfficeId, issuerOfficeId, status
```

## 🚀 Deployment Guide

### Prerequisites

1. Node.js (v18 or higher)
2. Firebase CLI
3. Vercel CLI (optional)
4. A Firebase project
5. A Vercel account

### Step 1: MongoDB Atlas Setup

1. **Create MongoDB Atlas Account**
   - Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
   - Sign up for free account
   - Create a new cluster (M0 Free Tier)

2. **Configure Database Access**
   - Go to Database Access → Add New Database User
   - Create username and password (save these!)
   - Grant "Read and write to any database" role

3. **Configure Network Access**
   - Go to Network Access → Add IP Address
   - For development: Add `0.0.0.0/0` (allow from anywhere)
   - For production: Add specific IP addresses

4. **Get Connection String**
   - Go to Clusters → Connect → Connect your application
   - Select Driver: Node.js, Version: 5.5 or later
   - Copy the connection string
   - Replace `<password>` with your database user password
   - Replace `<dbname>` with `office_system`
   
   Example: `mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/office_system?retryWrites=true&w=majority`

5. **Create Database and Collections**
   - Go to Clusters → Browse Collections
   - Create Database: `office_system`
   - Collections will be created automatically by the application

### Step 2: Firebase Setup

1. **Create a Firebase Project**
   ```bash
   # Install Firebase CLI if not already installed
   npm install -g firebase-tools
   
   # Login to Firebase
   firebase login
   ```

2. **Initialize Firebase (if not already done)**
   ```bash
   firebase init
   # Select:
   # - Functions
   # - Storage
   # (DO NOT select Firestore - we're using MongoDB)
   ```

3. **Update Firebase Project ID**
   
   Edit `.firebaserc`:
   ```json
   {
     "projects": {
       "default": "your-actual-project-id"
     }
   }
   ```

4. **Get Firebase Configuration**
   
   Go to Firebase Console → Project Settings → Your apps → Web app
   
   Copy the config values and create `.env` file:
   ```bash
   cp .env.example .env
   ```
   
   Fill in your Firebase configuration in `.env`:
   ```
   VITE_FIREBASE_API_KEY=your_api_key
   VITE_FIREBASE_AUTH_DOMAIN=your_project_id.firebaseapp.com
   VITE_FIREBASE_PROJECT_ID=your_project_id
   VITE_FIREBASE_STORAGE_BUCKET=your_project_id.appspot.com
   VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
   VITE_FIREBASE_APP_ID=your_app_id
   VITE_FIREBASE_MEASUREMENT_ID=your_measurement_id
   VITE_MONGODB_URI=your_mongodb_connection_string
   ```

5. **Configure MongoDB URI in Firebase Functions**
   ```bash
   # Set MongoDB connection string for Cloud Functions
   firebase functions:config:set mongodb.uri="mongodb+srv://username:password@cluster.mongodb.net/office_system"
   
   # Verify configuration
   firebase functions:config:get
   ```

6. **Enable Firebase Services**
   
   **Authentication:**
   - Go to Firebase Console → Authentication
   - Click "Get Started"
   - Enable "Email/Password" provider
   
   **Storage:**
   - Go to Firebase Console → Storage
   - Click "Get Started"
   - Start in production mode (we have custom rules)
   - Choose a location (closest to Sri Lanka: asia-south1)

7. **Deploy Storage Rules**
   ```bash
   firebase deploy --only storage
   ```

8. **Deploy Cloud Functions**
   ```bash
   cd functions
   npm install
   cd ..
   firebase deploy --only functions
   ```

### Step 3: Create First Admin User

Since user registration requires an admin, you need to create the first admin manually:

1. **Create User in Firebase Authentication**:
   - Go to Firebase Console → Authentication → Users
   - Click "Add user"
   - Enter email: `admin@office.lk` (or your preferred email)
   - Enter password: `Admin@123` (or your secure password)
   - Click "Add user"
   - **Copy the generated UID** (you'll need this)

2. **Add User Document in MongoDB**:
   
   **Option A: Via MongoDB Atlas Console**
   - Go to MongoDB Atlas → Clusters → Browse Collections
   - Database: `office_system`
   - Collection: `users` (create if it doesn't exist)
   - Click "Insert Document"
   - Switch to JSON view and paste:
     ```json
     {
       "uid": "PASTE_THE_UID_FROM_FIREBASE_HERE",
       "email": "admin@office.lk",
       "name": "System Administrator",
       "r4le": "admin",
       "officeId": null,
       "createdAt": {"$date": "2025-12-30T00:00:00.000Z"},
       "updatedAt": {"$date": "2025-12-30T00:00:00.000Z"}
     }
     ```
   - Click "Insert"
   
   **Option B: Via MongoDB Shell**
   ```javascript
   // Connect to your cluster in MongoDB Atlas
   use office_system
   
   db.users.insertOne({
     uid: "PASTE_THE_UID_FROM_FIREBASE_HERE",
     email: "admin@office.lk",
     name: "System Administrator",
     role: "admin",
     officeId: null,
     createdAt: new Date(),
     updatedAt: new Date()
   })
   ```

### Step 3: Frontend Deployment (Vercel)

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Test Locally**
   ```bash
   npm run dev
   ```
   Visit `http://localhost:3000` to test

3. **Build for Production**
   ```bash
   npm run build
   ```

4. **Deploy to Vercel**

   **Option A: Using Vercel CLI**
   ```bash
   # Install Vercel CLI
   npm install -g vercel
   
   # Depl5y
   vercel
   
   # For production
   vercel --prod
   ```

   **Option B: Using Vercel Dashboard**
   - Go to [vercel.com](https://vercel.com)
   - Click "Import Project"
   - Import from Git repository
   - Configure:
     - Framework Preset: Vite
     - Build Command: `npm run build`
     - Output Directory: `dist`
   - Add Environment Variables (all VITE_* variables from .env)
   - Deploy

5. **Configure Environment Variables in Vercel**
   
   In Vercel Dashboard → Your Project → Settings → Environment Variables:
   - Add all variables from your `.env` file
   - Make sure they're available for Production, Preview, and Development

### Step 4: Post-Deployment Setup

1. **Update Firebase Authentication Domain**
   - Go to Firebase Console → Authentication → Settings
   - Add your Vercel domain to Authorized domains

2. **Test the Application**
   - Visit your Vercel URL
   - Login with the admin account you created
   - Create offices and users

## 🧪 Testing & Sample Data

### Test Data Creation

After logging in as admin:

1. **Create Central Office**
   - Name: "Central Office Colombo"
   - Type: Central

2. **Create Sub Office**
   - Name: "Sub Office Kandy"
   - Type: Sub
   - Parent: Central Office Colombo

3. **Create ID Issuer**
   - Name: "National ID Issuer"
   - Type: Issuer

4. **Register Users**
   - Central Office User:
     - Email: central@example.com
     - Role: Central
     - Office: Central Office Colombo
   
   - Sub Office User:
     - Email: sub@example.com
     - Role: Sub
     - Office: Sub Office Kandy
   
   - Issuer User:
     - Email: issuer@example.com
     - Role: Issuer
     - Office: National ID Issuer

5. **Test Application Flow**
   - Login as Sub Office user
   - Create an application
   - Login as Central Office user
   - Approve and forward to issuer
   - Login as Issuer user
   - Issue ID

## 🔒 Security Features

### MongoDB + Cloud Functions Security
- **No client database access**: MongoDB only accessible from Cloud Functions
- **Server-side authorization**: All queries validated in Cloud Functions
- **Role-based access control**: Enforced at function level
- **Office-based data isolation**: Queries filtered by office hierarchy
- **JWT token validation**: Firebase Auth tokens verified on every request

### NIC Validation
- Supports old format: 9 digits + V/X (e.g., 123456789V)
- Supports new format: 12 digits (e.g., 199912345678)
- Validated both client-side and server-side

### Photo Upload
- Maximum size: 5MB
- Image files only
- Stored in Firebase Storage with proper security rules

## 📱 Features

### Admin Dashboard
- Create offices (Central, Sub, Issuer)
- Register users with roles
- View all offices
- System statistics

### Central Office Dashboard
- Create sub offices
- Review applications from sub offices
- Approve/reject applications
- Forward to ID issuers
- Track statistics

### Sub Office Dashboard
- Create applications
- Upload applicant photos
- Track application status
- View submission history

### Issuer Dashboard
- Review centrally-approved applications
- Issue IDs
- Reject if needed
- Track issued IDs

## 🛠️ Development


1. **Set up environment variables**
   ```bash
   cp .env.example .env
   # Fill in your Firebase and MongoDB credentials
   ```

2. **Install dependencies**
   ```bash
   npm install
   cd functions
   npm install
   cd ..
   ```

3. **Set MongoDB URI for local functions**
   ```bash
   # Create .env file in functions folder
   echo "MONGODB_URI=your_mongodb_connection_str (MongoDB)
│   └── package.json       # Includes mongodb dependency
├── src/
│   ├── api.js             # API helper functions
│   ├── components/        # React components
│   │   ├── Navbar.jsx
│   │   └── ProtectedRoute.jsx
│   ├── contexts/          # React contexts
│   │   └── AuthContext.jsx
│   ├── pages/             # Page components
│   │   ├── Login.jsx
│   │   ├── AdminDashboard.jsx
│   │   ├── CentralDashboard.jsx
│   │   ├── SubDashboard.jsx
│   │   └── IssuerDashboard.jsx
│   ├── App.jsx            # Main app component
│   ├── firebase.js        # Firebase configuration (Auth & Storage only)
│   ├── index.css          # Global styles
│   └── main.jsx           # App entry point
```

**Note:** Firestore emulator is not needed as we use MongoDB.
```

### Project Structure

```
├── functions/              # Firebase Cloud Functions
│   ├── index.js           # All cloud functions
│   └── package.json
├── src/
# Firebase (Authentication & Storage)
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
VITE_FIREBASE_MEASUREMENT_ID=

# MongoDB
VITE_MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/office_system
```

**ForMongoDB connection fails**
   - Verify connection string is correct
   - Check MongoDB Atlas network access (whitelist IPs)
   - Ensure database user has correct permissions
   - Test connection: `firebase functions:config:get`

2. **Functions not working**
   - Make sure functions are deployed: `firebase deploy --only functions`
   - Check function logs: `firebase functions:log`
   - Verify MongoDB URI is set: `firebase functions:config:get`

3. **"User not found" error**
   - Check user exists in Firebase Authentication
   - Verify user document exists in MongoDB `users` collection
   - Ensure `uid` matches between Firebase Auth and MongoDB

4. **Permission Denied errors**
   - Check user has correct `role` in MongoDB users collection
   - Verify `officeId` is correct
   - Check Cloud Function authorization logic

5. **Photo upload fails**
   - Verify Storage rules are deployed
   - Check file size (max 5MB)
   - Ensure file is an image
   - Verify user is authenticated

6. **Data not loading**
   - Check Cloud Functions are deployed
   - Verify MongoDB connection is working
   - Check browser console for errors
   - Use "Refresh" button to manually reload data

7. **Build errors**
   - Clear node_modules and reinstall: `rm -rf node_modules && npm install`
   - For functions: `cd functions && rm -rf node_modules && npm install`
   - Clear cache: `npm run build -- --force`

### Check Logs

```bash
# Cloud Functions logs
firebase functions:log

# Specific function logs
firebase functions:log --only createOffice

# MongoDB connection test (in functions folder)
node -e "const {MongoClient}=require('mongodb');new MongoClient(process.env.MONGODB_URI||'YOUR_URI').connect().then(()=>console.log('✓ Connected')).catch(console.error)"
``
```

## 📝 Environment Variables

Required environment variables:

```env
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
VITE_FIREBASE_MEASUREMENT_ID=
```

## 🔧 Troubleshooting

### Common Issues

1. **Functions not working**
   - Make sure functions are deployed: `firebase deploy --only functions`
   - Check function logs: `firebase functions:log`

2. **Permission Denied errors**
   - Verify Firestore rules are deployed
   - Check user has correct role in Firestore
   - Ensure user's officeId matches expected office

3. **Photo upload fails**
   - Verify Storage rules are deployed
   - Check file size (max 5MB)
   - Ensure file is an image

4. **Build errors**
   - Clear node_modules and reinstall: `rm -rf node_modules && npm install`
   - Clear cache: `npm run build -- --force`

## 📄 License

This project is proprietary and confidential.

## 👥 Support

For support, please contact the system administrator.

---

**Built with ❤️ for Sri Lanka Office Management**
