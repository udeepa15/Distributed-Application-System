import { useState, useEffect } from 'react';
import { createOffice, getOffices, registerUser } from '../api';
import Navbar from '../components/Navbar';
import { Building2, Users, FileText, Plus, RefreshCw } from 'lucide-react';

const AdminDashboard = () => {
  const [offices, setOffices] = useState([]);
  const [stats, setStats] = useState({ central: 0, sub: 0, issuer: 0 });
  const [showCreateOffice, setShowCreateOffice] = useState(false);
  const [showCreateUser, setShowCreateUser] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [refreshKey, setRefreshKey] = useState(0);

  // Office form state
  const [officeName, setOfficeName] = useState('');
  const [officeType, setOfficeType] = useState('central');
  const [officeDistrict, setOfficeDistrict] = useState('');
  const [parentOfficeId, setParentOfficeId] = useState('');

  // User form state
  const [userName, setUserName] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [userPassword, setUserPassword] = useState('');
  const [userRole, setUserRole] = useState('central');
  const [userOfficeId, setUserOfficeId] = useState('');

  // Fetch offices from MongoDB via Cloud Functions
  useEffect(() => {
    const fetchOffices = async () => {
      try {
        const result = await getOffices();
        const officesList = result.offices || [];
        setOffices(officesList);

        // Calculate stats
        const stats = {
          central: officesList.filter(o => o.type === 'central').length,
          sub: officesList.filter(o => o.type === 'sub').length,
          issuer: officesList.filter(o => o.type === 'issuer').length
        };
        setStats(stats);
      } catch (error) {
        console.error('Error fetching offices:', error);
        setMessage({ type: 'error', text: 'Failed to load offices' });
      }
    };

    fetchOffices();
  }, [refreshKey]);

  const handleCreateOffice = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      await createOffice({
        name: officeName,
        type: officeType,
        district: officeType === 'central' ? officeDistrict : null,
        parentOfficeId: parentOfficeId || null
      });

      setMessage({ type: 'success', text: 'Office created successfully!' });
      setOfficeName('');
      setOfficeType('central');
      setOfficeDistrict('');
      setParentOfficeId('');
      setRefreshKey(prev => prev + 1); // Trigger data refresh
      setTimeout(() => setShowCreateOffice(false), 2000);
    } catch (error) {
      console.error('Error creating office:', error);
      setMessage({ type: 'error', text: error.message });
    } finally {
      setLoading(false);
    }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      await registerUser({
        email: userEmail,
        password: userPassword,
        name: userName,
        role: userRole,
        officeId: userRole === 'admin' ? null : userOfficeId
      });

      setMessage({ type: 'success', text: 'User registered successfully!' });
      setUserName('');
      setUserEmail('');
      setUserPassword('');
      setUserRole('central');
      setUserOfficeId('');
      setTimeout(() => setShowCreateUser(false), 2000);
    } catch (error) {
      console.error('Error creating user:', error);
      setMessage({ type: 'error', text: error.message });
    } finally {
      setLoading(false);
    }
  };

  const getOfficeTypeBadge = (type) => {
    const badges = {
      central: 'bg-blue-100 text-blue-800',
      sub: 'bg-green-100 text-green-800',
      issuer: 'bg-orange-100 text-orange-800'
    };
    return badges[type] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar title="Admin Dashboard" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="card flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">Central Offices</p>
              <p className="text-3xl font-bold text-blue-600">{stats.central}</p>
            </div>
            <Building2 className="text-blue-600" size={40} />
          </div>

          <div className="card flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">Sub Offices</p>
              <p className="text-3xl font-bold text-green-600">{stats.sub}</p>
            </div>
            <Building2 className="text-green-600" size={40} />
          </div>

          <div className="card flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">ID Issuers</p>
              <p className="text-3xl font-bold text-orange-600">{stats.issuer}</p>
            </div>
            <FileText className="text-orange-600" size={40} />
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-4 mb-8">
          <button
            onClick={() => setShowCreateOffice(!showCreateOffice)}
            className="btn btn-primary flex items-center space-x-2"
          >
            <Plus size={20} />
            <span>Create Office</span>
          </button>

          <button
            onClick={() => setShowCreateUser(!showCreateUser)}
            className="btn btn-secondary flex items-center space-x-2"
          >
            <Users size={20} />
            <span>Register User</span>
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

        {/* Create Office Form */}
        {showCreateOffice && (
          <div className="card mb-8">
            <h2 className="text-xl font-bold mb-4">Create Office</h2>
            <form onSubmit={handleCreateOffice} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Office Name</label>
                <input
                  type="text"
                  value={officeName}
                  onChange={(e) => setOfficeName(e.target.value)}
                  className="input"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Office Type</label>
                <select
                  value={officeType}
                  onChange={(e) => setOfficeType(e.target.value)}
                  className="input"
                  required
                >
                  <option value="central">Central Office</option>
                  <option value="sub">Sub Office</option>
                  <option value="issuer">ID Issuer</option>
                </select>
              </div>

              {officeType === 'central' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">District</label>
                  <input
                    type="text"
                    value={officeDistrict}
                    onChange={(e) => setOfficeDistrict(e.target.value)}
                    className="input"
                    placeholder="e.g., Colombo, Kandy, Galle"
                    required
                  />
                </div>
              )}

              {officeType === 'sub' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Parent Office</label>
                  <select
                    value={parentOfficeId}
                    onChange={(e) => setParentOfficeId(e.target.value)}
                    className="input"
                    required
                  >
                    <option value="">Select Central Office</option>
                    {offices.filter(o => o.type === 'central').map(office => (
                      <option key={office.id} value={office.id}>{office.name}</option>
                    ))}
                  </select>
                </div>
              )}

              <div className="flex gap-4">
                <button type="submit" disabled={loading} className="btn btn-primary">
                  {loading ? 'Creating...' : 'Create Office'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowCreateOffice(false)}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Create User Form */}
        {showCreateUser && (
          <div className="card mb-8">
            <h2 className="text-xl font-bold mb-4">Register User</h2>
            <form onSubmit={handleCreateUser} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Name</label>
                <input
                  type="text"
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  className="input"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                <input
                  type="email"
                  value={userEmail}
                  onChange={(e) => setUserEmail(e.target.value)}
                  className="input"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
                <input
                  type="password"
                  value={userPassword}
                  onChange={(e) => setUserPassword(e.target.value)}
                  className="input"
                  required
                  minLength={6}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Role</label>
                <select
                  value={userRole}
                  onChange={(e) => setUserRole(e.target.value)}
                  className="input"
                  required
                >
                  <option value="admin">Admin</option>
                  <option value="central">Central Office</option>
                  <option value="sub">Sub Office</option>
                  <option value="issuer">ID Issuer</option>
                </select>
              </div>

              {userRole !== 'admin' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Office</label>
                  <select
                    value={userOfficeId}
                    onChange={(e) => setUserOfficeId(e.target.value)}
                    className="input"
                    required
                  >
                    <option value="">Select Office</option>
                    {offices
                      .filter(o => {
                        if (userRole === 'central') return o.type === 'central';
                        if (userRole === 'sub') return o.type === 'sub';
                        if (userRole === 'issuer') return o.type === 'issuer';
                        return false;
                      })
                      .map(office => (
                        <option key={office.id} value={office.id}>{office.name}</option>
                      ))}
                  </select>
                </div>
              )}

              <div className="flex gap-4">
                <button type="submit" disabled={loading} className="btn btn-primary">
                  {loading ? 'Registering...' : 'Register User'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowCreateUser(false)}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Offices List */}
        <div className="card">
          <h2 className="text-xl font-bold mb-4">All Offices</h2>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Office Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Type
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Parent Office
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Created At
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {offices.map((office) => (
                  <tr key={office.id}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{office.name}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getOfficeTypeBadge(office.type)}`}>
                        {office.type.toUpperCase()}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {office.parentOfficeId ? 
                        offices.find(o => o.id === office.parentOfficeId)?.name || 'N/A' 
                        : 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {office.createdAt ? new Date(office.createdAt).toLocaleDateString() : 'N/A'}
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

export default AdminDashboard;
