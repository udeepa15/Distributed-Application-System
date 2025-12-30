# 🏗️ System Architecture

## Distributed Office Application Management System

---

## 📊 High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         CLIENT LAYER                             │
│                                                                   │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │    Admin     │  │   Central    │  │  Sub Office  │  ...     │
│  │  Dashboard   │  │    Office    │  │  Dashboard   │          │
│  └──────────────┘  └──────────────┘  └──────────────┘          │
│         │                  │                  │                  │
│         └──────────────────┴──────────────────┘                 │
│                            │                                     │
│                   React + Vite + Tailwind                       │
│                     (Hosted on Vercel)                          │
└───────────────────────────┬─────────────────────────────────────┘
                            │
                            │ HTTPS
                            │
┌───────────────────────────┴─────────────────────────────────────┐
│                      FIREBASE LAYER                              │
│                                                                   │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │              Firebase Authentication                      │   │
│  │  • Email/Password                                         │   │
│  │  • Token Management                                       │   │
│  └─────────────────────────────────────────────────────────┘   │
│                            │                                     │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │           Firebase Cloud Functions (Node.js 18)          │   │
│  │                                                           │   │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │   │
│  │  │ createOffice │  │ registerUser │  │submitApplica-│  │   │
│  │  │              │  │              │  │    tion      │  │   │
│  │  └──────────────┘  └──────────────┘  └──────────────┘  │   │
│  │                                                           │   │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │   │
│  │  │approveByCen- │  │approveByIss- │  │getUserProfile│  │   │
│  │  │    tral      │  │     uer      │  │              │  │   │
│  │  └──────────────┘  └──────────────┘  └──────────────┘  │   │
│  └─────────────────────────────────────────────────────────┘   │
│                            │                                     │
│  ┌─────────────────────────┴───────────────────────────────┐   │
│  │                   Cloud Firestore                        │   │
│  │                                                           │   │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────────────────┐  │   │
│  │  │  users   │  │ offices  │  │    applications      │  │   │
│  │  │   (3)    │  │   (3)    │  │        (10+)         │  │   │
│  │  └──────────┘  └──────────┘  └──────────────────────┘  │   │
│  └─────────────────────────────────────────────────────────┘   │
│                            │                                     │
│  ┌─────────────────────────┴───────────────────────────────┐   │
│  │              Firebase Storage                            │   │
│  │  • Application Photos                                    │   │
│  │  • Max 5MB per file                                      │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                   │
└───────────────────────────────────────────────────────────────────┘
```

---

## 🔄 Data Flow Architecture

### Application Submission Flow

```
┌──────────────┐
│  Sub Office  │
│     User     │
└──────┬───────┘
       │
       │ 1. Upload Photo
       ▼
┌──────────────────┐
│ Firebase Storage │
└──────┬───────────┘
       │
       │ 2. Get Photo URL
       ▼
┌──────────────────────────┐
│ submitApplication()      │ ◄─── 3. Call Cloud Function
│ Cloud Function           │
└──────┬───────────────────┘
       │
       │ 4. Validate & Save
       ▼
┌──────────────────────────┐
│ applications collection  │
│ Status: "submitted"      │
└──────┬───────────────────┘
       │
       │ 5. Real-time Update
       ▼
┌──────────────────────────┐
│ Central Office Dashboard │
│ (Shows new application)  │
└──────────────────────────┘
```

### Approval Flow

```
┌─────────────────┐
│ Central Office  │
│ Reviews App     │
└────────┬────────┘
         │
         │ Approve
         ▼
┌────────────────────────┐
│ approveByCentral()     │
│ Cloud Function         │
└────────┬───────────────┘
         │
         │ Update Status
         ▼
┌────────────────────────────┐
│ applications               │
│ Status: "centralApproved"  │
└────────┬───────────────────┘
         │
         │ Real-time Update
         ▼
┌────────────────────────┐
│ Issuer Dashboard       │
│ (Shows approved app)   │
└────────┬───────────────┘
         │
         │ Issue ID
         ▼
┌────────────────────────┐
│ approveByIssuer()      │
│ Cloud Function         │
└────────┬───────────────┘
         │
         │ Final Update
         ▼
