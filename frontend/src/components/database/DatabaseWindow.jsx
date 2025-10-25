import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { databaseAPI, publicAPI } from '../../services/api';
import { 
  Table, 
  Plus, 
  Edit, 
  Trash2, 
  RefreshCw, 
  Eye, 
  Save, 
  X,
  Database,
  BarChart3,
  Key,
  ExternalLink
} from 'lucide-react';
import toast from 'react-hot-toast';

const DatabaseWindow = () => {
  const { projectId } = useParams();
  const [tables, setTables] = useState([]);
  const [selectedTable, setSelectedTable] = useState(null);
  const [tableData, setTableData] = useState([]);
  const [tableSchema, setTableSchema] = useState([]);
  const [tableStats, setTableStats] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showRecordForm, setShowRecordForm] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [recordForm, setRecordForm] = useState({});
  const [showPublicAPI, setShowPublicAPI] = useState(false);

  useEffect(() => {
    if (projectId) {
      loadTables();
    }
  }, [projectId]);

  const loadTables = async () => {
    setLoading(true);
    try {
      const response = await databaseAPI.getTables(projectId);
      setTables(response.data.tables || []);
    } catch (error) {
      toast.error('Failed to load tables');
    } finally {
      setLoading(false);
    }
  };

  const loadTableData = async (tableName) => {
    setLoading(true);
    try {
      // Load data
      const dataResponse = await databaseAPI.getTableData(projectId, tableName);
      setTableData(dataResponse.data.data || []);
      
      // Load schema
      try {
        const schemaResponse = await databaseAPI.getTableSchema(projectId, tableName);
        setTableSchema(schemaResponse.data.schema || []);
      } catch (schemaError) {
        console.warn('Schema not available:', schemaError);
        setTableSchema([]);
      }

      // Load stats
      try {
        const statsResponse = await databaseAPI.getTableStats(projectId, tableName);
        setTableStats(statsResponse.data.stats);
      } catch (statsError) {
        console.warn('Stats not available:', statsError);
        setTableStats(null);
      }
      
      setSelectedTable(tableName);
    } catch (error) {
      toast.error('Failed to load table data');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveRecord = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      if (editingRecord) {
        await databaseAPI.updateRecord(projectId, selectedTable, editingRecord.id, recordForm);
        toast.success('Record updated successfully');
      } else {
        await databaseAPI.createRecord(projectId, selectedTable, recordForm);
        toast.success('Record created successfully');
      }
      
      setShowRecordForm(false);
      setEditingRecord(null);
      setRecordForm({});
      await loadTableData(selectedTable);
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to save record');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteRecord = async (id) => {
    if (!confirm('Are you sure you want to delete this record?')) return;
    
    setLoading(true);
    try {
      await databaseAPI.deleteRecord(projectId, selectedTable, id);
      toast.success('Record deleted successfully');
      await loadTableData(selectedTable);
    } catch (error) {
      toast.error('Failed to delete record');
    } finally {
      setLoading(false);
    }
  };

  const openEditForm = (record) => {
    setEditingRecord(record);
    setRecordForm({ ...record });
    setShowRecordForm(true);
  };

  const openCreateForm = () => {
    setEditingRecord(null);
    const newForm = {};
    if (tableSchema.length > 0) {
      tableSchema.forEach(col => {
        newForm[col.column_name || col.field || col.name] = '';
      });
    }
    setRecordForm(newForm);
    setShowRecordForm(true);
  };

  const openInNewWindow = () => {
    const newWindow = window.open(
      `/projects/${projectId}/database`,
      'database-window',
      'width=1200,height=800,scrollbars=yes,resizable=yes'
    );
    if (newWindow) {
      newWindow.focus();
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between max-w-7xl mx-auto">
          <div className="flex items-center space-x-3">
            <Database className="w-8 h-8 text-blue-600" />
            <h1 className="text-2xl font-bold text-gray-800">Database Manager</h1>
            <span className="text-sm text-gray-500">(Project: {projectId})</span>
          </div>
          <div className="flex items-center space-x-3">
            <button
              onClick={openInNewWindow}
              className="btn-secondary flex items-center space-x-2"
              title="Open in new window"
            >
              <ExternalLink className="w-4 h-4" />
              <span>New Window</span>
            </button>
            <button
              onClick={() => setShowPublicAPI(true)}
              className="btn-secondary flex items-center space-x-2"
            >
              <Key className="w-4 h-4" />
              <span>Public API</span>
            </button>
            <button
              onClick={loadTables}
              className="btn-secondary flex items-center space-x-2"
              disabled={loading}
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar - Tables */}
          <div className="lg:col-span-1">
            <div className="glass-card p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-800 flex items-center">
                  <Table className="w-5 h-5 mr-2 text-blue-600" />
                  Tables
                </h2>
                <button
                  onClick={loadTables}
                  className="p-2 text-gray-600 hover:text-blue-600 transition-colors"
                  disabled={loading}
                >
                  <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                </button>
              </div>
              <div className="space-y-2">
                {tables.map((table) => (
                  <div
                    key={table}
                    className={`p-3 rounded-lg cursor-pointer transition-all duration-200 ${
                      selectedTable === table
                        ? 'bg-blue-100 border-2 border-blue-300 text-blue-800'
                        : 'bg-gray-50 hover:bg-gray-100 border-2 border-transparent'
                    }`}
                    onClick={() => loadTableData(table)}
                  >
                    <div className="font-medium">{table}</div>
                  </div>
                ))}
                {tables.length === 0 && (
                  <p className="text-gray-500 text-sm">
                    {loading ? 'Loading tables...' : 'No tables found.'}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            {selectedTable ? (
              <div className="glass-card p-6">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h2 className="text-xl font-semibold text-gray-800">
                      Table: {selectedTable}
                    </h2>
                    {tableStats && (
                      <p className="text-sm text-gray-500 mt-1">
                        {tableStats.documentCount || tableStats.rowCount} records
                      </p>
                    )}
                  </div>
                  <div className="flex space-x-3">
                    <button
                      onClick={openCreateForm}
                      className="btn-primary flex items-center space-x-2"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add Record</span>
                    </button>
                    <button
                      onClick={() => loadTableData(selectedTable)}
                      className="btn-secondary flex items-center space-x-2"
                      disabled={loading}
                    >
                      <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                      <span>Refresh</span>
                    </button>
                  </div>
                </div>

                {/* Data Table */}
                {loading ? (
                  <div className="flex items-center justify-center py-12">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                    <span className="ml-3 text-gray-600">Loading data...</span>
                  </div>
                ) : tableData.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="min-w-full bg-white rounded-lg overflow-hidden shadow-sm">
                      <thead className="bg-gradient-to-r from-blue-600 to-blue-700 text-white">
                        <tr>
                          {Object.keys(tableData[0]).map((key) => (
                            <th key={key} className="px-6 py-3 text-left text-sm font-medium uppercase tracking-wider">
                              {key}
                            </th>
                          ))}
                          <th className="px-6 py-3 text-right text-sm font-medium uppercase tracking-wider">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                        {tableData.map((row, index) => (
                          <tr key={index} className="hover:bg-gray-50 transition-colors">
                            {Object.values(row).map((value, cellIndex) => (
                              <td key={cellIndex} className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                {typeof value === 'object' ? JSON.stringify(value) : String(value)}
                              </td>
                            ))}
                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm">
                              <div className="flex justify-end space-x-2">
                                <button
                                  onClick={() => openEditForm(row)}
                                  className="text-blue-600 hover:text-blue-800 p-1"
                                  title="Edit"
                                >
                                  <Edit className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => handleDeleteRecord(row.id || row._id)}
                                  className="text-red-600 hover:text-red-800 p-1"
                                  title="Delete"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <Table className="mx-auto h-12 w-12 text-gray-400" />
                    <h3 className="mt-2 text-sm font-medium text-gray-900">No data</h3>
                    <p className="mt-1 text-sm text-gray-500">Get started by adding a new record.</p>
                  </div>
                )}
              </div>
            ) : (
              <div className="glass-card p-12 text-center">
                <Database className="mx-auto h-16 w-16 text-gray-400 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">Select a Table</h3>
                <p className="text-gray-600">
                  Choose a table from the sidebar to view and manage data.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Record Form Modal */}
      {showRecordForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 backdrop-blur-sm">
          <div className="bg-white rounded-xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-800">
                {editingRecord ? 'Edit Record' : 'Add New Record'}
              </h3>
              <button
                onClick={() => {
                  setShowRecordForm(false);
                  setEditingRecord(null);
                  setRecordForm({});
                }}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveRecord} className="space-y-4">
              {Object.keys(recordForm).map((key) => (
                <div key={key}>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {key}
                  </label>
                  <input
                    type="text"
                    value={recordForm[key] || ''}
                    onChange={(e) => setRecordForm(prev => ({ ...prev, [key]: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              ))}

              <div className="flex space-x-3 pt-4">
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white font-semibold py-3 px-4 rounded-lg transition-colors duration-200 flex items-center justify-center"
                >
                  {loading ? (
                    <div className="flex items-center">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Saving...
                    </div>
                  ) : (
                    <>
                      <Save className="w-4 h-4 mr-2" />
                      Save
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowRecordForm(false);
                    setEditingRecord(null);
                    setRecordForm({});
                  }}
                  className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Public API Modal */}
      {showPublicAPI && (
        <PublicAPIModal 
          projectId={projectId}
          onClose={() => setShowPublicAPI(false)}
        />
      )}
    </div>
  );
};

// Public API Modal Component
const PublicAPIModal = ({ projectId, onClose }) => {
  const [apiKey, setApiKey] = useState('');
  const [baseUrl, setBaseUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [config, setConfig] = useState({
    tables: '*',
    permissions: ['GET', 'POST', 'PUT', 'DELETE']
  });

  const generateAPIKey = async () => {
    setLoading(true);
    try {
      const response = await publicAPI.generateAPIKey(projectId, config);
      setApiKey(response.data.apiKey);
      setBaseUrl(`${window.location.origin.replace('3000', '9000')}/api/public/${response.data.apiKey}`);
      toast.success('API key generated successfully');
    } catch (error) {
      toast.error('Failed to generate API key');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 backdrop-blur-sm">
      <div className="bg-white rounded-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-800">Generate Public API</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Tables Access
            </label>
            <input
              type="text"
              value={config.tables}
              onChange={(e) => setConfig(prev => ({ ...prev, tables: e.target.value }))}
              placeholder="* for all tables, or comma-separated list"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Permissions
            </label>
            <div className="grid grid-cols-2 gap-2">
              {['GET', 'POST', 'PUT', 'DELETE'].map(permission => (
                <label key={permission} className="flex items-center">
                  <input
                    type="checkbox"
                    checked={config.permissions.includes(permission)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setConfig(prev => ({
                          ...prev,
                          permissions: [...prev.permissions, permission]
                        }));
                      } else {
                        setConfig(prev => ({
                          ...prev,
                          permissions: prev.permissions.filter(p => p !== permission)
                        }));
                      }
                    }}
                    className="mr-2"
                  />
                  {permission}
                </label>
              ))}
            </div>
          </div>

          <button
            onClick={generateAPIKey}
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold py-3 px-4 rounded-lg transition-colors duration-200 flex items-center justify-center"
          >
            {loading ? (
              <div className="flex items-center">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Generating...
              </div>
            ) : (
              <>
                <Key className="w-4 h-4 mr-2" />
                Generate API Key
              </>
            )}
          </button>

          {apiKey && (
            <div className="space-y-4 p-4 bg-gray-50 rounded-lg">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  API Key
                </label>
                <div className="flex items-center space-x-2">
                  <input
                    type="text"
                    value={apiKey}
                    readOnly
                    className="flex-1 px-3 py-2 bg-white border border-gray-300 rounded-lg font-mono text-sm"
                  />
                  <button
                    onClick={() => navigator.clipboard.writeText(apiKey)}
                    className="px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    Copy
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Base URL
                </label>
                <div className="flex items-center space-x-2">
                  <input
                    type="text"
                    value={baseUrl}
                    readOnly
                    className="flex-1 px-3 py-2 bg-white border border-gray-300 rounded-lg font-mono text-sm"
                  />
                  <button
                    onClick={() => navigator.clipboard.writeText(baseUrl)}
                    className="px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    Copy
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DatabaseWindow;
