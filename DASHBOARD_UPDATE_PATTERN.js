// IMPORTANT: This file shows the pattern for updating dashboard components from Firestore to MongoDB
// Apply this pattern to all dashboard files: AdminDashboard.jsx, CentralDashboard.jsx, SubDashboard.jsx, IssuerDashboard.jsx

// ========== STEP 1: Update Imports ==========

// OLD Imports (Remove these):
// import { db } from '../firebase';
// import { collection, query, orderBy, onSnapshot, where } from 'firebase/firestore';

// NEW Imports (Add these):
import { getOffices, getApplications, getStatistics, createOffice, registerUser, submitApplication, approveByCentral, approveByIssuer } from '../api';

// Keep these (Firebase Auth and Storage still used):
import { auth, storage, functions } from '../firebase';

// ========== STEP 2: Replace onSnapshot with API Calls ==========

// OLD Pattern (Firestore onSnapshot):
/*
useEffect(() => {
  const q = query(collection(db, 'offices'), orderBy('createdAt', 'desc'));
  const unsubscribe = onSnapshot(q, (snapshot) => {
    const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    setOffices(data);
  });
  return () => unsubscribe();
}, []);
*/

// NEW Pattern (MongoDB via Cloud Functions):
useEffect(() => {
  const fetchData = async () => {
    try {
      setLoading(true);
      const result = await getOffices();
      setOffices(result.offices || []);
    } catch (error) {
      console.error('Error fetching offices:', error);
      setMessage({ type: 'error', text: 'Failed to load offices' });
    } finally {
      setLoading(false);
    }
  };
  fetchData();
}, []); // Add refreshKey to dependencies if you want manual refresh

// ========== STEP 3: Add Manual Refresh (since no real-time updates) ==========

const [refreshKey, setRefreshKey] = useState(0);

const handleRefresh = () => {
  setRefreshKey(prev => prev + 1);
};

useEffect(() => {
  // Your fetch logic here
}, [refreshKey]); // Re-fetch when refreshKey changes

// Add refresh button to UI:
/*
<button onClick={handleRefresh} className="btn btn-secondary">
  <RefreshCw className="w-4 h-4" />
  Refresh
</button>
*/

// ========== STEP 4: Update Statistics Fetching ==========

// OLD (Firestore - calculated client-side):
/*
const stats = {
  central: officesList.filter(o => o.type === 'central').length,
  sub: officesList.filter(o => o.type === 'sub').length,
  issuer: officesList.filter(o => o.type === 'issuer').length
};
setStats(stats);
*/

// NEW (MongoDB - fetched from server):
useEffect(() => {
  const fetchStats = async () => {
    try {
      const result = await getStatistics();
      setStats(result);
    } catch (error) {
      console.error('Error fetching statistics:', error);
    }
  };
  fetchStats();
}, [refreshKey]);

// ========== STEP 5: Update Create/Submit Functions ==========

// These mostly stay the same, but ensure you're using the imported API functions

const handleCreateOffice = async (e) => {
  e.preventDefault();
  setLoading(true);
  
  try {
    // API function from api.js
    const result = await createOffice({
      name: officeName,
      type: officeType,
      district: district, // Add district for central offices
      parentOfficeId: parentOfficeId || null
    });
    
    setMessage({ type: 'success', text: 'Office created successfully!' });
    
    // Trigger refresh to show new office
    setRefreshKey(prev => prev + 1);
    
    // Reset form
    setOfficeName('');
    setOfficeType('central');
    setParentOfficeId('');
  } catch (error) {
    console.error('Error creating office:', error);
    setMessage({ type: 'error', text: error.message });
  } finally {
    setLoading(false);
  }
};

// ========== STEP 6: Update Application Fetching ==========

// NEW (with filters):
useEffect(() => {
  const fetchApplications = async () => {
    try {
      setLoading(true);
      
      // You can pass filters like status
      const result = await getApplications({ status: 'pending' });
      setApplications(result.applications || []);
    } catch (error) {
      console.error('Error fetching applications:', error);
      setMessage({ type: 'error', text: 'Failed to load applications' });
    } finally {
      setLoading(false);
    }
  };
  fetchApplications();
}, [refreshKey]);

