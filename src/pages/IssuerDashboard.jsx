import { useState, useEffect } from 'react';
import { getApplications, approveByIssuer } from '../api';
import { useAuth } from '../contexts/AuthContext';
import Navbar from '../components/Navbar';
import { FileText, CheckCircle, XCircle, RefreshCw } from 'lucide-react';

const IssuerDashboard = () => {
  const { userProfile } = useAuth();
  const [applications, setApplications] = useState([]);
  const [selectedApp, setSelectedApp] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    if (!userProfile?.officeId) return;

    const fetchData = async () => {
      try {
        // Fetch applications assigned to this issuer office
        const appsResult = await getApplications({ issuerOfficeId: userProfile.officeId });
        setApplications(appsResult.applications || []);
      } catch (error) {
        console.error('Error fetching applications:', error);
        setMessage({ type: 'error', text: 'Failed to load applications' });
      }
    };

    fetchData();
  }, [userProfile, refreshKey]);

  const handleApprove = async (appId) => {
    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      await approveByIssuer({
        appId,
        approved: true
      });

      setMessage({ type: 'success', text: 'ID issued successfully!' });
      setSelectedApp(null);
      setRefreshKey(prev => prev + 1); // Trigger data refresh
    } catch (error) {
      console.error('Error issuing ID:', error);
      setMessage({ type: 'error', text: error.message });
    } finally {
      setLoading(false);
    }
  };

  const handleReject = async (appId, rejectionReason) => {
    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      await approveByIssuer({
        appId,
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
      centralApproved: 'bg-blue-100 text-blue-800',
      issuerApproved: 'bg-green-100 text-green-800',
      rejected: 'bg-red-100 text-red-800'
    };
    return badges[status] || 'bg-gray-100 text-gray-800';
  };

  const stats = {
    pending: applications.filter(a => a.status === 'centralApproved').length,
    issued: applications.filter(a => a.status === 'issuerApproved').length,
    rejected: applications.filter(a => a.status === 'rejected').length
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar title="ID Issuer Dashboard" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="card flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">Pending Approval</p>
              <p className="text-3xl font-bold text-yellow-600">{stats.pending}</p>
            </div>
            <FileText className="text-yellow-600" size={40} />
          </div>

          <div className="card flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">IDs Issued</p>
              <p className="text-3xl font-bold text-green-600">{stats.issued}</p>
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

        {/* Refresh Button */}
        <div className="mb-8">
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

        {/* Applications List */}
        <div className="card">
          <h2 className="text-xl font-bold mb-4">Applications for Review</h2>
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
                    Actions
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
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      {app.status === 'centralApproved' && (
                        <button
                          onClick={() => setSelectedApp(app)}
                          className="text-blue-600 hover:text-blue-900"
                        >
                          Review & Issue
                        </button>
                      )}
                      {app.status === 'issuerApproved' && (
                        <span className="text-green-600 font-medium">ID Issued</span>
                      )}
                      {app.status === 'rejected' && (
                        <span className="text-red-600">Rejected</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Review Modal */}
        {selectedApp && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg max-w-2xl w-full p-6">
              <h2 className="text-2xl font-bold mb-4">Final Review & Issue ID</h2>
              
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
                    <p className="text-sm text-gray-600">Date of Birth</p>
                    <p className="font-medium">{selectedApp.dob}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Status</p>
                    <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusBadge(selectedApp.status)}`}>
                      {selectedApp.status.toUpperCase()}
                    </span>
                  </div>
                </div>

                {selectedApp.photoURL && (
                  <div>
                    <p className="text-sm text-gray-600 mb-2">Applicant Photo</p>
                    <img 
                      src={selectedApp.photoURL} 
                      alt="Applicant" 
                      className="w-64 h-64 object-cover rounded-lg border shadow-md"
                    />
                  </div>
                )}

                <div className="bg-blue-50 p-4 rounded-lg">
                  <p className="text-sm text-blue-800">
                    ✓ Approved by Central Office on {selectedApp.centralApprovedAt?.toDate().toLocaleDateString()}
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <button
                  onClick={() => handleApprove(selectedApp.id)}
                  disabled={loading}
                  className="btn btn-success flex items-center space-x-2"
                >
                  <CheckCircle size={20} />
                  <span>Issue ID</span>
                </button>
                <button
                  onClick={() => {
                    const reason = prompt('Enter rejection reason:');
                    if (reason) {
                      handleReject(selectedApp.id, reason);
                    }
                  }}
                  disabled={loading}
                  className="btn btn-danger flex items-center space-x-2"
                >
                  <XCircle size={20} />
                  <span>Reject</span>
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

export default IssuerDashboard;