┌────────────────────────────┐
│ applications               │
│ Status: "issuerApproved"   │
└────────────────────────────┘
```

---

## 🔐 Security Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    SECURITY LAYERS                       │
│                                                           │
│  Layer 1: Firebase Authentication                        │
│  ┌─────────────────────────────────────────────────┐   │
│  │ • Email/Password                                 │   │
│  │ • JWT Tokens                                     │   │
│  │ • Automatic token refresh                        │   │
│  └─────────────────────────────────────────────────┘   │
│                           │                              │
│  Layer 2: Route Protection                              │
│  ┌─────────────────────────────────────────────────┐   │
│  │ • ProtectedRoute component                       │   │
│  │ • Role-based routing                             │   │
│  │ • Automatic redirects                            │   │
│  └─────────────────────────────────────────────────┘   │
│                           │                              │
│  Layer 3: Cloud Function Security                       │
│  ┌─────────────────────────────────────────────────┐   │
│  │ • Authentication check (context.auth)            │   │
│  │ • Role verification                              │   │
│  │ • Office hierarchy validation                    │   │
│  │ • Input validation                               │   │
│  └─────────────────────────────────────────────────┘   │
│                           │                              │
│  Layer 4: Firestore Security Rules                      │
│  ┌─────────────────────────────────────────────────┐   │
│  │ • Role-based read access                         │   │
│  │ • Office-based data isolation                    │   │
│  │ • No direct writes (all via functions)           │   │
│  └─────────────────────────────────────────────────┘   │
│                           │                              │
│  Layer 5: Storage Security Rules                        │
│  ┌─────────────────────────────────────────────────┐   │
│  │ • Authenticated uploads only                     │   │
│  │ • File size limits (5MB)                         │   │
│  │ • File type validation (images only)             │   │
│  └─────────────────────────────────────────────────┘   │
│                                                           │
└───────────────────────────────────────────────────────────┘
```

---

## 🗄️ Database Architecture

### Collections & Relationships

```
┌──────────────────────────────────────────────────────────┐
│                      FIRESTORE                            │
│                                                            │
│  ┌────────────────────────────────────────────────────┐  │
│  │ users/{uid}                                         │  │
│  │ ┌────────────────────────────────────────────────┐ │  │
│  │ │ • uid (string)                                  │ │  │
│  │ │ • email (string)                                │ │  │
│  │ │ • name (string)                                 │ │  │
│  │ │ • role (admin|central|sub|issuer)               │ │  │
│  │ │ • officeId (string|null) ──────┐               │ │  │
│  │ │ • createdAt (timestamp)         │               │ │  │
│  │ │ • updatedAt (timestamp)         │               │ │  │
│  │ └────────────────────────────────┼───────────────┘ │  │
│  └──────────────────────────────────┼─────────────────┘  │
│                                      │                    │
│  ┌──────────────────────────────────┼─────────────────┐  │
│  │ offices/{officeId}               │                 │  │
│  │ ┌────────────────────────────────▼───────────────┐ │  │
│  │ │ • officeId (string) ◄──────────┘               │ │  │
│  │ │ • name (string)                                 │ │  │
│  │ │ • type (central|sub|issuer)                     │ │  │
│  │ │ • parentOfficeId (string|null) ─────┐          │ │  │
│  │ │ • createdAt (timestamp)              │          │ │  │
│  │ │ • updatedAt (timestamp)              │          │ │  │
│  │ └──────────────────────────────────────┼──────────┘ │  │
│  └────────────────────────────────────────┼────────────┘  │
│                                            │               │
│  ┌────────────────────────────────────────┼────────────┐  │
│  │ applications/{appId}                   │            │  │
│  │ ┌──────────────────────────────────────▼──────────┐ │  │
│  │ │ • appId (string)                                │ │  │
│  │ │ • applicantName (string)                        │ │  │
│  │ │ • nic (string)                                  │ │  │
│  │ │ • dob (string)                                  │ │  │
│  │ │ • photoURL (string) ────► [Firebase Storage]   │ │  │
│  │ │ • status (submitted|centralApproved|...)        │ │  │
│  │ │ • subOfficeId (string) ─────────────┘          │ │  │
│  │ │ • centralOfficeId (string)                      │ │  │
│  │ │ • issuerOfficeId (string|null)                  │ │  │
│  │ │ • submittedAt (timestamp)                       │ │  │
│  │ │ • centralApprovedAt (timestamp|null)            │ │  │
│  │ │ • issuerApprovedAt (timestamp|null)             │ │  │
│  │ │ • createdAt (timestamp)                         │ │  │
│  │ │ • updatedAt (timestamp)                         │ │  │
│  │ └─────────────────────────────────────────────────┘ │  │
│  └──────────────────────────────────────────────────────┘  │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### Indexes

```
applications:
  - subOfficeId (ASC) + createdAt (DESC)
  - centralOfficeId (ASC) + status (ASC) + createdAt (DESC)
  - issuerOfficeId (ASC) + status (ASC) + createdAt (DESC)

