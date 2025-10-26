import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { tableManagementAPI, databaseAPI } from '../../services/api';
import { 
  Plus, 
  Trash2, 
  Save, 
  X, 
  Database,
  Table,
  Key,
  Link,
  RefreshCw
} from 'lucide-react';
import toast from 'react-hot-toast';
import SQLHelper from './SQLHelper'; // ADDED: Import SQLHelper
import ManualTableInput from './ManualTableInput';

const TableManager = () => {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const [tables, setTables] = useState([]);
  const [selectedTable, setSelectedTable] = useState(null);
  const [tableSchema, setTableSchema] = useState([]);
  const [foreignKeys, setForeignKeys] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showCreateTable, setShowCreateTable] = useState(false);
  const [showAddColumn, setShowAddColumn] = useState(false);
  const [showAddForeignKey, setShowAddForeignKey] = useState(false);
  const [showManualInput, setShowManualInput] = useState(false);
  
  // ADDED: State to manage the SQL Helper modal and its content
  const [showSqlHelper, setShowSqlHelper] = useState(false);
  const [sqlError, setSqlError] = useState(null);

  // Form states
  const [newTable, setNewTable] = useState({
    name: '',
    columns: [{ name: 'id', type: 'SERIAL', notNull: true, isPrimary: true, defaultValue: '' }]
  });
  const [newColumn, setNewColumn] = useState({
    name: '',
    type: 'VARCHAR(255)',
    notNull: false,
    defaultValue: ''
  });
  const [newForeignKey, setNewForeignKey] = useState({
    column: '',
    referenceTable: '',
    referenceColumn: '',
    constraintName: ''
  });

  const columnTypes = [
    'SERIAL', 'BIGSERIAL', 'INTEGER', 'BIGINT', 'SMALLINT',
    'VARCHAR(255)', 'TEXT', 'CHAR(1)', 'BOOLEAN', 'TIMESTAMP',
    'DATE', 'TIME', 'NUMERIC', 'DECIMAL', 'REAL', 'DOUBLE PRECISION',
    'JSON', 'JSONB', 'UUID', 'BYTEA'
  ];

  useEffect(() => {
    if (projectId) {
      loadTables();
    }
  }, [projectId]);
  

  const handleManualTablesAdded = () => {
      loadTables(); // Refresh the main table list
  };
  // Helper function for consistent error handling
  const handleDDLError = (error, defaultMessage) => {
    const errorMessage = error.response?.data?.error || defaultMessage;
    
    if (errorMessage.includes('not supported via Supabase REST API')) {
        setSqlError(errorMessage);
        setShowCreateTable(false); // Close other modals that might be open
        setShowAddColumn(false);
        setShowAddForeignKey(false);
        setShowSqlHelper(true); // Open the SQL Helper modal
    } else {
        toast.error(errorMessage);
    }
  }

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

  const loadTableDetails = async (tableName) => {
    setLoading(true);
    try {
      // Load schema
      const schemaResponse = await databaseAPI.getTableSchema(projectId, tableName);
      setTableSchema(schemaResponse.data.schema || []);

      // Load foreign keys
      try {
        const fkResponse = await tableManagementAPI.getForeignKeys(projectId, tableName);
        setForeignKeys(fkResponse.data.foreignKeys || []);
      } catch (fkError) {
        console.warn('Foreign keys not available:', fkError);
        setForeignKeys([]);
      }

      setSelectedTable(tableName);
    } catch (error) {
      toast.error('Failed to load table details');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTable = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      await tableManagementAPI.createTable(projectId, newTable.name, newTable.columns);
      toast.success('Table created successfully');
      setShowCreateTable(false);
      setNewTable({
        name: '',
        columns: [{ name: 'id', type: 'SERIAL', notNull: true, isPrimary: true, defaultValue: '' }]
      });
      await loadTables();
    } catch (error) {
      handleDDLError(error, 'Failed to create table'); // MODIFIED: Use new error handler
    } finally {
      setLoading(false);
    }
  };

  const handleDropTable = async (tableName) => {
    if (!confirm(`Are you sure you want to drop table "${tableName}"? This action cannot be undone.`)) {
      return;
    }

    setLoading(true);
    try {
      await tableManagementAPI.dropTable(projectId, tableName);
      toast.success('Table dropped successfully');
      
      if (selectedTable === tableName) {
        setSelectedTable(null);
        setTableSchema([]);
        setForeignKeys([]);
      }
      
      await loadTables();
    } catch (error) {
      handleDDLError(error, 'Failed to drop table'); // MODIFIED: Use new error handler
    } finally {
      setLoading(false);
    }
  };

  const handleAddColumn = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      await tableManagementAPI.addColumn(projectId, selectedTable, newColumn);
      toast.success('Column added successfully');
      setShowAddColumn(false);
      setNewColumn({ name: '', type: 'VARCHAR(255)', notNull: false, defaultValue: '' });
      await loadTableDetails(selectedTable);
    } catch (error) {
      handleDDLError(error, 'Failed to add column'); // MODIFIED: Use new error handler
    } finally {
      setLoading(false);
    }
  };

  const handleDropColumn = async (columnName) => {
    if (!confirm(`Are you sure you want to drop column "${columnName}"?`)) {
      return;
    }

    setLoading(true);
    try {
      await tableManagementAPI.dropColumn(projectId, selectedTable, columnName);
      toast.success('Column dropped successfully');
      await loadTableDetails(selectedTable);
    } catch (error) {
      handleDDLError(error, 'Failed to drop column'); // MODIFIED: Use new error handler
    } finally {
      setLoading(false);
    }
  };

  const handleAddForeignKey = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      await tableManagementAPI.addForeignKey(
        projectId, 
        selectedTable, 
        newForeignKey.column, 
        newForeignKey.referenceTable, 
        newForeignKey.referenceColumn, 
        newForeignKey.constraintName
      );
      toast.success('Foreign key added successfully');
      setShowAddForeignKey(false);
      setNewForeignKey({ column: '', referenceTable: '', referenceColumn: '', constraintName: '' });
      await loadTableDetails(selectedTable);
    } catch (error) {
      handleDDLError(error, 'Failed to add foreign key'); // MODIFIED: Use new error handler
    } finally {
      setLoading(false);
    }
  };

  const handleDropForeignKey = async (constraintName) => {
    if (!confirm(`Are you sure you want to drop foreign key "${constraintName}"?`)) {
      return;
    }

    setLoading(true);
    try {
      await tableManagementAPI.dropForeignKey(projectId, selectedTable, constraintName);
      toast.success('Foreign key dropped successfully');
      await loadTableDetails(selectedTable);
    } catch (error) {
      handleDDLError(error, 'Failed to drop foreign key'); // MODIFIED: Use new error handler
    } finally {
      setLoading(false);
    }
  };

  const addTableColumn = () => {
    setNewTable(prev => ({
      ...prev,
      columns: [...prev.columns, { name: '', type: 'VARCHAR(255)', notNull: false, defaultValue: '' }]
    }));
  };

  const removeTableColumn = (index) => {
    if (newTable.columns.length > 1) {
      setNewTable(prev => ({
        ...prev,
        columns: prev.columns.filter((_, i) => i !== index)
      }));
    }
  };

  const updateTableColumn = (index, field, value) => {
    setNewTable(prev => ({
      ...prev,
      columns: prev.columns.map((col, i) => 
        i === index ? { ...col, [field]: value } : col
      )
    }));
  };

  const goToDatabaseInterface = () => {
    navigate(`/projects/${projectId}/database`);
  };

  return (
    <div className="space-y-6 px-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Database className="w-8 h-8 text-blue-600" />
          <h1 className="text-2xl font-bold text-gray-800">Table Manager</h1>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={goToDatabaseInterface}
            className="btn-secondary flex items-center space-x-2"
          >
            <Table className="w-4 h-4" />
            <span>Database Interface</span>
          </button>
          <button
            onClick={() => setShowCreateTable(true)}
            className="btn-primary flex items-center space-x-2"
          >
            <Plus className="w-4 h-4" />
            <span>Create Table</span>
          </button>
          <button
              onClick={() => setShowManualInput(true)}
              className="btn-primary flex items-center space-x-2 bg-yellow-600 text-white hover:bg-yellow-700"
          >
              <Plus className="w-4 h-4" />
              <span>Add Manual Table</span>
          </button>
          <button
            onClick={loadTables}
            className="btn-secondary flex items-center space-x-2"
            disabled={loading}
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </button>
          
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Tables List */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-800 flex items-center">
                <Table className="w-5 h-5 mr-2 text-blue-600" />
                Tables ({tables.length})
              </h2>
            </div>
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {tables.map((table) => (
                <div
                  key={table}
                  className={`p-3 rounded-lg cursor-pointer transition-all duration-200 ${
                    selectedTable === table
                      ? "bg-blue-100 border border-blue-300 text-blue-800"
                      : "bg-gray-50 hover:bg-gray-100"
                  }`}
                  onClick={() => loadTableDetails(table)}
                >
                  <div className="flex items-center justify-between">
                    <div className="font-medium">{table}</div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDropTable(table);
                      }}
                      className="text-red-600 hover:text-red-800 p-1"
                      title="Drop table"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
              {tables.length === 0 && (
                <p className="text-gray-500 text-sm">
                  {loading ? "Loading tables..." : "No tables found."}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Table Details */}
        <div className="lg:col-span-3">
          {selectedTable ? (
            <div className="space-y-6">
              {/* Schema */}
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-semibold text-gray-800">
                    Schema: {selectedTable}
                  </h2>
                  <button
                    onClick={() => setShowAddColumn(true)}
                    className="btn-primary flex items-center space-x-2"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Column</span>
                  </button>
                </div>

                {tableSchema.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Column Name
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Data Type
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Nullable
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Default
                          </th>
                          <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {tableSchema.map((column, index) => (
                          <tr key={index} className="hover:bg-gray-50">
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                              {column.column_name}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              {column.data_type}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              {column.is_nullable === "YES" ? "Yes" : "No"}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              {column.column_default || "-"}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                              <button
                                onClick={() =>
                                  handleDropColumn(column.column_name)
                                }
                                className="text-red-600 hover:text-red-900"
                                title="Drop column"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Table className="mx-auto h-12 w-12 text-gray-400" />
                    <h3 className="mt-2 text-sm font-medium text-gray-900">
                      No schema data
                    </h3>
                    <p className="mt-1 text-sm text-gray-500">
                      Schema information not available.
                    </p>
                  </div>
                )}
              </div>

              {/* Foreign Keys */}
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-semibold text-gray-800 flex items-center">
                    <Key className="w-5 h-5 mr-2 text-green-600" />
                    Foreign Keys
                  </h2>
                  <button
                    onClick={() => setShowAddForeignKey(true)}
                    className="btn-secondary flex items-center space-x-2"
                  >
                    <Link className="w-4 h-4" />
                    <span>Add Foreign Key</span>
                  </button>
                </div>

                {foreignKeys.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Column
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            References
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Constraint Name
                          </th>
                          <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {foreignKeys.map((fk, index) => (
                          <tr key={index} className="hover:bg-gray-50">
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                              {fk.column}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              {fk.referenceTable}.{fk.referenceColumn}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              {fk.constraintName}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                              <button
                                onClick={() =>
                                  handleDropForeignKey(fk.constraintName)
                                }
                                className="text-red-600 hover:text-red-900"
                                title="Drop foreign key"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Key className="mx-auto h-12 w-12 text-gray-400" />
                    <h3 className="mt-2 text-sm font-medium text-gray-900">
                      No foreign keys
                    </h3>
                    <p className="mt-1 text-sm text-gray-500">
                      Add foreign key constraints to establish relationships.
                    </p>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12 text-center">
              <Database className="mx-auto h-16 w-16 text-gray-400 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Select a Table
              </h3>
              <p className="text-gray-600">
                Choose a table from the sidebar to view and manage its schema
                and foreign keys.
              </p>
            </div>
          )}
        </div>
      </div>

      {showManualInput && (
          <ManualTableInput
              projectId={projectId}
              existingTables={tables} // Pass existing tables to prevent duplicates
              onTablesAdded={handleManualTablesAdded}
              onClose={() => setShowManualInput(false)}
          />
      )}

      {/* Create Table Modal */}
      {showCreateTable && (
        <CreateTableModal
          newTable={newTable}
          setNewTable={setNewTable}
          columnTypes={columnTypes}
          addTableColumn={addTableColumn}
          removeTableColumn={removeTableColumn}
          updateTableColumn={updateTableColumn}
          handleCreateTable={handleCreateTable}
          onClose={() => setShowCreateTable(false)}
          loading={loading}
        />
      )}

      {/* Add Column Modal */}
      {showAddColumn && (
        <AddColumnModal
          newColumn={newColumn}
          setNewColumn={setNewColumn}
          columnTypes={columnTypes}
          handleAddColumn={handleAddColumn}
          onClose={() => setShowAddColumn(false)}
          loading={loading}
        />
      )}

      {/* Add Foreign Key Modal */}
      {showAddForeignKey && (
        <AddForeignKeyModal
          newForeignKey={newForeignKey}
          setNewForeignKey={setNewForeignKey}
          tables={tables}
          tableSchema={tableSchema}
          handleAddForeignKey={handleAddForeignKey}
          onClose={() => setShowAddForeignKey(false)}
          loading={loading}
        />
      )}

      {/* ADDED: SQL Helper Modal Render Logic */}
      {showSqlHelper && sqlError && (
        <SQLHelper
          error={sqlError}
          onClose={() => {
            setShowSqlHelper(false);
            setSqlError(null);
            // After closing, we refresh the table view to see if the user manually created it.
            loadTables();
          }}
        />
      )}
    </div>
  );
};

// Create Table Modal Component
const CreateTableModal = ({
  newTable,
  setNewTable,
  columnTypes,
  addTableColumn,
  removeTableColumn,
  updateTableColumn,
  handleCreateTable,
  onClose,
  loading,
}) => {
  return (
    <div className="fixed inset-0 bg-black/60  flex items-center justify-center z-50">
      <div className="bg-white rounded-xl p-6 w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-800">
            Create New Table
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleCreateTable} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Table Name
            </label>
            <input
              type="text"
              value={newTable.name}
              onChange={(e) =>
                setNewTable((prev) => ({ ...prev, name: e.target.value }))
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Enter table name"
              required
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-4">
              <label className="block text-sm font-medium text-gray-700">
                Columns
              </label>
              <button
                type="button"
                onClick={addTableColumn}
                className="btn-secondary flex items-center space-x-2"
              >
                <Plus className="w-4 h-4" />
                <span>Add Column</span>
              </button>
            </div>

            <div className="space-y-4">
              {newTable.columns.map((column, index) => (
                <div key={index} className="grid grid-cols-6 gap-4 items-end">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Name
                    </label>
                    <input
                      type="text"
                      value={column.name}
                      onChange={(e) =>
                        updateTableColumn(index, "name", e.target.value)
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Type
                    </label>
                    <select
                      value={column.type}
                      onChange={(e) =>
                        updateTableColumn(index, "type", e.target.value)
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      {columnTypes.map((type) => (
                        <option key={type} value={type}>
                          {type}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id={`notNull-${index}`}
                      checked={column.notNull}
                      onChange={(e) =>
                        updateTableColumn(index, "notNull", e.target.checked)
                      }
                      className="rounded"
                    />
                    <label
                      htmlFor={`notNull-${index}`}
                      className="text-sm text-gray-700"
                    >
                      NOT NULL
                    </label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id={`isPrimary-${index}`}
                      checked={column.isPrimary}
                      onChange={(e) =>
                        updateTableColumn(index, "isPrimary", e.target.checked)
                      }
                      className="rounded"
                    />
                    <label
                      htmlFor={`isPrimary-${index}`}
                      className="text-sm text-gray-700"
                    >
                      PRIMARY KEY
                    </label>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Default
                    </label>
                    <input
                      type="text"
                      value={column.defaultValue}
                      onChange={(e) =>
                        updateTableColumn(index, "defaultValue", e.target.value)
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    {newTable.columns.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeTableColumn(index)}
                        className="text-red-600 hover:text-red-800 p-2"
                        title="Remove column"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex space-x-3 pt-4">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold py-2 px-4 rounded-lg transition-colors duration-200 flex items-center justify-center"
            >
              {loading ? (
                <div className="flex items-center">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Creating...
                </div>
              ) : (
                <div className="flex items-center">
                  <Save className="w-4 h-4 mr-2" />
                  Create Table
                </div>
              )}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// Add Column Modal Component
const AddColumnModal = ({
  newColumn,
  setNewColumn,
  columnTypes,
  handleAddColumn,
  onClose,
  loading,
}) => {
  return (
    <div className="fixed inset-0 bg-black/60 bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl p-6 w-full max-w-md">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-800">Add Column</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleAddColumn} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Column Name
            </label>
            <input
              type="text"
              value={newColumn.name}
              onChange={(e) =>
                setNewColumn((prev) => ({ ...prev, name: e.target.value }))
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Data Type
            </label>
            <select
              value={newColumn.type}
              onChange={(e) =>
                setNewColumn((prev) => ({ ...prev, type: e.target.value }))
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              {columnTypes.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              id="notNull"
              checked={newColumn.notNull}
              onChange={(e) =>
                setNewColumn((prev) => ({ ...prev, notNull: e.target.checked }))
              }
              className="rounded"
            />
            <label htmlFor="notNull" className="text-sm text-gray-700">
              NOT NULL
            </label>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Default Value
            </label>
            <input
              type="text"
              value={newColumn.defaultValue}
              onChange={(e) =>
                setNewColumn((prev) => ({
                  ...prev,
                  defaultValue: e.target.value,
                }))
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div className="flex space-x-3 pt-4">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold py-2 px-4 rounded-lg transition-colors duration-200 flex items-center justify-center"
            >
              {loading ? (
                <div className="flex items-center">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Adding...
                </div>
              ) : (
                <div className="flex items-center">
                  <Save className="w-4 h-4 mr-2" />
                  Add Column
                </div>
              )}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// Add Foreign Key Modal Component
const AddForeignKeyModal = ({
  newForeignKey,
  setNewForeignKey,
  tables,
  tableSchema,
  handleAddForeignKey,
  onClose,
  loading,
}) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl p-6 w-full max-w-md">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-800">
            Add Foreign Key
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleAddForeignKey} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Column
            </label>
            <select
              value={newForeignKey.column}
              onChange={(e) =>
                setNewForeignKey((prev) => ({
                  ...prev,
                  column: e.target.value,
                }))
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            >
              <option value="">Select column</option>
              {tableSchema.map((column) => (
                <option key={column.column_name} value={column.column_name}>
                  {column.column_name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Reference Table
            </label>
            <select
              value={newForeignKey.referenceTable}
              onChange={(e) =>
                setNewForeignKey((prev) => ({
                  ...prev,
                  referenceTable: e.target.value,
                  referenceColumn: "",
                }))
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            >
              <option value="">Select table</option>
              {tables.map((table) => (
                <option key={table} value={table}>
                  {table}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Reference Column
            </label>
            <input
              type="text"
              value={newForeignKey.referenceColumn}
              onChange={(e) =>
                setNewForeignKey((prev) => ({
                  ...prev,
                  referenceColumn: e.target.value,
                }))
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="e.g., id"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Constraint Name (Optional)
            </label>
            <input
              type="text"
              value={newForeignKey.constraintName}
              onChange={(e) =>
                setNewForeignKey((prev) => ({
                  ...prev,
                  constraintName: e.target.value,
                }))
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="e.g., fk_table_column"
            />
          </div>

          <div className="flex space-x-3 pt-4">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold py-2 px-4 rounded-lg transition-colors duration-200 flex items-center justify-center"
            >
              {loading ? (
                <div className="flex items-center">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Adding...
                </div>
              ) : (
                <div className="flex items-center">
                  <Link className="w-4 h-4 mr-2" />
                  Add Foreign Key
                </div>
              )}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TableManager;
