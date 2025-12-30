const functions = require('firebase-functions');
const admin = require('firebase-admin');
const { MongoClient, ObjectId } = require('mongodb');

admin.initializeApp();

// MongoDB connection
let mongoClient = null;
let db = null;

// Initialize MongoDB connection
const connectToMongoDB = async () => {
  if (db) return db;
  
  const uri = functions.config().mongodb?.uri || process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MongoDB URI not configured. Set it with: firebase functions:config:set mongodb.uri="your_connection_string"');
  }
  
  mongoClient = new MongoClient(uri);
  await mongoClient.connect();
  db = mongoClient.db('office_system');
  
  // Create indexes
  await db.collection('users').createIndex({ uid: 1 }, { unique: true });
  await db.collection('users').createIndex({ email: 1 }, { unique: true });
  await db.collection('offices').createIndex({ type: 1 });
  await db.collection('offices').createIndex({ parentOfficeId: 1 });
  await db.collection('applications').createIndex({ subOfficeId: 1 });
  await db.collection('applications').createIndex({ centralOfficeId: 1 });
  await db.collection('applications').createIndex({ issuerOfficeId: 1 });
  await db.collection('applications').createIndex({ status: 1 });
  
  return db;
};

// NIC Validation for Sri Lanka
const validateNIC = (nic) => {
  // Old NIC: 9 digits + V/X (e.g., 123456789V)
  const oldNICPattern = /^[0-9]{9}[vVxX]$/;
  // New NIC: 12 digits (e.g., 199912345678)
  const newNICPattern = /^[0-9]{12}$/;
  
  return oldNICPattern.test(nic) || newNICPattern.test(nic);
};

// Create Office (Admin or Central Office only)
exports.createOffice = functions.https.onCall(async (data, context) => {
  // Check authentication
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'User must be authenticated');
  }

  const { name, type, district, parentOfficeId } = data;
  const uid = context.auth.uid;

  // Validate input
  if (!name || !type) {
    throw new functions.https.HttpsError('invalid-argument', 'Name and type are required');
  }

  if (!['central', 'sub', 'issuer'].includes(type)) {
    throw new functions.https.HttpsError('invalid-argument', 'Invalid office type');
  }

  try {
    const database = await connectToMongoDB();
    
    // Get user data
    const user = await database.collection('users').findOne({ uid });
    if (!user) {
      throw new functions.https.HttpsError('not-found', 'User not found');
    }

    const userRole = user.role;

    // Permission check
    if (userRole === 'admin') {
      // Admin can create any type of office
      if (type === 'central' && !district) {
        throw new functions.https.HttpsError('invalid-argument', 'District required for central office');
      }
    } else if (userRole === 'central' && type === 'sub') {
      // Central office can create sub offices
      if (!parentOfficeId) {
        throw new functions.https.HttpsError('invalid-argument', 'Parent office ID required for sub office');
      }
      // Verify the parent office is the user's office
      if (parentOfficeId !== user.officeId) {
        throw new functions.https.HttpsError('permission-denied', 'Can only create sub offices under your own office');
      }
    } else {
      throw new functions.https.HttpsError('permission-denied', 'Insufficient permissions');
    }

    // Create office
    const officeData = {
      name,
      type,
      district: district || null,
      parentOfficeId: parentOfficeId || null,
      createdBy: uid,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    const result = await database.collection('offices').insertOne(officeData);
    officeData._id = result.insertedId;
    officeData.id = result.insertedId.toString();

    return { success: true, officeId: officeData.id, office: officeData };
  } catch (error) {
    console.error('Error creating office:', error);
    throw new functions.https.HttpsError('internal', error.message);
  }
});

// Register User (Admin only)
exports.registerUser = functions.https.onCall(async (data, context) => {
  // Check authentication
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'User must be authenticated');
  }

  const { email, password, name, role, officeId } = data;
  const uid = context.auth.uid;

  // Validate input
  if (!email || !password || !name || !role) {
    throw new functions.https.HttpsError('invalid-argument', 'All fields are required');
  }

  if (!['admin', 'central', 'sub', 'issuer'].includes(role)) {
    throw new functions.https.HttpsError('invalid-argument', 'Invalid role');
  }

  if (role !== 'admin' && !officeId) {
    throw new functions.https.HttpsError('invalid-argument', 'Office ID required for non-admin users');
  }

  try {
    const database = await connectToMongoDB();
    
    // Get current user data
    const currentUser = await database.collection('users').findOne({ uid });
    if (!currentUser || currentUser.role !== 'admin') {
      throw new functions.https.HttpsError('permission-denied', 'Only admins can register users');
    }

    // Create Firebase Auth user
    const userRecord = await admin.auth().createUser({
      email,
      password,
      displayName: name
    });

    // Create MongoDB user document
    const userData = {
      uid: userRecord.uid,
      email,
      name,
      role,
      officeId: officeId || null,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    await database.collection('users').insertOne(userData);

    return { success: true, uid: userRecord.uid };
  } catch (error) {
    console.error('Error registering user:', error);
    throw new functions.https.HttpsError('internal', error.message);
  }
});

