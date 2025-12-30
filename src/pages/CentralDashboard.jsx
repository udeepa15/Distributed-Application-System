import { useState, useEffect } from 'react';
import { createOffice, getOffices, getApplications, approveByCentral } from '../api';
import { useAuth } from '../contexts/AuthContext';
import Navbar from '../components/Navbar';
import { Building2, FileText, CheckCircle, XCircle, Plus, RefreshCw } from 'lucide-react';

const CentralDashboard = () => {
  const { userProfile } = useAuth();
  const [applications, setApplications] = useState([]);
  const [subOffices, setSubOffices] = useState([]);
  const [issuerOffices, setIssuerOffices] = useState([]);
  const [showCreateSubOffice, setShowCreateSubOffice] = useState(false);
  const [selectedApp, setSelectedApp] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [refreshKey, setRefreshKey] = useState(0);

  // Form state
  const [subOfficeName, setSubOfficeName] = useState('');

  useEffect(() => {
    if (!userProfile?.officeId) return;

    const fetchData = async () => {
      try {
        // Fetch applications for this central office
        const appsResult = await getApplications({ centralOfficeId: userProfile.officeId });
        console.log('📋 Central Office Applications:', appsResult.applications);
        console.log('📋 Application count:', appsResult.applications?.length || 0);
        if (appsResult.applications?.length > 0) {
          console.log('📋 First application status:', appsResult.applications[0].status);
          console.log('📋 First application data:', appsResult.applications[0]);
        }
        setApplications(appsResult.applications || []);

        // Fetch sub offices
        const subsResult = await getOffices({ parentOfficeId: userProfile.officeId });
        setSubOffices(subsResult.offices || []);

        // Fetch issuer offices
        const issuersResult = await getOffices({ type: 'issuer' });
        setIssuerOffices(issuersResult.offices || []);
      } catch (error) {
        console.error('Error fetching data:', error);
        setMessage({ type: 'error', text: 'Failed to load data' });
      }
    };

    fetchData();
  }, [userProfile, refreshKey]);

  const handleCreateSubOffice = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      await createOffice({
        name: subOfficeName,
        type: 'sub',
        parentOfficeId: userProfile.officeId
      });

      setMessage({ type: 'success', text: 'Sub office created successfully!' });
      setSubOfficeName('');
      setRefreshKey(prev => prev + 1); // Trigger data refresh
      setTimeout(() => setShowCreateSubOffice(false), 2000);
    } catch (error) {
      console.error('Error creating sub office:', error);
      setMessage({ type: 'error', text: error.message });
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (appId, issuerOfficeId) => {
    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      await approveByCentral({
        applicationId: appId,
        issuerOfficeId,
        approved: true
      });

      setMessage({ type: 'success', text: 'Application approved!' });
      setSelectedApp(null);
      setRefreshKey(prev => prev + 1); // Trigger data refresh
    } catch (error) {
      console.error('Error approving application:', error);
      setMessage({ type: 'error', text: error.message });
    } finally {
      setLoading(false);
    }
  };

  const handleReject = async (appId, rejectionReason) => {
    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      await approveByCentral({
        applicationId: appId,
        approved: false,
        rejectionReason
      });

      setMessage({ type: 'success', text: 'Application rejected!' });
      setSelectedApp(null);
      setRefreshKey(prev => prev + 1); // Trigger data refresh
    } catch (error) {
      console.error('Error rejecting application:', error);
      setMessage({ type: 'error', text: error.message });
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      pending: 'bg-yellow-100 text-yellow-800',
      submitted: 'bg-yellow-100 text-yellow-800',
      centralApproved: 'bg-blue-100 text-blue-800',
      issuerApproved: 'bg-green-100 text-green-800',
      rejected: 'bg-red-100 text-red-800'
    };
    return badges[status] || 'bg-gray-100 text-gray-800';
  };

  const stats = {
    submitted: applications.filter(a => a.status === 'submitted' || a.status === 'pending').length,
    approved: applications.filter(a => a.status === 'centralApproved').length,
    rejected: applications.filter(a => a.status === 'rejected').length
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar title="Central Office Dashboard" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="card flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">Sub Offices</p>
              <p className="text-3xl font-bold text-blue-600">{subOffices.length}</p>
            </div>
            <Building2 className="text-blue-600" size={40} />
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
            <CheckCircle className="text-green-600" size={40} />
          </div>

          <div className="card flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">Rejected</p>
              <p className="text-3xl font-bold text-red-600">{stats.rejected}</p>
            </div>
            <XCircle className="text-red-600" size={40} />
          </div>
        </div>

        {/* Action Button */}
        <div className="flex gap-4 mb-8">
          <button
            onClick={() => setShowCreateSubOffice(!showCreateSubOffice)}
            className="btn btn-primary flex items-center space-x-2"
          >
            <Plus size={20} />
            <span>Create Sub Office</span>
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

        {/* Create Sub Office Form */}
        {showCreateSubOffice && (
          <div className="card mb-8">
            <h2 className="text-xl font-bold mb-4">Create Sub Office</h2>
            <form onSubmit={handleCreateSubOffice} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Office Name</label>
                <input
                  type="text"
                  value={subOfficeName}
                  onChange={(e) => setSubOfficeName(e.target.value)}
                  className="input"
                  required
                />
              </div>

              <div className="flex gap-4">
                <button type="submit" disabled={loading} className="btn btn-primary">
                  {loading ? 'Creating...' : 'Create Sub Office'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowCreateSubOffice(false)}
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
          <h2 className="text-xl font-bold mb-4">Applications</h2>
          {applications.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <FileText size={48} className="mx-auto mb-2 text-gray-400" />
              <p>No applications yet</p>
            </div>
          ) : (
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
                    Sub Office
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {applications.map((app) => (
                  <tr key={app._id}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{app.applicantName}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {app.nic}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {subOffices.find(o => o._id === app.subOfficeId)?.name || 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusBadge(app.status)}`}>
                        {app.status.toUpperCase()}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      {(app.status === 'submitted' || app.status === 'pending') ? (
                        <button
                          onClick={() => setSelectedApp(app)}
                          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
                        >
                          Review
                        </button>
                      ) : app.status === 'centralApproved' ? (
                        <span className="text-green-600 font-medium">Approved</span>
                      ) : app.status === 'rejected' ? (
                        <span className="text-red-600 font-medium">Rejected</span>
                      ) : (
                        <span className="text-gray-400">-</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          )}
        </div>

        {/* Review Modal */}
        {selectedApp && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg max-w-2xl w-full p-6">
              <h2 className="text-2xl font-bold mb-4">Review Application</h2>
              
              <div className="space-y-4 mb-6">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-600">Applicant Name</p>
                    <p className="font-medium">{selectedApp.applicantName}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">NIC</p>
                    <p className="font-medium">{selectedApp.nic}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Address</p>
                    <p className="font-medium">{selectedApp.address}</p>
                  </div>
                </div>

                {selectedApp.photoURL && (
                  <div>
                    <p className="text-sm text-gray-600 mb-2">Applicant Photo</p>
                    <img 
                      src={selectedApp.photoURL} 
                      alt="Applicant" 
                      className="w-48 h-48 object-cover rounded-lg border"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Assign to Issuer Office
                  </label>
                  <select
                    id="issuerSelect"
                    className="input"
                    defaultValue=""
                  >
                    <option value="">Select Issuer Office</option>
                    {issuerOffices.map(office => (
                      <option key={office._id} value={office._id}>{office.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex gap-4">
                <button
                  onClick={() => {
                    const issuerSelect = document.getElementById('issuerSelect');
                    if (issuerSelect.value) {
                      handleApprove(selectedApp._id, issuerSelect.value);
                    } else {
                      alert('Please select an issuer office');
                    }
                  }}
                  disabled={loading}
                  className="btn btn-success"
                >
                  Approve & Forward
                </button>
                <button
                  onClick={() => {
                    const reason = prompt('Enter rejection reason:');
                    if (reason) {
                      handleReject(selectedApp._id, reason);
                    }
                  }}
                  disabled={loading}
                  className="btn btn-danger"
                >
                  Reject
                </button>
                <button
                  onClick={() => setSelectedApp(null)}
                  className="btn btn-secondary"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CentralDashboard;