offices:
  - parentOfficeId (ASC) + createdAt (DESC)
  - type (ASC) + createdAt (DESC)
```

---

## 🔄 Component Architecture

```
App.jsx
 │
 ├─ AuthProvider (Context)
 │   └─ Manages: currentUser, userProfile, login, logout
 │
 └─ Router
     │
     ├─ /login
     │   └─ Login.jsx
     │
     ├─ /admin (Protected: admin)
     │   └─ ProtectedRoute
     │       └─ AdminDashboard.jsx
     │           ├─ Navbar.jsx
     │           ├─ Office Creation Form
     │           ├─ User Registration Form
     │           └─ Offices List
     │
     ├─ /central (Protected: central)
     │   └─ ProtectedRoute
     │       └─ CentralDashboard.jsx
     │           ├─ Navbar.jsx
     │           ├─ Sub Office Creation Form
     │           ├─ Applications List
     │           └─ Review Modal
     │
     ├─ /sub (Protected: sub)
     │   └─ ProtectedRoute
     │       └─ SubDashboard.jsx
     │           ├─ Navbar.jsx
     │           ├─ Application Creation Form
     │           └─ Applications List
     │
     └─ /issuer (Protected: issuer)
         └─ ProtectedRoute
             └─ IssuerDashboard.jsx
                 ├─ Navbar.jsx
                 ├─ Applications List
                 └─ Review Modal
```

---

## 📡 Real-time Data Flow

```
┌─────────────────────────────────────────────────────────┐
│                  REAL-TIME UPDATES                       │
│                                                           │
│  Firestore Change                                        │
│       │                                                   │
│       ▼                                                   │
│  ┌─────────────────┐                                     │
│  │  onSnapshot()   │                                     │
│  │   Listener      │                                     │
│  └────────┬────────┘                                     │
│           │                                               │
│           ▼                                               │
│  ┌─────────────────┐                                     │
│  │ React Component │                                     │
│  │   State Update  │                                     │
│  └────────┬────────┘                                     │
│           │                                               │
│           ▼                                               │
│  ┌─────────────────┐                                     │
│  │   UI Re-render  │                                     │
│  │  (Automatic)    │                                     │
│  └─────────────────┘                                     │
│                                                           │
└───────────────────────────────────────────────────────────┘
```

---

## 🚀 Deployment Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    PRODUCTION                            │
│                                                           │
│  ┌──────────────────────────────────────────────────┐   │
│  │              Vercel (Frontend)                    │   │
│  │  • CDN distribution                               │   │
│  │  • Automatic HTTPS                                │   │
│  │  • Environment variables                          │   │
│  │  • Automatic deployments from Git                 │   │
│  └──────────────────┬───────────────────────────────┘   │
│                     │                                    │
│                     │ HTTPS                              │
│                     │                                    │
│  ┌──────────────────▼───────────────────────────────┐   │
│  │         Firebase (Backend + Database)            │   │
│  │                                                   │   │
│  │  ┌─────────────────────────────────────────┐    │   │
│  │  │ Cloud Functions                          │    │   │
│  │  │ • Auto-scaling                           │    │   │
│  │  │ • Pay per execution                      │    │   │
│  │  └─────────────────────────────────────────┘    │   │
│  │                                                   │   │
│  │  ┌─────────────────────────────────────────┐    │   │
│  │  │ Firestore                                │    │   │
│  │  │ • Real-time sync                         │    │   │
│  │  │ • Global distribution                    │    │   │
│  │  │ • Automatic backups                      │    │   │
│  │  └─────────────────────────────────────────┘    │   │
│  │                                                   │   │
│  │  ┌─────────────────────────────────────────┐    │   │
│  │  │ Storage                                  │    │   │
│  │  │ • CDN distribution                       │    │   │
│  │  │ • Secure access                          │    │   │
│  │  └─────────────────────────────────────────┘    │   │
│  │                                                   │   │
│  │  ┌─────────────────────────────────────────┐    │   │
│  │  │ Authentication                           │    │   │
│  │  │ • User management                        │    │   │
│  │  │ • Session handling                       │    │   │
│  │  └─────────────────────────────────────────┘    │   │
│  └───────────────────────────────────────────────────┘   │
│                                                           │
└───────────────────────────────────────────────────────────┘
```