// Submit Application (Sub Office only)
exports.submitApplication = functions.https.onCall(async (data, context) => {
  // Check authentication
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'User must be authenticated');
  }

  const { applicantName, nic, address, photoURL, parentNIC, parentName } = data;
  const uid = context.auth.uid;

  // Validate input
  if (!applicantName || !nic || !address || !photoURL) {
    throw new functions.https.HttpsError('invalid-argument', 'All required fields must be provided');
  }

  // Validate NIC
  if (!validateNIC(nic)) {
    throw new functions.https.HttpsError('invalid-argument', 'Invalid NIC format');
  }

  try {
    const database = await connectToMongoDB();
    
    // Get user data
    const user = await database.collection('users').findOne({ uid });
    if (!user) {
      throw new functions.https.HttpsError('not-found', 'User not found');
    }

    if (user.role !== 'sub') {
      throw new functions.https.HttpsError('permission-denied', 'Only sub office users can submit applications');
    }

    // Get sub office details
    const subOffice = await database.collection('offices').findOne({ 
      _id: new ObjectId(user.officeId)
    });
    
    if (!subOffice) {
      throw new functions.https.HttpsError('not-found', 'Office not found');
    }

    // Create application
    const applicationData = {
      applicantName,
      nic,
      address,
      photoURL,
      parentNIC: parentNIC || null,
      parentName: parentName || null,
      subOfficeId: user.officeId,
      centralOfficeId: subOffice.parentOfficeId,
      submittedBy: uid,
      status: 'pending',
      createdAt: new Date(),
      updatedAt: new Date()
    };

    const result = await database.collection('applications').insertOne(applicationData);
    applicationData._id = result.insertedId;
    applicationData.id = result.insertedId.toString();

    return { success: true, applicationId: applicationData.id };
  } catch (error) {
    console.error('Error submitting application:', error);
    throw new functions.https.HttpsError('internal', error.message);
  }
});

// Approve by Central Office
exports.approveByCentral = functions.https.onCall(async (data, context) => {
  // Check authentication
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'User must be authenticated');
  }

  const { applicationId, approved, rejectionReason, issuerOfficeId } = data;
  const uid = context.auth.uid;

  // Validate input
  if (!applicationId) {
    throw new functions.https.HttpsError('invalid-argument', 'Application ID is required');
  }

  if (approved && !issuerOfficeId) {
    throw new functions.https.HttpsError('invalid-argument', 'Issuer office ID required for approval');
  }

  try {
    const database = await connectToMongoDB();
    
    // Get user data
    const user = await database.collection('users').findOne({ uid });
    if (!user) {
      throw new functions.https.HttpsError('not-found', 'User not found');
    }

    if (user.role !== 'central') {
      throw new functions.https.HttpsError('permission-denied', 'Only central office users can approve applications');
    }

    // Get application
    const application = await database.collection('applications').findOne({
      _id: new ObjectId(applicationId)
    });

    if (!application) {
      throw new functions.https.HttpsError('not-found', 'Application not found');
    }

    // Verify application belongs to this central office
    if (application.centralOfficeId !== user.officeId) {
      throw new functions.https.HttpsError('permission-denied', 'You can only approve applications from your sub offices');
    }

    // Update application
    const updateData = {
      centralApprovedBy: uid,
      centralApprovedAt: new Date(),
      updatedAt: new Date()
    };

    if (approved) {
      updateData.status = 'centralApproved';
      updateData.issuerOfficeId = issuerOfficeId;
    } else {
      updateData.status = 'rejected';
      updateData.rejectionReason = rejectionReason;
    }

    await database.collection('applications').updateOne(
      { _id: new ObjectId(applicationId) },
      { $set: updateData }
    );

    return { success: true };
  } catch (error) {
    console.error('Error approving application:', error);
    throw new functions.https.HttpsError('internal', error.message);
  }
});

