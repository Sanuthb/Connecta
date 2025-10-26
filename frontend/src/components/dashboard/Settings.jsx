import React, { useEffect, useState } from 'react';
import { Copy, Key, User, Shield, Bell, Database } from 'lucide-react';
import { publicAPI, authAPI } from '../../services/api'; // MODIFIED: Import authAPI
import toast from 'react-hot-toast';

const Settings = () => {
  const [apiKey, setApiKey] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [user, setUser] = useState(null);

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    try {
      // REMOVED: Placeholder logic
      // ADDED: Real API call to fetch profile
      setLoading(true);
      const response = await authAPI.getProfile();
      setUser(response.data.user);
    } catch (error) {
      console.error('Failed to load user data:', error);
      toast.error(error.response?.data?.error || 'Failed to load user profile');
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success('Copied to clipboard');
    } catch (error) {
      toast.error('Failed to copy to clipboard');
    }
  };

  return (
    <div className="space-y-6">
      {/* User Profile */}
      <div className="bg-white p-6 rounded-xl shadow">
        <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
          <User className="text-blue-600" />
          User Profile
        </h2>
        {/* ADDED: Loading state for UX */}
        {loading ? (
          <p className="text-gray-500">Loading user data...</p>
        ) : user ? (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Name
                </label>
                <input
                  type="text"
                  value={user.name}
                  readOnly
                  className="w-full border rounded-lg p-2 bg-gray-50"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email
                </label>
                <input
                  type="email"
                  value={user.email}
                  readOnly
                  className="w-full border rounded-lg p-2 bg-gray-50"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Member Since
              </label>
              <input
                type="text"
                value={new Date(user.createdAt).toLocaleDateString()}
                readOnly
                className="w-full border rounded-lg p-2 bg-gray-50"
              />
            </div>
          </div>
        ) : (
          <p className="text-red-500">Could not load user data. Please log in again.</p>
        )}
      </div>
      {/* API Key Management */}
      <div className="bg-white p-6 rounded-xl shadow">
        <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
          <Key className="text-blue-600" />
          API Key Management
        </h2>
        <div className="space-y-4">
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <h3 className="font-semibold text-yellow-800 mb-2">Public API Access</h3>
            <p className="text-yellow-700 text-sm mb-3">
              Generate API keys to allow external access to your data without authentication.
            </p>
            <div className="space-y-2">
              <p className="text-sm"><strong>Format:</strong> <code className="bg-yellow-100 px-2 py-1 rounded">http://localhost:9000/api/public/&lt;api-key&gt;/&lt;table-name&gt;</code></p>
              <p className="text-sm"><strong>Example:</strong> <code className="bg-yellow-100 px-2 py-1 rounded">http://localhost:9000/api/public/pk_abc123/users</code></p>
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Your API Key
            </label>
            <div className="flex items-center gap-2">
              <input
                readOnly
                value={apiKey || 'Generate an API key from a project'}
                className="flex-1 border rounded-lg p-2 bg-gray-50 font-mono text-sm"
                placeholder="No API key generated yet"
              />
              {apiKey && (
                <button
                  onClick={() => copyToClipboard(apiKey)}
                  className="flex items-center gap-1 px-3 py-2 border rounded-lg hover:bg-gray-50 transition"
                >
                  <Copy size={14} />
                  Copy
                </button>
              )}
            </div>
            {error && <div className="text-sm text-red-600 mt-2">{error}</div>}
          </div>
        </div>
      </div>

      {/* Security Settings */}
      <div className="bg-white p-6 rounded-xl shadow">
        <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
          <Shield className="text-blue-600" />
          Security Settings
        </h2>
        <div className="space-y-4">
          <div className="flex items-center justify-between p-3 border rounded-lg">
            <div>
              <h3 className="font-medium">Two-Factor Authentication</h3>
              <p className="text-sm text-gray-600">Add an extra layer of security to your account</p>
            </div>
            <button className="px-4 py-2 border rounded-lg hover:bg-gray-50 transition">
              Enable
            </button>
          </div>
          
          <div className="flex items-center justify-between p-3 border rounded-lg">
            <div>
              <h3 className="font-medium">Session Management</h3>
              <p className="text-sm text-gray-600">Manage your active sessions</p>
            </div>
            <button className="px-4 py-2 border rounded-lg hover:bg-gray-50 transition">
              View Sessions
            </button>
          </div>
          
          <div className="flex items-center justify-between p-3 border rounded-lg">
            <div>
              <h3 className="font-medium">Change Password</h3>
              <p className="text-sm text-gray-600">Update your account password</p>
            </div>
            <button className="px-4 py-2 border rounded-lg hover:bg-gray-50 transition">
              Change
            </button>
          </div>
        </div>
      </div>

      {/* Notification Settings */}
      <div className="bg-white p-6 rounded-xl shadow">
        <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
          <Bell className="text-blue-600" />
          Notification Settings
        </h2>
        <div className="space-y-4">
          <div className="flex items-center justify-between p-3 border rounded-lg">
            <div>
              <h3 className="font-medium">Email Notifications</h3>
              <p className="text-sm text-gray-600">Receive updates about your projects</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input type="checkbox" className="sr-only peer" defaultChecked />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
            </label>
          </div>
          
          <div className="flex items-center justify-between p-3 border rounded-lg">
            <div>
              <h3 className="font-medium">Project Alerts</h3>
              <p className="text-sm text-gray-600">Get notified about project issues</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input type="checkbox" className="sr-only peer" defaultChecked />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
            </label>
          </div>
        </div>
      </div>

      {/* Database Settings */}
      <div className="bg-white p-6 rounded-xl shadow">
        <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
          <Database className="text-blue-600" />
          Database Settings
        </h2>
        <div className="space-y-4">
          <div className="flex items-center justify-between p-3 border rounded-lg">
            <div>
              <h3 className="font-medium">Connection Timeout</h3>
              <p className="text-sm text-gray-600">Set database connection timeout (seconds)</p>
            </div>
            <input
              type="number"
              defaultValue="30"
              min="5"
              max="300"
              className="w-20 border rounded-lg p-2 text-center"
            />
          </div>
          
          <div className="flex items-center justify-between p-3 border rounded-lg">
            <div>
              <h3 className="font-medium">Query Limit</h3>
              <p className="text-sm text-gray-600">Maximum rows returned per query</p>
            </div>
            <input
              type="number"
              defaultValue="1000"
              min="100"
              max="10000"
              className="w-20 border rounded-lg p-2 text-center"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;