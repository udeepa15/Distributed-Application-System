import { useState, useEffect } from 'react';
import { submitApplication, getApplications, getOffices } from '../api';
import { storage } from '../firebase';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { useAuth } from '../contexts/AuthContext';
import Navbar from '../components/Navbar';
import { FileText, Upload, Plus, RefreshCw } from 'lucide-react';

const SubDashboard = () => {
  const { userProfile } = useAuth();
  const [applications, setApplications] = useState([]);
  const [centralOffice, setCentralOffice] = useState(null);
  const [showCreateApp, setShowCreateApp] = useState(false);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [refreshKey, setRefreshKey] = useState(0);

  // Form state
  const [applicantName, setApplicantName] = useState('');
  const [nic, setNic] = useState('');
  const [address, setAddress] = useState('');
  const [photo, setPhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState('');

  useEffect(() => {
    if (!userProfile?.officeId) return;

    const fetchData = async () => {
      try {
        console.log('🔍 User officeId:', userProfile.officeId);
        
        // Fetch applications for this sub office
        const appsResult = await getApplications({ subOfficeId: userProfile.officeId });
        setApplications(appsResult.applications || []);

        // Fetch all offices to find parent central office
        const officesResult = await getOffices();
        console.log('📋 All offices:', officesResult.offices);
        
        // Find current sub office
        const currentOffice = officesResult.offices?.find(o => {
          console.log('Comparing office:', o._id, 'with user officeId:', userProfile.officeId);
          return o._id === userProfile.officeId;
        });
        
        console.log('🏢 Current office:', currentOffice);
        
        if (currentOffice?.parentOfficeId) {
          console.log('🔗 Parent office ID:', currentOffice.parentOfficeId);
          
          // Find parent central office
          const parentOffice = officesResult.offices?.find(o => {
            console.log('Comparing parent:', o._id, 'with parentOfficeId:', currentOffice.parentOfficeId);
            return o._id === currentOffice.parentOfficeId;
          });
          
          console.log('🏛️ Parent central office:', parentOffice);
          
          if (parentOffice) {
            setCentralOffice(parentOffice);
          } else {
            console.error('❌ Parent central office not found!');
            setMessage({ type: 'error', text: 'Central office not found. Please contact admin.' });
          }
        } else {
          console.error('❌ Current office has no parent!');
          setMessage({ type: 'error', text: 'This sub office is not linked to a central office.' });
        }
      } catch (error) {
        console.error('Error fetching data:', error);
        setMessage({ type: 'error', text: 'Failed to load data' });
      }
    };

    fetchData();
  }, [userProfile, refreshKey]);

  const validateNIC = (nic) => {
    const oldNICPattern = /^[0-9]{9}[vVxX]$/;
    const newNICPattern = /^[0-9]{12}$/;
    return oldNICPattern.test(nic) || newNICPattern.test(nic);
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setMessage({ type: 'error', text: 'Photo size must be less than 5MB' });
        return;
      }
      setPhoto(file);
      setPhotoPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmitApplication = async (e) => {
    e.preventDefault();
    
    if (!validateNIC(nic)) {
      setMessage({ type: 'error', text: 'Invalid NIC format. Use format: 123456789V or 199912345678' });
      return;
    }

    if (!photo) {
      setMessage({ type: 'error', text: 'Please upload applicant photo' });
      return;
    }

    if (!centralOffice) {
      setMessage({ type: 'error', text: 'Central office not found' });
      return;
    }

    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      // Upload photo to Firebase Storage
      setUploading(true);
      const photoRef = ref(storage, `application-photos/${Date.now()}_${photo.name}`);
      await uploadBytes(photoRef, photo);
      const photoURL = await getDownloadURL(photoRef);
      setUploading(false);

      // Submit application via Cloud Function
      await submitApplication({
        applicantName,
        nic,
        address,
        photoURL,
        centralOfficeId: centralOffice._id
      });

      setMessage({ type: 'success', text: 'Application submitted successfully!' });
      
      // Reset form
      setApplicantName('');
      setNic('');
      setAddress('');
      setPhoto(null);
      setPhotoPreview('');
      
      setRefreshKey(prev => prev + 1); // Trigger data refresh
      setTimeout(() => setShowCreateApp(false), 2000);
    } catch (error) {
      console.error('Error submitting application:', error);
      setMessage({ type: 'error', text: error.message });
    } finally {
      setLoading(false);
      setUploading(false);
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      submitted: 'bg-yellow-100 text-yellow-800',
      centralApproved: 'bg-blue-100 text-blue-800',
      issuerApproved: 'bg-green-100 text-green-800',
      rejected: 'bg-red-100 text-red-800'
    };
    return badges[status] || 'bg-gray-100 text-gray-800';
  };

  const stats = {
    total: applications.length,
    submitted: applications.filter(a => a.status === 'submitted').length,
    approved: applications.filter(a => a.status === 'centralApproved' || a.status === 'issuerApproved').length,
    rejected: applications.filter(a => a.status === 'rejected').length
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar title="Sub Office Dashboard" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="card flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">Total Applications</p>
              <p className="text-3xl font-bold text-blue-600">{stats.total}</p>
            </div>
            <FileText className="text-blue-600" size={40} />
          </div>

          <div className="card flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">Pending</p>
              <p className="text-3xl font-bold text-yellow-600">{stats.submitted}</p>
            </div>
            <FileText className="text-yellow-600" size={40} />
          </div>

          <div className="card flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">Approved</p>
              <p className="text-3xl font-bold text-green-600">{stats.approved}</p>
            </div>
            <FileText className="text-green-600" size={40} />
          </div>

          <div className="card flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">Rejected</p>
              <p className="text-3xl font-bold text-red-600">{stats.rejected}</p>
            </div>
            <FileText className="text-red-600" size={40} />
          </div>
        </div>

        {/* Action Button */}
        <div className="flex gap-4 mb-8">
          <button
            onClick={() => setShowCreateApp(!showCreateApp)}
            className="btn btn-primary flex items-center space-x-2"
          >
            <Plus size={20} />
            <span>New Application</span>
          </button>
          
          <button
            onClick={() => setRefreshKey(prev => prev + 1)}
            className="btn btn-secondary flex items-center space-x-2"
          >
            <RefreshCw size={20} />
            <span>Refresh</span>
          </button>
        </div>

        {/* Messages */}
        {message.text && (
          <div className={`mb-4 p-4 rounded-lg ${message.type === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
            {message.text}
          </div>
        )}

        {/* Create Application Form */}
        {showCreateApp && (
          <div className="card mb-8">
            <h2 className="text-xl font-bold mb-4">Submit New Application</h2>
            <form onSubmit={handleSubmitApplication} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Applicant Name *
                  </label>
                  <input
                    type="text"
                    value={applicantName}
                    onChange={(e) => setApplicantName(e.target.value)}
                    className="input"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    NIC Number *
                  </label>
                  <input
                    type="text"
                    value={nic}
                    onChange={(e) => setNic(e.target.value)}
                    className="input"
                    placeholder="123456789V or 199912345678"
                    required
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Old format: 9 digits + V/X | New format: 12 digits
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Address *
                  </label>
                  <textarea
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="input"
                    placeholder="Enter full address"
                    rows="3"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Applicant Photo * (Max 5MB)
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoChange}
                    className="input"
                    required
                  />
                </div>
              </div>

              {photoPreview && (
                <div>
                  <p className="text-sm font-medium text-gray-700 mb-2">Photo Preview</p>
                  <img 
                    src={photoPreview} 
                    alt="Preview" 
                    className="w-48 h-48 object-cover rounded-lg border"
                  />
                </div>
              )}

              <div className="flex gap-4">
                <button 
                  type="submit" 
                  disabled={loading || uploading} 
                  className="btn btn-primary flex items-center space-x-2"
                >
                  {uploading && <Upload className="animate-bounce" size={20} />}
                  <span>
                    {uploading ? 'Uploading Photo...' : loading ? 'Submitting...' : 'Submit Application'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowCreateApp(false);
                    setPhotoPreview('');
                  }}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Applications List */}
        <div className="card">
          <h2 className="text-xl font-bold mb-4">My Applications</h2>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Applicant
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    NIC
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Date of Birth
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Submitted At
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {applications.map((app) => (
                  <tr key={app.id}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{app.applicantName}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {app.nic}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {app.dob}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusBadge(app.status)}`}>
                        {app.status.toUpperCase()}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {app.submittedAt?.toDate().toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SubDashboard;