// Approve by Issuer Office (Issue ID or Reject)
exports.approveByIssuer = functions.https.onCall(async (data, context) => {
  // Check authentication
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'User must be authenticated');
  }

  const { applicationId, approved, rejectionReason } = data;
  const uid = context.auth.uid;

  // Validate input
  if (!applicationId) {
    throw new functions.https.HttpsError('invalid-argument', 'Application ID is required');
  }

  try {
    const database = await connectToMongoDB();
    
    // Get user data
    const user = await database.collection('users').findOne({ uid });
    if (!user) {
      throw new functions.https.HttpsError('not-found', 'User not found');
    }

    if (user.role !== 'issuer') {
      throw new functions.https.HttpsError('permission-denied', 'Only issuer office users can issue IDs');
    }

    // Get application
    const application = await database.collection('applications').findOne({
      _id: new ObjectId(applicationId)
    });

    if (!application) {
      throw new functions.https.HttpsError('not-found', 'Application not found');
    }

    // Verify application is assigned to this issuer office
    if (application.issuerOfficeId !== user.officeId) {
      throw new functions.https.HttpsError('permission-denied', 'You can only process applications assigned to your office');
    }

    // Update application
    const updateData = {
      issuerApprovedBy: uid,
      issuerApprovedAt: new Date(),
      updatedAt: new Date()
    };

    if (approved) {
      updateData.status = 'issued';
    } else {
      updateData.status = 'rejected';
      updateData.rejectionReason = rejectionReason;
    }

    await database.collection('applications').updateOne(
      { _id: new ObjectId(applicationId) },
      { $set: updateData }
    );

    return { success: true };
  } catch (error) {
    console.error('Error issuing ID:', error);
    throw new functions.https.HttpsError('internal', error.message);
  }
});

// Get User Profile
exports.getUserProfile = functions.https.onCall(async (data, context) => {
  // Check authentication
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'User must be authenticated');
  }

  const uid = context.auth.uid;

  try {
    const database = await connectToMongoDB();
    
    // Get user data
    const user = await database.collection('users').findOne({ uid });
    if (!user) {
      throw new functions.https.HttpsError('not-found', 'User not found');
    }

    // Get office data if user has one
    let office = null;
    if (user.officeId) {
      office = await database.collection('offices').findOne({
        _id: new ObjectId(user.officeId)
      });
    }

    return {
      user: {
        uid: user.uid,
        email: user.email,
        name: user.name,
        role: user.role,
        officeId: user.officeId
      },
      office: office ? {
        id: office._id.toString(),
        name: office.name,
        type: office.type,
        district: office.district,
        parentOfficeId: office.parentOfficeId
      } : null
    };
  } catch (error) {
    console.error('Error getting user profile:', error);
    throw new functions.https.HttpsError('internal', error.message);
  }
});

// Get Offices (for listing)
exports.getOffices = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'User must be authenticated');
  }

  const { type, parentOfficeId } = data;
  const uid = context.auth.uid;

  try {
    const database = await connectToMongoDB();
    
    const user = await database.collection('users').findOne({ uid });
    if (!user) {
      throw new functions.https.HttpsError('not-found', 'User not found');
    }

    let query = {};
    
    // Filter based on user role
    if (user.role === 'admin') {
      // Admin can see all offices
      if (type) query.type = type;
      if (parentOfficeId) query.parentOfficeId = parentOfficeId;
    } else if (user.role === 'central') {
      // Central can see their own office, sub offices, and can filter by type
      if (type) {
        // If type is specified, filter only by type (e.g., for issuer offices)
        query.type = type;
      } else {
        // Otherwise show own office and sub offices
        query.$or = [
          { _id: new ObjectId(user.officeId) },
          { parentOfficeId: user.officeId }
        ];
      }
    } else if (user.role === 'sub') {
      // Sub office can see their own office and parent central office
      const subOffice = await database.collection('offices').findOne({ _id: new ObjectId(user.officeId) });
      if (subOffice?.parentOfficeId) {
        query.$or = [
          { _id: new ObjectId(user.officeId) },
          { _id: new ObjectId(subOffice.parentOfficeId) }
        ];
      } else {
        query._id = new ObjectId(user.officeId);
      }
    } else {
      // Other roles (issuer) can only see their own office
      query._id = new ObjectId(user.officeId);
    }

    const offices = await database.collection('offices')
      .find(query)
      .sort({ createdAt: -1 })
      .toArray();

    return {
      offices: offices.map(office => ({
        _id: office._id.toString(),
        id: office._id.toString(), // Keep both for compatibility
        name: office.name,
        type: office.type,
        district: office.district,
        parentOfficeId: office.parentOfficeId,
        createdAt: office.createdAt
      }))
    };
  } catch (error) {
    console.error('Error getting offices:', error);
    throw new functions.https.HttpsError('internal', error.message);
  }
});