---

## 🎯 Request Flow Examples

### Example 1: User Login

```
1. User enters credentials in Login.jsx
2. login() function calls signInWithEmailAndPassword()
3. Firebase Auth validates credentials
4. onAuthStateChanged() fires in AuthContext
5. getUserProfile() Cloud Function called
6. User data fetched from Firestore
7. userProfile state updated
8. User redirected to role-specific dashboard
```

### Example 2: Submit Application

```
1. Sub Office user fills form in SubDashboard.jsx
2. Photo uploaded to Firebase Storage
3. Photo URL received
4. submitApplication() Cloud Function called with data
5. Function validates:
   - User is authenticated
   - User has 'sub' role
   - NIC format is valid
   - Office hierarchy is correct
6. Application saved to Firestore
7. Real-time listener in CentralDashboard receives update
8. New application appears in Central Office dashboard
```

### Example 3: Approve Application

```
1. Central Office clicks "Approve" in CentralDashboard.jsx
2. approveByCentral() Cloud Function called
3. Function validates:
   - User is authenticated
   - User has 'central' role
   - Application belongs to their office
   - Application status is 'submitted'
4. Application updated in Firestore:
   - status: "centralApproved"
   - issuerOfficeId: selected issuer
5. Real-time listener in IssuerDashboard receives update
6. Application appears in Issuer's dashboard
```

---

## 📊 Scalability Architecture

```
┌─────────────────────────────────────────────────────────┐
│                   SCALABILITY                            │
│                                                           │
│  Frontend (Vercel)                                       │
│  • Automatic CDN distribution                            │
│  • Edge caching                                          │
│  • Handles millions of concurrent users                  │
│                                                           │
│  Backend (Cloud Functions)                               │
│  • Auto-scaling based on load                            │
│  • Pay only for actual usage                             │
│  • Can handle 1000+ req/sec                              │
│                                                           │
│  Database (Firestore)                                    │
│  • Distributed globally                                  │
│  • Automatic sharding                                    │
│  • Millions of documents supported                       │
│  • 1M document reads/day free tier                       │
│                                                           │
│  Storage (Firebase Storage)                              │
│  • Automatic CDN distribution                            │
│  • 5GB free storage                                      │
│  • Unlimited scalability                                 │
│                                                           │
└───────────────────────────────────────────────────────────┘
```

---

## 🔍 Monitoring & Logging

```
┌─────────────────────────────────────────────────────────┐
│                  MONITORING POINTS                       │
│                                                           │
│  Firebase Console                                        │
│  ├─ Authentication: Active users, sign-in methods        │
│  ├─ Firestore: Document reads/writes, storage           │
│  ├─ Functions: Execution count, errors, duration         │
│  ├─ Storage: Total files, bandwidth used                 │
│  └─ Hosting: Bandwidth, requests                         │
│                                                           │
│  Vercel Dashboard                                        │
│  ├─ Deployment status                                    │
│  ├─ Build logs                                           │
│  ├─ Analytics                                            │
│  └─ Performance metrics                                  │
│                                                           │
│  Browser Console (Development)                           │
│  └─ Frontend errors, network requests                    │
│                                                           │
└───────────────────────────────────────────────────────────┘
```

---

**Architecture Version:** 1.0  
**Last Updated:** December 30, 2025  
**Status:** Production Ready ✅
