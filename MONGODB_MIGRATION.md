# MongoDB Migration - Updated Components Guide

## What Changed

The application has been migrated from **Firebase Firestore** to **MongoDB** for the database layer. Firebase is now only used for **Authentication** and **Storage**.

### Key Changes:

1. **Backend (Cloud Functions)**
   - All Firestore queries replaced with MongoDB queries
   - Added MongoDB connection management
   - Added 3 new Cloud Functions for data fetching: `getOffices`, `getApplications`, `getStatistics`

2. **Frontend**
   - Removed direct Firestore queries
   - All data now fetched via Cloud Functions
   - Created `/src/api.js` helper for API calls
   - Updated all dashboard components to use API functions

3. **Configuration**
   - Removed `firestore.rules` and `firestore.indexes.json` (no longer needed)
   - Added MongoDB URI to environment variables
   - MongoDB connection string configured in Firebase Functions

## Updated File Structure

### New Files:
- `src/api.js` - API helper functions for calling Cloud Functions

### Modified Files:
- `functions/index.js` - Complete rewrite with MongoDB
- `functions/package.json` - Added `mongodb` dependency
- `src/firebase.js` - Removed Firestore import
- `src/pages/AdminDashboard.jsx` - Uses API calls instead of Firestore
- `src/pages/CentralDashboard.jsx` - Uses API calls instead of Firestore
- `src/pages/SubDashboard.jsx` - Uses API calls instead of Firestore
- `src/pages/IssuerDashboard.jsx` - Uses API calls instead of Firestore
- `.env.example` - Added MongoDB URI

### Removed/Deprecated Files:
- `firestore.rules` - No longer needed
- `firestore.indexes.json` - No longer needed

## Migration Pattern

### Before (Firestore):
```javascript
import { db } from '../firebase';
import { collection, query, orderBy, onSnapshot } from 'firebase/firestore';

useEffect(() => {
  const q = query(collection(db, 'offices'), orderBy('createdAt', 'desc'));
  const unsubscribe = onSnapshot(q, (snapshot) => {
    const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    setOffices(data);
  });
  return () => unsubscribe();
}, []);
```

### After (MongoDB via Cloud Functions):
```javascript
import { getOffices } from '../api';

useEffect(() => {
  const fetchOffices = async () => {
    try {
      const result = await getOffices();
      setOffices(result.offices);
    } catch (error) {
      console.error('Error fetching offices:', error);
    }
  };
  fetchOffices();
}, []);
```

## MongoDB Collections Schema

### users Collection
```javascript
{
  _id: ObjectId,
  uid: String (Firebase Auth UID),
  email: String,
  name: String,
  role: String (admin|central|sub|issuer),
  officeId: String,
  createdAt: Date,
  updatedAt: Date
}
```

### offices Collection
```javascript
{
  _id: ObjectId,
  name: String,
  type: String (central|sub|issuer),
  district: String,
  parentOfficeId: String,
  createdBy: String (uid),
  createdAt: Date,
  updatedAt: Date
}
```

### applications Collection
```javascript
{
  _id: ObjectId,
  applicantName: String,
  nic: String,
  address: String,
  photoURL: String,
  parentNIC: String,
  parentName: String,
  subOfficeId: String,
  centralOfficeId: String,
  issuerOfficeId: String,
  submittedBy: String (uid),
  status: String (pending|centralApproved|issued|rejected),
  centralApprovedBy: String,
  centralApprovedAt: Date,
  issuerApprovedBy: String,
  issuerApprovedAt: Date,
  rejectionReason: String,
  createdAt: Date,
  updatedAt: Date
}
```

## Cloud Functions API Reference

### 1. createOffice
**Purpose:** Create a new office
**Permissions:** Admin (all types), Central (sub offices only)
**Input:**
```javascript
{
  name: String,
  type: String (central|sub|issuer),
  district: String (required for central),
  parentOfficeId: String (required for sub)
}
```
**Output:**
```javascript
{
  success: Boolean,
  officeId: String,
  office: Object
}
```

### 2. registerUser
**Purpose:** Register a new user
**Permissions:** Admin only
**Input:**
```javascript
{
  email: String,
  password: String,
  name: String,
  role: String (admin|central|sub|issuer),
  officeId: String (required for non-admin)
}
```
**Output:**
```javascript
{
  success: Boolean,
  uid: String
}
```

### 3. submitApplication
**Purpose:** Submit a new application
**Permissions:** Sub office only
**Input:**
```javascript
{
  applicantName: String,
  nic: String,
  address: String,
  photoURL: String,
  parentNIC: String (optional),
  parentName: String (optional)
}
```
**Output:**
```javascript
{
  success: Boolean,
  applicationId: String
}
```

### 4. approveByCentral
**Purpose:** Approve/reject application by central office
**Permissions:** Central office only
**Input:**
```javascript
{
  applicationId: String,
  approved: Boolean,
  rejectionReason: String (if rejected),
  issuerOfficeId: String (if approved)
}
```
**Output:**
```javascript
{
  success: Boolean
}
```

### 5. approveByIssuer
**Purpose:** Issue ID or reject by issuer office
**Permissions:** Issuer office only
**Input:**
```javascript
{
  applicationId: String,
  approved: Boolean,
  rejectionReason: String (if rejected)
}
```
**Output:**
```javascript
{
  success: Boolean
}
```