// Get Applications (for listing)
exports.getApplications = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'User must be authenticated');
  }

  const { status } = data;
  const uid = context.auth.uid;

  try {
    const database = await connectToMongoDB();
    
    const user = await database.collection('users').findOne({ uid });
    if (!user) {
      throw new functions.https.HttpsError('not-found', 'User not found');
    }

    let query = {};
    
    // Filter based on user role
    if (user.role === 'admin') {
      // Admin can see all applications
      if (status) query.status = status;
    } else if (user.role === 'central') {
      // Central can see applications from their sub offices
      query.centralOfficeId = user.officeId;
      if (status) query.status = status;
    } else if (user.role === 'sub') {
      // Sub office can see their own applications
      query.subOfficeId = user.officeId;
      if (status) query.status = status;
    } else if (user.role === 'issuer') {
      // Issuer can see applications assigned to them
      query.issuerOfficeId = user.officeId;
      query.status = { $in: ['centralApproved', 'issued'] };
    }

    const applications = await database.collection('applications')
      .find(query)
      .sort({ createdAt: -1 })
      .toArray();

    return {
      applications: applications.map(app => ({
        _id: app._id.toString(),
        id: app._id.toString(), // Keep both for compatibility
        applicantName: app.applicantName,
        nic: app.nic,
        address: app.address,
        photoURL: app.photoURL,
        parentNIC: app.parentNIC,
        parentName: app.parentName,
        status: app.status,
        subOfficeId: app.subOfficeId,
        centralOfficeId: app.centralOfficeId,
        issuerOfficeId: app.issuerOfficeId,
        rejectionReason: app.rejectionReason,
        createdAt: app.createdAt
      }))
    };
  } catch (error) {
    console.error('Error getting applications:', error);
    throw new functions.https.HttpsError('internal', error.message);
  }
});

// Get Statistics (for dashboards)
exports.getStatistics = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'User must be authenticated');
  }

  const uid = context.auth.uid;

  try {
    const database = await connectToMongoDB();
    
    const user = await database.collection('users').findOne({ uid });
    if (!user) {
      throw new functions.https.HttpsError('not-found', 'User not found');
    }

    const stats = {};

    if (user.role === 'admin') {
      stats.totalOffices = await database.collection('offices').countDocuments();
      stats.centralOffices = await database.collection('offices').countDocuments({ type: 'central' });
      stats.subOffices = await database.collection('offices').countDocuments({ type: 'sub' });
      stats.issuerOffices = await database.collection('offices').countDocuments({ type: 'issuer' });
      stats.totalUsers = await database.collection('users').countDocuments();
      stats.totalApplications = await database.collection('applications').countDocuments();
    } else if (user.role === 'central') {
      stats.subOffices = await database.collection('offices').countDocuments({ parentOfficeId: user.officeId });
      stats.totalApplications = await database.collection('applications').countDocuments({ centralOfficeId: user.officeId });
      stats.pendingApplications = await database.collection('applications').countDocuments({ 
        centralOfficeId: user.officeId, 
        status: 'pending' 
      });
    } else if (user.role === 'sub') {
      stats.totalApplications = await database.collection('applications').countDocuments({ subOfficeId: user.officeId });
      stats.approvedApplications = await database.collection('applications').countDocuments({ 
        subOfficeId: user.officeId, 
        status: { $in: ['centralApproved', 'issued'] }
      });
    } else if (user.role === 'issuer') {
      stats.assignedApplications = await database.collection('applications').countDocuments({ 
        issuerOfficeId: user.officeId, 
        status: 'centralApproved' 
      });
      stats.issuedIDs = await database.collection('applications').countDocuments({ 
        issuerOfficeId: user.officeId, 
        status: 'issued' 
      });
    }

    return stats;
  } catch (error) {
    console.error('Error getting statistics:', error);
    throw new functions.https.HttpsError('internal', error.message);
  }
});
