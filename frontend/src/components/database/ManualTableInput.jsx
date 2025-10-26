import { useState } from 'react';
import { Plus, X, Database, Check } from 'lucide-react';
import toast from 'react-hot-toast';
import { manualTablesAPI } from '../../services/api'; // ADDED: Import manualTablesAPI

const ManualTableInput = ({ projectId, onTablesAdded, onClose, existingTables = [] }) => {
  const [tableName, setTableName] = useState('');
  const [tableNames, setTableNames] = useState([]);

  const addTable = () => {
    const trimmedName = tableName.trim();
    if (trimmedName && 
        !tableNames.includes(trimmedName) && 
        !existingTables.includes(trimmedName)) {
      setTableNames([...tableNames, trimmedName]);
      setTableName('');
    } else if (existingTables.includes(trimmedName)) {
      toast.error('This table already exists in your project');
    }
  };

  const removeTable = (index) => {
    setTableNames(tableNames.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => { // MODIFIED: Made async
    if (tableNames.length === 0) {
      toast.error('Please add at least one table name.');
      return;
    }
    
    try {
        // ADDED: API call to persist manual tables
        await manualTablesAPI.addTables(projectId, tableNames);
        toast.success(`Added ${tableNames.length} table(s) to your project`);
        onTablesAdded(tableNames); // Call parent refresh function
        onClose();
    } catch (error) {
        toast.error(error.response?.data?.error || 'Failed to add manual tables');
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault(); // Prevent form submission
      addTable();
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 backdrop-blur-sm">
      <div className="bg-white rounded-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-800 flex items-center">
            <Database className="w-5 h-5 mr-2 text-blue-600" />
            Add Tables Manually
          </h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-6">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h4 className="text-sm font-medium text-blue-800 mb-2">
              Supabase Table Discovery
            </h4>
            <p className="text-sm text-blue-700">
              Since Supabase doesn't allow programmatic table discovery, you can manually add your table names here. 
              This will help the system recognize and work with your existing tables.
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Table Name
            </label>
            <div className="flex space-x-2">
              <input
                type="text"
                value={tableName}
                onChange={(e) => setTableName(e.target.value)}
                onKeyPress={handleKeyPress}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Enter table name (e.g., users, posts, products)"
              />
              <button
                type="button" // Important for avoiding accidental form submission
                onClick={addTable}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
              >
                <Plus className="w-4 h-4" />
                <span>Add</span>
              </button>
            </div>
          </div>

          {tableNames.length > 0 && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Added Tables ({tableNames.length})
              </label>
              <div className="space-y-2">
                {tableNames.map((name, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between bg-gray-50 rounded-lg p-3"
                  >
                    <div className="flex items-center space-x-2">
                      <Check className="w-4 h-4 text-green-600" />
                      <span className="font-medium text-gray-800">{name}</span>
                    </div>
                    <button
                      onClick={() => removeTable(index)}
                      className="text-red-600 hover:text-red-800 p-1"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <h4 className="text-sm font-medium text-yellow-800 mb-2">
              Common Supabase Table Names
            </h4>
            <p className="text-sm text-yellow-700 mb-2">
              Here are some common table names you might have in your Supabase project:
            </p>
            <div className="flex flex-wrap gap-2">
              {['users', 'profiles', 'posts', 'comments', 'products', 'orders', 'interviews', 'interview_candidates'].map(name => (
                <button
                  key={name}
                  onClick={() => {
                    if (!existingTables.includes(name)) {
                      setTableName(name);
                      addTable();
                    } else {
                      toast.error(`${name} already exists in your project`);
                    }
                  }}
                  disabled={existingTables.includes(name)}
                  className={`px-3 py-1 rounded-full text-sm transition-colors ${
                    existingTables.includes(name)
                      ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                      : 'bg-yellow-100 text-yellow-800 hover:bg-yellow-200'
                  }`}
                >
                  {name}
                </button>
              ))}
            </div>
          </div>

          <div className="flex space-x-3 pt-4">
            <button
              onClick={handleSubmit}
              disabled={tableNames.length === 0}
              className="flex-1 bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white font-semibold py-3 px-4 rounded-lg transition-colors duration-200 flex items-center justify-center"
            >
              <Check className="w-4 h-4 mr-2" />
              Add {tableNames.length} Table{tableNames.length !== 1 ? 's' : ''}
            </button>
            <button
              onClick={onClose}
              className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ManualTableInput;