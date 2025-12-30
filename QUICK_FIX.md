# CORS Error - Quick Fix Guide

## The Problem
Your Cloud Functions haven't been deployed yet, so the frontend is trying to call functions that either:
1. Don't exist yet
2. Are running old code without MongoDB support

## Step-by-Step Fix

### 1. Configure MongoDB URI for Cloud Functions
```bash
firebase functions:config:set mongodb.uri="your_mongodb_atlas_connection_string"
```

Replace `your_mongodb_atlas_connection_string` with your actual MongoDB Atlas connection string.

**Example:**
```bash
firebase functions:config:set mongodb.uri="mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/office_system?retryWrites=true&w=majority"
```

### 2. Verify Configuration
```bash
firebase functions:config:get
```

You should see:
```json
{
  "mongodb": {
    "uri": "mongodb+srv://..."
  }
}
```

### 3. Deploy Cloud Functions
```bash
cd functions
npm install
cd ..
firebase deploy --only functions
```

This will take 5-10 minutes. You'll see output like:
```
✔  functions[createOffice(us-central1)] Successful update operation.
✔  functions[getUserProfile(us-central1)] Successful update operation.
...
```

### 4. Wait for Deployment to Complete

Once deployed, you'll see:
```
✔  Deploy complete!

Functions:
  createOffice(us-central1): https://us-central1-your-project.cloudfunctions.net/createOffice
  getUserProfile(us-central1): https://us-central1-your-project.cloudfunctions.net/getUserProfile
  ...
```

### 5. Test the Application
```bash
npm run dev
```

Login again and the CORS error should be gone!

## Why This Happened

- Cloud Functions using `onCall` automatically handle CORS
- But they must be **deployed** first
- Your functions weren't deployed with the new MongoDB code
- The old functions (if any exist) don't know about MongoDB

## Alternative: Use Local Functions Emulator (For Testing)

If you want to test locally without deploying:

```bash
# Terminal 1 - Start Functions Emulator
cd functions
export MONGODB_URI="your_connection_string"
firebase emulators:start --only functions

# Terminal 2 - Start Frontend
npm run dev
```

Then update your `.env` to point to local emulator:
```
# Comment out this:
# VITE_FIREBASE_PROJECT_ID=adl-digihouse

# Use local emulator (functions will run on localhost:5001)
```

**Note:** The emulator approach requires additional setup. Deploying is simpler for now.

## Common Issues

### Issue 1: "MongoDB URI not configured"
**Solution:** Run step 1 above to set the MongoDB URI

### Issue 2: "Deployment failed"
**Solution:** Make sure you're logged in to Firebase:
```bash
firebase login
firebase use --add  # Select your project
```

### Issue 3: "Still getting CORS error after deployment"
**Solution:** 
1. Hard refresh browser (Ctrl+Shift+R)
2. Clear browser cache
3. Check that deployment completed successfully
4. Verify you're calling the correct project ID

### Issue 4: "Cannot find module 'mongodb'"
**Solution:**
```bash
cd functions
npm install mongodb@6.3.0
cd ..
```

## Next Steps

1. ✅ Set MongoDB URI config
2. ✅ Deploy functions
3. ✅ Test login
4. ✅ Create admin user (see DEPLOYMENT.md Step 3)
5. ✅ Start using the application!
