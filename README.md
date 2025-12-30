# Distributed Office Application Management System

🏢 A production-ready distributed office management system for Sri Lanka, built with React, **MongoDB**, and Firebase.

## 🌟 Features

- **Role-Based Access Control**: Admin, Central Office, Sub Office, and ID Issuer roles
- **Secure Authentication**: Firebase Authentication with role-based routing
- **MongoDB Database**: Scalable NoSQL database for all application data
- **Document Management**: Upload and manage applicant photos (Firebase Storage)
- **Multi-Level Approval**: Sub → Central → Issuer workflow
- **API-Based Architecture**: All data access via secure Cloud Functions
- **NIC Validation**: Support for both old and new Sri Lankan NIC formats
- **Responsive Design**: Works on desktop, tablet, and mobile
- **Production Ready**: Complete server-side security and deployment configs

## 🏗️ Architecture

### Technology Stack

- **Frontend**: React 18 + Vite + Tailwind CSS
- **Database**: MongoDB Atlas (NoSQL)
- **Authentication**: Firebase Authentication
- **Storage**: Firebase Storage (for photos)
- **Backend**: Firebase Cloud Functions (Node.js 18)
- **Hosting**: Vercel (frontend), Firebase (backend)

### Data Flow

```
User → Firebase Auth → Cloud Functions → MongoDB → Response
                    ↓
               Firebase Storage (photos)
```

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- MongoDB Atlas account (free tier available)
- Firebase account
- Vercel account (for frontend hosting)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd Distributed-Application-System
   ```

2. **Install dependencies**
   ```bash
   npm install
   cd functions
   npm install
   cd ..
   ```

3. **Configure environment**
   ```bash
   cp .env.example .env
   # Edit .env with your Firebase configuration
   ```

4. **Set up MongoDB**
   - Follow `MONGODB_SETUP_GUIDE.md` for complete MongoDB Atlas setup
   - Get your MongoDB connection string
   - Configure Cloud Functions:
     ```bash
     firebase functions:config:set mongodb.uri="your_mongodb_connection_string"
     ```

5. **Run locally**
   ```bash
   npm run dev
   ```

## 📚 Documentation

### Setup & Deployment
- **[MongoDB Setup Guide](MONGODB_SETUP_GUIDE.md)** - Complete MongoDB Atlas and deployment guide
- **[Migration Summary](MIGRATION_SUMMARY.md)** - MongoDB migration details and file changes

### Development
- **[MongoDB Migration Guide](MONGODB_MIGRATION.md)** - Migration documentation and API reference
- **[Dashboard Update Pattern](DASHBOARD_UPDATE_PATTERN.js)** - Frontend update patterns
- **[Sample Data](SAMPLE_DATA.md)** - Test data and scenarios

### Legacy (Deprecated)
- **[Old Deployment Guide](DEPLOYMENT.md)** - Firestore-based deployment (deprecated)
- **[Complete Setup Guide](COMPLETE_SETUP_GUIDE.md)** - Firestore version (deprecated)

## 🏗️ Architecture

### System Overview

```
┌──────────────┐
│   Frontend   │
│  (React +    │
│   Vite)      │
└──────┬───────┘
       │
       ├──► Firebase Auth (Login/Logout)
       │
       ├──► Firebase Storage (Photos)
       │
       └──► Cloud Functions ──┬──► MongoDB Atlas
                              │     ├── users
                              │     ├── offices
                              │     └── applications
                              │
                              └──► Validates & Processes
```

### Workflow Diagram

```
┌─────────────────┐
│   Sub Office    │──┐
│  (Create Apps)  │  │
└─────────────────┘  │
                     ├──► ┌──────────────────┐
┌─────────────────┐  │    │  Central Office  │
│   Sub Office    │──┤    │ (Review/Approve) │
│  (Create Apps)  │  │    └──────────────────┘
└─────────────────┘  │             │
                     │             ▼