### 6. getUserProfile
**Purpose:** Get current user profile and office data
**Permissions:** Any authenticated user
**Input:** None
**Output:**
```javascript
{
  user: {
    uid: String,
    email: String,
    name: String,
    role: String,
    officeId: String
  },
  office: {
    id: String,
    name: String,
    type: String,
    district: String,
    parentOfficeId: String
  } or null
}
```

### 7. getOffices
**Purpose:** Get list of offices based on permissions
**Permissions:** Any authenticated user
**Input:**
```javascript
{
  type: String (optional),
  parentOfficeId: String (optional)
}
```
**Output:**
```javascript
{
  offices: [
    {
      id: String,
      name: String,
      type: String,
      district: String,
      parentOfficeId: String,
      createdAt: Date
    }
  ]
}
```

### 8. getApplications
**Purpose:** Get list of applications based on permissions
**Permissions:** Any authenticated user
**Input:**
```javascript
{
  status: String (optional)
}
```
**Output:**
```javascript
{
  applications: [
    {
      id: String,
      applicantName: String,
      nic: String,
      address: String,
      photoURL: String,
      parentNIC: String,
      parentName: String,
      status: String,
      subOfficeId: String,
      centralOfficeId: String,
      issuerOfficeId: String,
      rejectionReason: String,
      createdAt: Date
    }
  ]
}
```

### 9. getStatistics
**Purpose:** Get dashboard statistics based on role
**Permissions:** Any authenticated user
**Input:** None
**Output:**
```javascript
// For Admin:
{
  totalOffices: Number,
  centralOffices: Number,
  subOffices: Number,
  issuerOffices: Number,
  totalUsers: Number,
  totalApplications: Number
}

// For Central:
{
  subOffices: Number,
  totalApplications: Number,
  pendingApplications: Number
}

// For Sub:
{
  totalApplications: Number,
  approvedApplications: Number
}

// For Issuer:
{
  assignedApplications: Number,
  issuedIDs: Number
}
```

## Important Notes

### Real-time Updates
- **Firestore** had real-time updates with `onSnapshot`
- **MongoDB** implementation requires manual refresh or polling
- Consider adding a "Refresh" button or periodic data fetching
- Future enhancement: Add WebSocket or Server-Sent Events for real-time updates

### Data Fetching Pattern
```javascript
// Add refresh function
const [refreshKey, setRefreshKey] = useState(0);

const handleRefresh = () => {
  setRefreshKey(prev => prev + 1);
};

useEffect(() => {
  // Fetch data
}, [refreshKey]); // Re-fetch when refreshKey changes
```

### Error Handling
All API calls should be wrapped in try-catch blocks:
```javascript
try {
  const result = await getOffices();
  setOffices(result.offices);
  setError(null);
} catch (error) {
  console.error('Error:', error);
  setError(error.message);
}
```

## Deployment Changes

### MongoDB Setup Required:
1. Create MongoDB Atlas account (https://www.mongodb.com/cloud/atlas)
2. Create a cluster (free tier available)
3. Create database: `office_system`
4. Get connection string
5. Set Firebase Functions config:
   ```bash
   firebase functions:config:set mongodb.uri="mongodb+srv://username:password@cluster.mongodb.net/office_system"
   ```

### Environment Variables:
Add to `.env`:
```env
VITE_MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/office_system?retryWrites=true&w=majority
```

### Firebase Functions Deployment:
```bash
cd functions
npm install
cd ..
firebase deploy --only functions
```

### Remove Firestore Deployment:
No need to deploy Firestore rules anymore:
```bash
# OLD (no longer needed):
# firebase deploy --only firestore

# NEW (only deploy functions and storage):
firebase deploy --only functions,storage
```

## Testing the Migration

### 1. Test Admin Functions:
- Login as admin
- Create central office
- Create users
- Verify statistics display

### 2. Test Central Functions:
- Login as central user
- Create sub office
- View applications
- Approve/reject applications

### 3. Test Sub Functions:
- Login as sub user
- Submit application
- View application status

### 4. Test Issuer Functions:
- Login as issuer user
- View assigned applications
- Issue IDs

## Rollback Plan

If issues occur, you can rollback by:
1. Restore previous version of `functions/index.js` from git
2. Restore previous versions of dashboard files
3. Restore `firestore.rules` and `firestore.indexes.json`
4. Deploy: `firebase deploy --only firestore,functions`

## Performance Considerations

- MongoDB queries execute on Cloud Functions (server-side)
- No client-side database access (more secure)
- All data transfer via HTTPS
- Consider implementing pagination for large datasets
- Add caching layer if needed for frequently accessed data

## Security Improvements

✅ **Better Security with MongoDB:**
- No client-side database access
- All queries validated server-side
- Role-based access control enforced in Cloud Functions
- Reduces attack surface area

## Future Enhancements

1. **Add Real-time Updates:**
   - Implement WebSocket server
   - Use MongoDB Change Streams
   - Push notifications to clients

2. **Add Caching:**
   - Implement Redis for frequently accessed data
   - Reduce MongoDB queries
   - Improve response times

3. **Add Pagination:**
   - Implement cursor-based pagination
   - Reduce data transfer
   - Improve performance for large datasets

4. **Add Search:**
   - Implement full-text search
   - Add MongoDB text indexes
   - Create search Cloud Function

## Support

For issues or questions about the MongoDB migration:
1. Check Cloud Functions logs: `firebase functions:log`
2. Check browser console for errors
3. Verify MongoDB connection string
4. Ensure all Cloud Functions are deployed
5. Verify user permissions in MongoDB `users` collection
