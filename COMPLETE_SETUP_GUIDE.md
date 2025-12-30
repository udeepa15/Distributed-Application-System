# Complete Setup and Deployment Guide
## Distributed Office Application Management System

**One comprehensive guide from installation to production deployment**

---

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Step 1: Clone and Install](#step-1-clone-and-install)
3. [Step 2: Firebase Project Setup](#step-2-firebase-project-setup)
4. [Step 3: Configure Environment Variables](#step-3-configure-environment-variables)
5. [Step 4: Deploy Cloud Functions](#step-4-deploy-cloud-functions)
6. [Step 5: Deploy Firestore Rules](#step-5-deploy-firestore-rules)
7. [Step 6: Create Admin User](#step-6-create-admin-user)
8. [Step 7: Test Locally](#step-7-test-locally)
9. [Step 8: Deploy Frontend to Vercel](#step-8-deploy-frontend-to-vercel)
10. [Step 9: Verification](#step-9-verification)
11. [Troubleshooting](#troubleshooting)

---

## Prerequisites

Before you begin, ensure you have the following installed:

### Required Software

- **Node.js** (v18 or higher)
  ```bash
  node --version  # Should be v18.0.0 or higher
  ```

- **npm** (v9 or higher)
  ```bash
  npm --version   # Should be 9.0.0 or higher
  ```

- **Git**
  ```bash
  git --version   # Any recent version
  ```

### Required Accounts

1. **Firebase Account** (free tier is sufficient)
   - Go to https://firebase.google.com/
   - Sign in with your Google account

2. **Vercel Account** (free tier is sufficient)
   - Go to https://vercel.com/
   - Sign up with GitHub/GitLab/Bitbucket or Email

### Optional but Recommended

- **Firebase CLI** (will be installed automatically)
- **Git repository** (GitHub, GitLab, or Bitbucket)

---

## Step 1: Clone and Install

### 1.1 Navigate to Your Projects Directory

```bash
cd ~/Desktop/projects
# Or wherever you want to store the project
```

### 1.2 Navigate to the Project

```bash
cd Distributed-Application-System
```

### 1.3 Run the Automated Setup Script

```bash
chmod +x setup.sh
./setup.sh
```

This script will:
- Install all frontend dependencies
- Install all Cloud Functions dependencies
- Install Firebase CLI tools
- Set up the project structure

**Expected Output:**
```
✓ Installing frontend dependencies...
✓ Installing Cloud Functions dependencies...
✓ Installing Firebase CLI...
✓ Setup complete!
```

### 1.4 Verify Installation

```bash
# Check frontend dependencies
npm list --depth=0

# Check functions dependencies
cd functions
npm list --depth=0
cd ..

# Check Firebase CLI
npx firebase --version
```

---

## Step 2: Firebase Project Setup

### 2.1 Login to Firebase

```bash
npx firebase login
```

This will:
1. Open your browser
2. Ask you to sign in with Google
3. Request permissions
4. Return to the terminal with success message

### 2.2 Create a New Firebase Project

**Option A: Using Firebase Console (Recommended for First-Time Users)**

1. Go to https://console.firebase.google.com/
2. Click **"Add project"**
3. Enter project name: `office-app-system` (or your preferred name)
4. Click **Continue**
5. Disable Google Analytics (optional, you can enable it later)
6. Click **Create project**
7. Wait for project creation (takes 30-60 seconds)
8. Click **Continue**

**Option B: Using Firebase CLI**

```bash
# This creates a project interactively
npx firebase projects:create
```

### 2.3 Initialize Firebase in Your Project

```bash
npx firebase init
```

**Follow these prompts carefully:**

```
? Which Firebase features do you want to set up?
  ◉ Firestore
  ◉ Functions
  ◉ Storage
  (Use arrow keys and space to select, Enter to confirm)

? Please select an option:
  ❯ Use an existing project
  
? Select a default Firebase project:
  ❯ office-app-system (or your project name)

? What file should be used for Firestore Rules?
  ❯ firestore.rules (already created)

? What file should be used for Firestore indexes?
  ❯ firestore.indexes.json (already created)

? What language would you like to use to write Cloud Functions?
  ❯ JavaScript

? Do you want to use ESLint?
  ❯ Yes

? File functions/package.json already exists. Overwrite?
  ❯ No

? File functions/index.js already exists. Overwrite?
  ❯ No

? File functions/.eslintrc.js already exists. Overwrite?
  ❯ No

? Do you want to install dependencies with npm now?
  ❯ Yes

? What file should be used for Storage Rules?
  ❯ storage.rules (already created)
```

### 2.4 Enable Firebase Services

#### Enable Authentication

1. Go to https://console.firebase.google.com/
2. Select your project
3. Click **"Authentication"** in left sidebar
4. Click **"Get started"**
5. Click **"Email/Password"** under "Sign-in providers"
6. Enable **"Email/Password"**
7. Click **"Save"**

#### Enable Firestore Database

1. Click **"Firestore Database"** in left sidebar
2. Click **"Create database"**
3. Select **"Start in production mode"** (we have custom rules)
4. Choose location: `asia-south1` (Mumbai) or closest to Sri Lanka
5. Click **"Enable"**

#### Enable Cloud Storage

1. Click **"Storage"** in left sidebar
2. Click **"Get started"**
3. Select **"Start in production mode"** (we have custom rules)
4. Use same location as Firestore
5. Click **"Done"**

### 2.5 Get Firebase Configuration

1. Go to **Project Settings** (gear icon in left sidebar)
2. Scroll down to **"Your apps"**
3. Click the **Web icon** (`</>`)
4. Register app with nickname: `Office App Frontend`
5. **DO NOT** check "Also set up Firebase Hosting"
6. Click **"Register app"**
7. Copy the **firebaseConfig** object (you'll need this in Step 3)
8. Click **"Continue to console"**

**Example config (yours will be different):**
```javascript
const firebaseConfig = {
  apiKey: "AIzaSyC...",
  authDomain: "office-app-system.firebaseapp.com",
  projectId: "office-app-system",
  storageBucket: "office-app-system.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abcdef123456"
};
```

---

## Step 3: Configure Environment Variables

### 3.1 Create Frontend Environment File

```bash
cp .env.example .env
```

### 3.2 Edit .env File

Open `.env` in your text editor and add your Firebase configuration:

```bash
nano .env
# Or use: code .env (VS Code), vim .env, etc.
```

**Fill in your values:**

```env
# Firebase Configuration
VITE_FIREBASE_API_KEY=AIzaSyC...
VITE_FIREBASE_AUTH_DOMAIN=office-app-system.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=office-app-system
VITE_FIREBASE_STORAGE_BUCKET=office-app-system.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abcdef123456
```

**Important Notes:**
- Replace ALL values with your actual Firebase config
- Keep the `VITE_` prefix (required by Vite)
- No quotes needed around values
- No spaces around `=`
- Save the file

### 3.3 Verify Environment Configuration

```bash
cat .env
```

Make sure all values are filled in correctly.

---

## Step 4: Deploy Cloud Functions

### 4.1 Navigate to Functions Directory

```bash
cd functions
```

### 4.2 Verify Functions Code

```bash
cat index.js | head -20
```

You should see the Cloud Functions code with imports.

### 4.3 Install Functions Dependencies (if not already done)

```bash
npm install
```

### 4.4 Deploy Functions

```bash
cd ..  # Back to project root
npx firebase deploy --only functions
```

**Expected Output:**
```
=== Deploying to 'office-app-system'...

i  deploying functions
i  functions: ensuring required API cloudfunctions.googleapis.com is enabled...
i  functions: ensuring required API cloudbuild.googleapis.com is enabled...
✓  functions: required API cloudfunctions.googleapis.com is enabled
✓  functions: required API cloudbuild.googleapis.com is enabled
i  functions: preparing functions directory for uploading...
i  functions: packaged functions (X KB) for uploading
✓  functions: functions folder uploaded successfully

i  functions: creating Node.js 18 function createOffice(asia-south1)...
i  functions: creating Node.js 18 function registerUser(asia-south1)...
i  functions: creating Node.js 18 function submitApplication(asia-south1)...
i  functions: creating Node.js 18 function approveByCentral(asia-south1)...
i  functions: creating Node.js 18 function approveByIssuer(asia-south1)...
i  functions: creating Node.js 18 function getUserProfile(asia-south1)...

✓  functions[createOffice(asia-south1)] Successful create operation.
✓  functions[registerUser(asia-south1)] Successful create operation.
✓  functions[submitApplication(asia-south1)] Successful create operation.
✓  functions[approveByCentral(asia-south1)] Successful create operation.
✓  functions[approveByIssuer(asia-south1)] Successful create operation.
✓  functions[getUserProfile(asia-south1)] Successful create operation.

✓  Deploy complete!
```

**Deployment Time:** 2-5 minutes (first time may take longer)

### 4.5 Verify Functions Deployment

```bash
npx firebase functions:list
```

You should see 6 functions:
- `createOffice`
- `registerUser`
- `submitApplication`
- `approveByCentral`
- `approveByIssuer`
- `getUserProfile`

---

## Step 5: Deploy Firestore Rules

### 5.1 Verify Firestore Rules File

```bash
cat firestore.rules | head -10
```

### 5.2 Deploy Firestore Rules and Indexes

```bash
npx firebase deploy --only firestore
```

**Expected Output:**
```
=== Deploying to 'office-app-system'...

i  deploying firestore
i  firestore: reading indexes from firestore.indexes.json...
i  cloud.firestore: checking firestore.rules for compilation errors...
✓  cloud.firestore: rules file firestore.rules compiled successfully
i  firestore: uploading rules firestore.rules...
i  firestore: creating required indexes...

✓  firestore: deployed successfully

✓  Deploy complete!
```

### 5.3 Deploy Storage Rules

```bash
npx firebase deploy --only storage
```

**Expected Output:**
```
=== Deploying to 'office-app-system'...

i  deploying storage
i  storage: uploading rules storage.rules...
✓  storage: released rules storage.rules to firebase.storage/office-app-system.appspot.com

✓  Deploy complete!
```

### 5.4 Verify All Deployments

```bash
npx firebase deploy --only firestore,storage,functions
```

This re-deploys everything to ensure it's all in sync.

---

## Step 6: Create Admin User

You need at least one admin user to start using the system.

### 6.1 Method A: Using Firebase Console (Easiest)

1. Go to https://console.firebase.google.com/
2. Select your project
3. Click **"Authentication"** → **"Users"** tab
4. Click **"Add user"**
5. Enter:
   - Email: `admin@office.lk`
   - Password: `Admin@123` (or your secure password)
6. Click **"Add user"**
7. Copy the **User UID** (e.g., `kD8mN9pQr2S3tU4vW5x6Y7z8`)

### 6.2 Add Admin User to Firestore

1. Click **"Firestore Database"** in left sidebar
2. Click **"Start collection"**
3. Collection ID: `users`
4. Click **"Next"**
5. Document ID: **Paste the User UID from step 6.1**
6. Add fields:

   | Field | Type | Value |
   |-------|------|-------|
   | email | string | `admin@office.lk` |
   | role | string | `admin` |
   | name | string | `System Administrator` |
   | createdAt | timestamp | (Click "Add field" → "timestamp" → use current time) |

7. Click **"Save"**

### 6.3 Method B: Using Firebase CLI

```bash
# First, create the user
npx firebase auth:import users.json --hash-algo=NONE

# Create users.json file:
cat > users.json << 'EOF'
[
  {
    "localId": "admin-user-001",
    "email": "admin@office.lk",
    "passwordHash": "Admin@123",
    "displayName": "System Administrator",
    "emailVerified": true
  }
]
EOF

# Then add to Firestore manually or via script
```

**Note:** Method A (Firebase Console) is recommended for simplicity.

### 6.4 Verify Admin User

1. Go to **Firestore Database**
2. Navigate to `users` collection
3. You should see one document with:
   - Document ID: (User UID)
   - Fields: email, role, name, createdAt

---

## Step 7: Test Locally

### 7.1 Start Development Server

```bash
npm run dev
```

**Expected Output:**
```
VITE v5.0.8  ready in 500 ms

➜  Local:   http://localhost:5173/
➜  Network: use --host to expose
➜  press h to show help
```

### 7.2 Open in Browser

Open your browser to: **http://localhost:5173**

### 7.3 Login as Admin

1. You should see the Login page
2. Enter:
   - Email: `admin@office.lk`
   - Password: `Admin@123` (or your password)
3. Click **"Sign In"**
4. You should be redirected to Admin Dashboard

### 7.4 Test Admin Functions

**Create a Central Office:**

1. In Admin Dashboard, find **"Create Office"** section
2. Fill in:
   - Office Name: `Colombo Central Office`
   - Office Type: `central`
   - District: `Colombo`
3. Click **"Create Office"**
4. You should see success message
5. Office should appear in the list below

**Create a User:**

1. Find **"Create User"** section
2. Fill in:
   - Email: `central@office.lk`
   - Password: `Central@123`
   - Name: `Central Office Manager`
   - Role: `central`
   - Assigned Office: Select `Colombo Central Office`
3. Click **"Create User"**
4. Success message should appear

**Test Central Office Login:**

1. Logout (click your name → Logout)
2. Login with:
   - Email: `central@office.lk`
   - Password: `Central@123`
3. You should see Central Dashboard
4. Try creating a Sub Office

**Test Application Workflow:**

1. Create Sub Office (as Central user)
2. Create Sub Office user (as Admin)
3. Login as Sub Office user
4. Submit a test application
5. Login as Central user → Approve application
6. Create Issuer Office and user
7. Login as Issuer → Issue ID

### 7.5 Check for Errors

Open browser console (F12) and check for:
- ✅ No red errors
- ✅ Successful API calls
- ✅ Data loading properly

If you see errors, proceed to [Troubleshooting](#troubleshooting).

---

## Step 8: Deploy Frontend to Vercel

### 8.1 Push Code to Git Repository (Required)

Vercel deploys from Git repositories.

**If you don't have a Git repo yet:**

```bash
# Initialize git (if not already done)
git init

# Add all files
git add .

# Commit
git commit -m "Initial commit - Office Management System"

# Create a repository on GitHub/GitLab/Bitbucket
# Then add remote:
git remote add origin https://github.com/YOUR_USERNAME/office-app-system.git

# Push
git push -u origin main
```

### 8.2 Install Vercel CLI

```bash
npm install -g vercel
```

### 8.3 Login to Vercel

```bash
vercel login
```

This will open your browser for authentication.

### 8.4 Deploy to Vercel

```bash
vercel
```

**Follow the prompts:**

```
? Set up and deploy "~/Desktop/projects/Distributed-Application-System"?
  ❯ Yes

? Which scope do you want to deploy to?
  ❯ Your Username

? Link to existing project?
  ❯ No

? What's your project's name?
  ❯ office-app-system

? In which directory is your code located?
  ❯ ./

? Want to override the settings?
  ❯ No
```

**Expected Output:**
```
🔗  Linked to your-username/office-app-system
🔍  Inspect: https://vercel.com/your-username/office-app-system/...
✅  Production: https://office-app-system.vercel.app
```

### 8.5 Add Environment Variables to Vercel

**Method A: Using Vercel Dashboard**

1. Go to https://vercel.com/dashboard
2. Select your project: `office-app-system`
3. Click **"Settings"** tab
4. Click **"Environment Variables"** in left sidebar
5. Add each variable:

   | Name | Value |
   |------|-------|
   | `VITE_FIREBASE_API_KEY` | Your API key |
   | `VITE_FIREBASE_AUTH_DOMAIN` | Your auth domain |
   | `VITE_FIREBASE_PROJECT_ID` | Your project ID |
   | `VITE_FIREBASE_STORAGE_BUCKET` | Your storage bucket |
   | `VITE_FIREBASE_MESSAGING_SENDER_ID` | Your sender ID |
   | `VITE_FIREBASE_APP_ID` | Your app ID |

6. Click **"Save"** for each

**Method B: Using Vercel CLI**

```bash
vercel env add VITE_FIREBASE_API_KEY
# Enter value when prompted
# Select: Production, Preview, Development (all)

# Repeat for all variables
vercel env add VITE_FIREBASE_AUTH_DOMAIN
vercel env add VITE_FIREBASE_PROJECT_ID
vercel env add VITE_FIREBASE_STORAGE_BUCKET
vercel env add VITE_FIREBASE_MESSAGING_SENDER_ID
vercel env add VITE_FIREBASE_APP_ID
```

### 8.6 Redeploy with Environment Variables

```bash
vercel --prod
```

This redeploys with the environment variables included.

### 8.7 Get Your Production URL

After deployment completes, you'll see:

```
✅  Production: https://office-app-system.vercel.app
```

**Save this URL** - this is your production application!

### 8.8 Add Production Domain to Firebase

1. Go to https://console.firebase.google.com/
2. Select your project
3. Click **"Authentication"** → **"Settings"** tab
4. Scroll to **"Authorized domains"**
5. Click **"Add domain"**
6. Enter: `office-app-system.vercel.app` (your Vercel domain)
7. Click **"Add"**

---

## Step 9: Verification

### 9.1 Test Production Application

1. Open your production URL: `https://office-app-system.vercel.app`
2. Login with admin credentials
3. Test creating offices and users
4. Test the complete workflow

### 9.2 Verify All Features

**Authentication:**
- ✅ Login works
- ✅ Logout works
- ✅ Protected routes redirect to login
- ✅ Role-based access works

**Admin Dashboard:**
- ✅ Can create Central offices
- ✅ Can create users for all roles
- ✅ Statistics display correctly
- ✅ Office list shows all offices

**Central Dashboard:**
- ✅ Can create Sub offices
- ✅ Can see applications from Sub offices
- ✅ Can approve/reject applications
- ✅ Can forward to Issuer

**Sub Dashboard:**
- ✅ Can submit applications
- ✅ Can upload photos
- ✅ NIC validation works
- ✅ Can see application status

**Issuer Dashboard:**
- ✅ Can see approved applications
- ✅ Can issue IDs
- ✅ Can reject with reason

### 9.3 Check Firebase Console

**Firestore:**
1. Go to Firestore Database
2. Check collections:
   - `users` - Has all users
   - `offices` - Has all offices
   - `applications` - Has test applications

**Storage:**
1. Go to Storage
2. Check `application-photos/` folder
3. Should have uploaded images

**Authentication:**
1. Go to Authentication
2. Check Users tab
3. Should show all created users

### 9.4 Performance Check

Open browser DevTools:
1. **Network tab**: Check load times
2. **Console tab**: No errors
3. **Performance**: Page loads < 3 seconds

---

## Troubleshooting

### Issue: "Firebase not initialized"

**Symptoms:**
```
Error: Firebase App not initialized
```

**Solution:**
1. Check `.env` file exists and has all variables
2. Verify all variables start with `VITE_`
3. Restart dev server: `Ctrl+C` then `npm run dev`
4. Clear browser cache

---

### Issue: "Permission denied" in Firestore

**Symptoms:**
```
FirebaseError: Missing or insufficient permissions
```

**Solution:**
1. Verify Firestore rules deployed:
   ```bash
   npx firebase deploy --only firestore
   ```

2. Check user has correct role in Firestore:
   - Go to Firestore Console
   - Check `users/{uid}` document
   - Verify `role` field is set correctly

3. Re-deploy rules:
   ```bash
   npx firebase deploy --only firestore:rules
   ```

---

### Issue: Cloud Functions Not Found

**Symptoms:**
```
Error: Function createOffice not found
```

**Solution:**
1. Check functions deployed:
   ```bash
   npx firebase functions:list
   ```

2. Re-deploy functions:
   ```bash
   npx firebase deploy --only functions
   ```

3. Check Firebase Console → Functions
4. Verify all 6 functions are listed

---

### Issue: Login Fails

**Symptoms:**
- "User not found" error
- Can't login with admin credentials

**Solution:**
1. Verify user exists in Firebase Authentication
2. Verify user document exists in Firestore `users` collection
3. Check user UID matches between Auth and Firestore
4. Verify password is correct

**Create new admin:**
```bash
# Go to Firebase Console → Authentication
# Add user manually
# Then add to Firestore with role: 'admin'
```

---

### Issue: Photos Not Uploading

**Symptoms:**
```
Error uploading photo: Permission denied
```

**Solution:**
1. Verify Storage rules deployed:
   ```bash
   npx firebase deploy --only storage
   ```

2. Check file size < 5MB
3. Check file type is image (jpg, png, etc.)
4. Verify user is authenticated

---

### Issue: Vercel Build Fails

**Symptoms:**
```
Error: Build failed
```

**Solution:**
1. Check build works locally:
   ```bash
   npm run build
   ```

2. Verify all dependencies in `package.json`

3. Check environment variables in Vercel:
   - Go to Vercel Dashboard → Settings → Environment Variables
   - Ensure all `VITE_*` variables are set

4. Check build logs in Vercel Dashboard

5. Redeploy:
   ```bash
   vercel --prod
   ```

---

### Issue: "Module not found" Errors

**Symptoms:**
```
Error: Cannot find module 'react'
```

**Solution:**
1. Delete `node_modules`:
   ```bash
   rm -rf node_modules package-lock.json
   ```

2. Reinstall:
   ```bash
   npm install
   ```

3. For functions:
   ```bash
   cd functions
   rm -rf node_modules package-lock.json
   npm install
   cd ..
   ```

---

### Issue: CORS Errors

**Symptoms:**
```
Access to fetch blocked by CORS policy
```

**Solution:**
1. Verify domain added to Firebase authorized domains
2. Check `.env` has correct Firebase config
3. Ensure using HTTPS in production
4. Clear browser cache

---

### Issue: NIC Validation Not Working

**Symptoms:**
- Can't submit applications
- NIC validation always fails

**Solution:**
1. Check NIC format:
   - Old: 9 digits + V/X (e.g., `912345678V`)
   - New: 12 digits (e.g., `199123456789`)

2. Verify no spaces or special characters

3. Test with sample NICs:
   - Old format: `912345678V`
   - New format: `199123456789`

---

### Getting Help

If you encounter issues not covered here:

1. **Check browser console** (F12) for error messages
2. **Check Firebase Console** for service status
3. **Check Vercel logs** in Dashboard → Deployments → Logs
4. **Verify all steps** were completed in order
5. **Review environment variables** are correct

**Common Error Messages:**

| Error | Likely Cause | Solution |
|-------|--------------|----------|
| `Firebase: Error (auth/invalid-email)` | Wrong email format | Use valid email |
| `Firebase: Error (auth/wrong-password)` | Incorrect password | Check password |
| `Firebase: Error (auth/user-not-found)` | User doesn't exist | Create user first |
| `Permission denied` | Firestore rules | Check role assignment |
| `Function not found` | Functions not deployed | Deploy functions |
| `Network error` | Firebase config wrong | Check .env file |

---

## Success Checklist

Before considering deployment complete, verify:

- [ ] All 6 Cloud Functions deployed successfully
- [ ] Firestore rules and indexes deployed
- [ ] Storage rules deployed
- [ ] Admin user created and can login
- [ ] Can create Central office
- [ ] Can create Central user
- [ ] Can create Sub office
- [ ] Can create Sub user
- [ ] Can submit application
- [ ] Can approve application (Central)
- [ ] Can create Issuer office and user
- [ ] Can issue ID (Issuer)
- [ ] Photo upload works
- [ ] NIC validation works
- [ ] Frontend deployed to Vercel
- [ ] Production URL accessible
- [ ] Environment variables set in Vercel
- [ ] Firebase domain authorized
- [ ] All roles tested in production
- [ ] No console errors in production

---

## Next Steps After Deployment

### 1. Create Office Structure

1. Login as admin
2. Create all Central offices (one per district)
3. Create users for Central offices
4. Login as Central users
5. Create Sub offices under each Central
6. Create users for Sub offices
7. Create Issuer offices
8. Create users for Issuer offices

### 2. Import Existing Data (if any)

Use Firebase Console or scripts to bulk import:
- Existing offices
- Existing users
- Historical applications

### 3. Configure Notifications (Optional)

Set up email notifications for:
- Application status changes
- New applications
- Approvals/Rejections

### 4. Set Up Monitoring

1. Enable Firebase Analytics
2. Set up Vercel monitoring
3. Configure error tracking
4. Set up performance monitoring

### 5. Regular Backups

1. Go to Firebase Console
2. Set up automated Firestore backups
3. Export data regularly
4. Test restore procedures

### 6. Security Hardening

1. Review Firestore rules regularly
2. Audit user access
3. Monitor Cloud Functions logs
4. Set up alerts for suspicious activity

---

## Quick Reference Commands

### Development
```bash
npm run dev              # Start dev server
npm run build            # Build for production
npm run preview          # Preview production build
```

### Firebase
```bash
npx firebase login                        # Login to Firebase
npx firebase deploy                       # Deploy everything
npx firebase deploy --only functions      # Deploy functions only
npx firebase deploy --only firestore      # Deploy Firestore only
npx firebase deploy --only storage        # Deploy Storage only
npx firebase functions:list               # List functions
npx firebase functions:log                # View function logs
```

### Vercel
```bash
vercel                   # Deploy to preview
vercel --prod            # Deploy to production
vercel logs              # View deployment logs
vercel env ls            # List environment variables
vercel domains           # Manage domains
```

---

## Conclusion

Congratulations! You now have a fully deployed, production-ready distributed office application management system.

**What You've Achieved:**

✅ Complete Firebase backend with Cloud Functions
✅ Secure Firestore database with role-based access
✅ React frontend deployed to Vercel
✅ Multi-role authentication system
✅ Complete application workflow
✅ Photo upload functionality
✅ Sri Lanka NIC validation
✅ Production-ready security

**Your Production URLs:**

- **Frontend**: https://office-app-system.vercel.app
- **Firebase Console**: https://console.firebase.google.com/project/YOUR_PROJECT
- **Vercel Dashboard**: https://vercel.com/dashboard

**Important Credentials:**

- Admin Email: `admin@office.lk`
- Admin Password: `Admin@123` (change this!)

**🎉 Your system is live and ready to use!**

---

**Document Version:** 1.0
**Last Updated:** December 30, 2025
**Support:** Review TROUBLESHOOTING section or check individual documentation files