┌─────────────────┐  │    ┌──────────────────┐
│   Sub Office    │──┘    │    ID Issuer     │
│  (Create Apps)  │       │   (Issue IDs)    │
└─────────────────┘       └──────────────────┘
```

## 🔐 Security

- **Server-side validation**: All data access via Cloud Functions
- **Role-based access**: Enforced in Cloud Functions and checked server-side
- **No client database access**: MongoDB only accessible from Cloud Functions
- **Firebase Auth**: Secure authentication with JWT tokens
- **Photo upload limits**: 5MB size limit, image types only
- **NIC validation**: Client and server-side validation
- **Office hierarchy**: Enforced at database level

## 🛠️ Tech Stack

### Frontend
- **Framework**: React 18.2.0
- **Build Tool**: Vite 5.0.8
- **Styling**: Tailwind CSS 3.3.6
- **Routing**: React Router DOM 6.20.0
- **Icons**: Lucide React 0.294.0

### Backend
- **Functions**: Firebase Cloud Functions (Node.js 18)
- **Database**: MongoDB Atlas (NoSQL)
- **Authentication**: Firebase Authentication
- **Storage**: Firebase Storage

### Hosting
- **Frontend**: Vercel
- **Backend**: Firebase
- **Database**: MongoDB Atlas

## 📦 Project Structure

```
├── src/
│   ├── components/      # Reusable React components
│   │   ├── Navbar.jsx
│   │   └── ProtectedRoute.jsx
│   ├── contexts/        # React Context (Auth)
│   │   └── AuthContext.jsx
│   ├── pages/          # Page components
│   │   ├── Login.jsx
│   │   ├── AdminDashboard.jsx
│   │   ├── CentralDashboard.jsx
│   │   ├── SubDashboard.jsx
│   │   └── IssuerDashboard.jsx
│   ├── api.js          # API helper functions
│   ├── firebase.js     # Firebase configuration
│   └── App.jsx         # Main application
├── functions/          # Firebase Cloud Functions
│   ├── index.js       # All 9 Cloud Functions (MongoDB)
│   └── package.json   # Includes mongodb dependency
├── storage.rules       # Storage security rules
├── vercel.json         # Vercel configuration
└── package.json        # Frontend dependencies
```

## 🔌 Cloud Functions API

The application uses **9 Cloud Functions** for all backend operations:

### Data Operations
1. `createOffice` - Create offices
2. `registerUser` - Register users
3. `submitApplication` - Submit applications
4. `approveByCentral` - Central office approval
5. `approveByIssuer` - Issue IDs

### Data Fetching
6. `getUserProfile` - Get user profile
7. `getOffices` - Fetch offices list
8. `getApplications` - Fetch applications list
9. `getStatistics` - Get dashboard statistics

See [MONGODB_MIGRATION.md](MONGODB_MIGRATION.md) for complete API reference.

## 🧪 Testing

See [SAMPLE_DATA.md](SAMPLE_DATA.md) for:
- Test user accounts
- Sample applications
- Test scenarios
- NIC formats for testing

## 📝 User Roles

| Role | Capabilities |
|------|-------------|
| **Admin** | Create all office types, register users, full system access |
| **Central Office** | Create sub offices, review applications, approve/reject |
| **Sub Office** | Create applications, upload photos, track status |
| **ID Issuer** | Final review, issue IDs, reject if needed |

## 🔄 Application Workflow

1. **Sub Office** creates application with applicant details and photo
2. Application stored in MongoDB, photo in Firebase Storage
3. **Central Office** reviews via Cloud Function and approves/rejects
4. **Central Office** forwards approved applications to ID Issuer
5. **ID Issuer** performs final review and issues ID
6. All status updates reflected in MongoDB

## 🌐 Deployment

### Prerequisites
- MongoDB Atlas cluster (free tier available)
- Firebase project
- Vercel account

### Backend (Cloud Functions)
```bash
npm run build
vercel --prod
```

### Backend (Firebase)
```bash
firebase deploy --only functions
firebase deploy --only firestore:rules
firebase deploy --only storage
```

See [DEPLOYMENT.md](DEPLOYMENT.md) for detailed instructions.

## 📄 License

This project is proprietary and confidential.

## 🤝 Contributing

This is a closed-source project. For support or feature requests, contact the system administrator.

## 📞 Support

For technical support, please contact the development team.

---

**Built for Sri Lanka Office Management System**  
Version 1.0.0 | December 2025