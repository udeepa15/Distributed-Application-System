# Quick Reference Guide

## 🚀 Quick Commands

### Development
```bash
# Install dependencies
npm install
cd functions && npm install && cd ..

# Start development server
npm run dev

# Build for production
npm run build
```

### Firebase Deployment
```bash
# Deploy everything
firebase deploy

# Deploy specific services
firebase deploy --only functions
firebase deploy --only firestore:rules
firebase deploy --only firestore:indexes
firebase deploy --only storage
```

### Vercel Deployment
```bash
# Install Vercel CLI
npm install -g vercel

# Deploy
vercel

# Production deployment
vercel --prod
```

## 📋 File Locations

| File | Purpose |
|------|---------|
| `.env` | Firebase configuration (create from `.env.example`) |
| `firestore.rules` | Database security rules |
| `storage.rules` | File storage security rules |
| `functions/index.js` | Cloud Functions backend code |
| `src/App.jsx` | Main React application |
| `src/firebase.js` | Firebase initialization |

## 🔑 First Time Setup Checklist

- [ ] Create Firebase project
- [ ] Enable Authentication (Email/Password)
- [ ] Enable Firestore Database
- [ ] Enable Storage
- [ ] Copy Firebase config to `.env`
- [ ] Update `.firebaserc` with project ID
- [ ] Deploy Firestore rules
- [ ] Deploy Storage rules
- [ ] Deploy Cloud Functions
- [ ] Create first admin user manually
- [ ] Build and deploy frontend to Vercel
- [ ] Add Vercel domain to Firebase authorized domains

## 👤 Default Admin Setup

1. **Create in Firebase Console → Authentication**
   - Email: admin@office.lk
   - Password: (your secure password)

2. **Create in Firestore → users collection**
   ```json
   {
     "uid": "[from-auth]",
     "name": "System Administrator",
     "email": "admin@office.lk",
     "role": "admin",
     "officeId": null,
     "createdAt": "[timestamp]",
     "updatedAt": "[timestamp]"
   }
   ```

## 🌐 Routes

| Route | Role | Purpose |
|-------|------|---------|
| `/login` | Public | Login page |
| `/admin` | Admin | Admin dashboard |
| `/central` | Central | Central office dashboard |
| `/sub` | Sub | Sub office dashboard |
| `/issuer` | Issuer | ID issuer dashboard |

## 🔐 Roles & Permissions

| Role | Can Create | Can Approve | Can Issue |
|------|-----------|-------------|-----------|
| Admin | Offices, Users | - | - |
| Central | Sub Offices | Applications | - |
| Sub | Applications | - | - |
| Issuer | - | - | IDs |

## 📊 Collections Structure

```
firestore/
├── users/
│   └── {uid}
├── offices/
│   └── {officeId}
└── applications/
    └── {appId}
```

## ✅ NIC Validation

**Old Format:** 9 digits + V/X
- Example: `123456789V`
- Pattern: `^[0-9]{9}[vVxX]$`

**New Format:** 12 digits
- Example: `199912345678`
- Pattern: `^[0-9]{12}$`

## 🎨 Tailwind Utility Classes

Custom classes defined in `src/index.css`:

```css
.btn              /* Base button */
.btn-primary      /* Blue button */
.btn-secondary    /* Gray button */
.btn-success      /* Green button */
.btn-danger       /* Red button */
.input            /* Form input */
.card             /* Card container */
```

## 🔧 Cloud Functions

| Function | Purpose | Required Role |
|----------|---------|---------------|
| `createOffice` | Create new office | Admin or Central |
| `registerUser` | Register new user | Admin |
| `submitApplication` | Submit application | Sub Office |
| `approveByCentral` | Approve/reject by central | Central Office |
| `approveByIssuer` | Issue ID or reject | Issuer |
| `getUserProfile` | Get user data | Any authenticated |

## 📞 Debugging

### Check Function Logs
```bash
firebase functions:log
```

### Check Firestore Rules
```bash
firebase firestore:rules get
```

### Local Emulators
```bash
firebase emulators:start
```

### Common Errors

**"Permission Denied" in Firestore**
- Check user has correct role
- Verify officeId matches
- Ensure rules are deployed

**"Function not found"**
- Deploy functions: `firebase deploy --only functions`
- Check function name spelling

**"Photo upload fails"**
- Check file size (max 5MB)
- Verify storage rules deployed
- Ensure file is an image

## 🎯 Testing Flow

1. Login as admin → Create offices and users
2. Login as sub office → Create application
3. Login as central office → Approve application
4. Login as issuer → Issue ID
5. Check application status updated correctly

## 📱 Responsive Breakpoints

```css
sm:  640px   /* Small devices */
md:  768px   /* Tablets */
lg:  1024px  /* Laptops */
xl:  1280px  /* Desktops */
```

## 🔒 Security Best Practices

- ✅ All writes via Cloud Functions
- ✅ Role-based security rules
- ✅ Office hierarchy enforced
- ✅ File upload validation
- ✅ NIC format validation
- ✅ Environment variables for secrets
- ✅ HTTPS only
- ✅ CORS properly configured

## 📧 Support Contacts

- Technical Support: [Your contact]
- System Admin: [Your contact]
- Documentation: See README.md, DEPLOYMENT.md

---

**Quick Reference v1.0** | Last Updated: December 30, 2025