// ========== STEP 7: Update Approval Functions ==========

const handleApprove = async (applicationId, approved, rejectionReason = '', issuerOfficeId = '') => {
  setLoading(true);
  
  try {
    await approveByCentral({
      applicationId,
      approved,
      rejectionReason,
      issuerOfficeId: approved ? issuerOfficeId : null
    });
    
    setMessage({ type: 'success', text: `Application ${approved ? 'approved' : 'rejected'} successfully!` });
    
    // Refresh to show updated status
    setRefreshKey(prev => prev + 1);
  } catch (error) {
    console.error('Error approving application:', error);
    setMessage({ type: 'error', text: error.message });
  } finally {
    setLoading(false);
  }
};

// ========== COMPLETE EXAMPLE: AdminDashboard Pattern ==========

/*
import { useState, useEffect } from 'react';
import { auth, storage, functions } from '../firebase';
import { createOffice, registerUser, getOffices, getStatistics } from '../api';
import Navbar from '../components/Navbar';
import { Building2, Users, FileText, Plus, RefreshCw } from 'lucide-react';

const AdminDashboard = () => {
  const [offices, setOffices] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [refreshKey, setRefreshKey] = useState(0);

  // Fetch offices
  useEffect(() => {
    const fetchOffices = async () => {
      try {
        setLoading(true);
        const result = await getOffices();
        setOffices(result.offices || []);
      } catch (error) {
        console.error('Error fetching offices:', error);
        setMessage({ type: 'error', text: 'Failed to load offices' });
      } finally {
        setLoading(false);
      }
    };
    fetchOffices();
  }, [refreshKey]);

  // Fetch statistics
  useEffect(() => {
    const fetchStats = async () => {
      try {
        const result = await getStatistics();
        setStats(result);
      } catch (error) {
        console.error('Error fetching statistics:', error);
      }
    };
    fetchStats();
  }, [refreshKey]);

  const handleRefresh = () => {
    setRefreshKey(prev => prev + 1);
  };

  const handleCreateOffice = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      await createOffice({
        name: officeName,
        type: officeType,
        district: district,
        parentOfficeId: parentOfficeId || null
      });
      
      setMessage({ type: 'success', text: 'Office created successfully!' });
      setRefreshKey(prev => prev + 1); // Refresh data
      
      // Reset form
      setOfficeName('');
      setOfficeType('central');
      setDistrict('');
      setParentOfficeId('');
    } catch (error) {
      console.error('Error creating office:', error);
      setMessage({ type: 'error', text: error.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <Navbar />
      <div className="container">
        <div className="flex justify-between items-center mb-6">
          <h1>Admin Dashboard</h1>
          <button onClick={handleRefresh} className="btn btn-secondary">
            <RefreshCw className="w-4 h-4" />
            Refresh
          </button>
        </div>

        // ... rest of component
      </div>
    </div>
  );
};

export default AdminDashboard;
*/

// ========== KEY DIFFERENCES SUMMARY ==========

/*
1. NO more Firestore imports (collection, query, onSnapshot, etc.)
2. NO more direct database access
3. ALL data fetched via Cloud Functions (API calls)
4. ADD manual refresh functionality (no real-time updates)
5. ADD proper error handling for all API calls
6. ADD loading states
7. Statistics fetched from server (not calculated client-side)
8. Office/Application creation triggers manual refresh
*/

// ========== CHECKLIST FOR EACH DASHBOARD ==========

/*
□ Remove Firestore imports
□ Add API imports from '../api'
□ Replace onSnapshot with async/await API calls
□ Add refreshKey state
□ Add handleRefresh function
□ Add refresh button to UI
□ Update useEffect to use fetchData pattern
□ Add loading states
□ Add error handling
□ Fetch statistics from getStatistics() API
□ Trigger refresh after create/update operations
□ Test all CRUD operations
*/
