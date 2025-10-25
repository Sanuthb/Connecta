import React, { useState, useEffect } from 'react';
import { Database, Plus, Trash2, Link, Unlink, RefreshCw, Loader2 } from 'lucide-react';
import { tableManagementAPI } from '../../services/api';
import toast from 'react-hot-toast';

const SchemaManager = ({ projectId }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedTable, setSelectedTable] = useState(null);
  const [showAddColumn, setShowAddColumn] = useState(false);
  const [showAddForeignKey, setShowAddForeignKey] = useState(false);
  const [newColumn, setNewColumn] = useState({ 
    name: '', 
    data_type: 'VARCHAR(255)', 
    is_nullable: true, 
    column_default: '' 
  });
  const [newForeignKey, setNewForeignKey] = useState({ 
    column: '', 
    referenceTable: '', 
    referenceColumn: '', 
    constraintName: '' 
  });
  const [schemaData, setSchemaData] = useState(null);
  const [tables, setTables] = useState([]);

  const columnTypes = [
    'INTEGER',
    'BIGINT',
    'VARCHAR(255)',
    'TEXT',
    'BOOLEAN',
    'TIMESTAMP',
    'DATE',
    'NUMERIC',
    'JSON',
    'UUID',
    'DECIMAL',
    'REAL',
    'DOUBLE PRECISION',
    'CHAR(1)',
    'BYTEA'
  ];

  useEffect(() => {
    if (projectId) {
      fetchTables();
    }
  }, [projectId]);

  useEffect(() => {
    if (selectedTable) {
      fetchTableSchema();
    }
  }, [selectedTable, projectId]);

  const fetchTables = async () => {
    try {
      setLoading(true);
      const response = await tableManagementAPI.getTables(projectId);
      setTables(response.data.tables || []);
    } catch (error) {
      setError('Failed to fetch tables');
      toast.error('Failed to fetch tables');
    } finally {
      setLoading(false);
    }
  };

  const fetchTableSchema = async () => {
    if (!selectedTable || !projectId) return;

    try {
      setLoading(true);
      const response = await tableManagementAPI.getTableSchema(projectId, selectedTable);
      setSchemaData(response.data);
    } catch (error) {
      setError('Failed to fetch table schema');
      toast.error('Failed to fetch table schema');
    } finally {
      setLoading(false);
    }
  };

  const handleAddColumn = async () => {
    if (!selectedTable || !newColumn.name || !newColumn.data_type) return;

    try {
      setLoading(true);
      await tableManagementAPI.addColumn(projectId, selectedTable, newColumn);
      toast.success('Column added successfully');
      setShowAddColumn(false);
      setNewColumn({ name: '', data_type: 'VARCHAR(255)', is_nullable: true, column_default: '' });
      await fetchTableSchema();
    } catch (error) {
      toast.error('Failed to add column');
    } finally {
      setLoading(false);
    }
  };

  const handleDropColumn = async (columnName) => {
    if (!selectedTable || !columnName || !confirm(`Are you sure you want to drop column '${columnName}'?`)) return;

    try {
      setLoading(true);
      await tableManagementAPI.dropColumn(projectId, selectedTable, columnName);
      toast.success('Column dropped successfully');
      await fetchTableSchema();
    } catch (error) {
      toast.error('Failed to drop column');
    } finally {
      setLoading(false);
    }
  };

  const handleAddForeignKey = async () => {
    if (!selectedTable || !newForeignKey.column || !newForeignKey.referenceTable || !newForeignKey.referenceColumn) return;

    try {
      setLoading(true);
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
      await fetchTableSchema();
    } catch (error) {
      toast.error('Failed to add foreign key');
    } finally {
      setLoading(false);
    }
  };

  const handleDropForeignKey = async (constraintName) => {
    if (!selectedTable || !constraintName || !confirm(`Are you sure you want to drop foreign key constraint '${constraintName}'?`)) return;

    try {
      setLoading(true);
      await tableManagementAPI.dropForeignKey(projectId, selectedTable, constraintName);
      toast.success('Foreign key dropped successfully');
      await fetchTableSchema();
    } catch (error) {
      toast.error('Failed to drop foreign key');
    } finally {
      setLoading(false);
    }
  };

  if (!projectId) {
    return (
      <div className="text-center py-8 text-gray-500">
        Please select a project first
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-gray-900">Database Schema Manager</h2>
        <button
          onClick={fetchTables}
          disabled={loading}
          className="cursor-pointer flex items-center gap-2 px-3 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
        >
          <RefreshCw className="h-4 w-4" />
          Refresh Schema
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-md p-4">
          <div className="flex items-center gap-2">
            <span className="text-red-700">{error}</span>
          </div>
        </div>
      )}

      {/* Table Selection */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Select Table</h3>
        {loading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
            <span className="ml-2">Loading tables...</span>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {tables.map(table => (
              <button
                key={table}
                onClick={() => setSelectedTable(table)}
                className={`p-3 text-left rounded-md border transition-colors ${
                  selectedTable === table
                    ? 'border-blue-500 bg-blue-50 text-blue-700'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="font-medium">{table}</div>
                <div className="text-sm text-gray-500">
                  Click to view schema
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Table Schema Details */}
      {selectedTable && schemaData && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-medium text-gray-900">
              {selectedTable} - Schema Details
            </h3>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowAddColumn(true)}
                className="flex items-center gap-2 px-3 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
              >
                <Plus className="h-4 w-4" />
                Add Column
              </button>
              <button
                onClick={() => setShowAddForeignKey(true)}
                className="flex items-center gap-2 px-3 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700"
              >
                <Link className="h-4 w-4" />
                Add Foreign Key
              </button>
            </div>
          </div>

          {/* Columns */}
          <div className="mb-6">
            <h4 className="text-md font-medium text-gray-900 mb-3">Columns</h4>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Name
                    </th>
                    <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Type
                    </th>
                    <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Nullable
                    </th>
                    <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Default
                    </th>
                    <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {schemaData.map((column, index) => (
                    <tr key={index}>
                      <td className="px-3 py-2 text-sm text-gray-900">{column.column_name}</td>
                      <td className="px-3 py-2 text-sm text-gray-500">{column.data_type}</td>
                      <td className="px-3 py-2 text-sm text-gray-500">
                        {column.is_nullable === 'YES' ? 'YES' : 'NO'}
                      </td>
                      <td className="px-3 py-2 text-sm text-gray-500">
                        {column.column_default || '-'}
                      </td>
                      <td className="px-3 py-2 text-sm text-gray-500">
                        <button
                          onClick={() => handleDropColumn(column.column_name)}
                          className="text-red-600 hover:text-red-700"
                          title="Drop column"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Foreign Keys */}
          <div>
            <h4 className="text-md font-medium text-gray-900 mb-3">Foreign Keys</h4>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Column
                    </th>
                    <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      References
                    </th>
                    <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Constraint
                    </th>
                    <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {schemaData.foreignKeys && schemaData.foreignKeys.length > 0 ? (
                    schemaData.foreignKeys.map((fk, index) => (
                      <tr key={index}>
                        <td className="px-3 py-2 text-sm text-gray-900">{fk.column_name}</td>
                        <td className="px-3 py-2 text-sm text-gray-500">
                          {fk.foreign_table_name}.{fk.foreign_column_name}
                        </td>
                        <td className="px-3 py-2 text-sm text-gray-500">{fk.constraint_name}</td>
                        <td className="px-3 py-2 text-sm text-gray-500">
                          <button
                            onClick={() => handleDropForeignKey(fk.constraint_name)}
                            className="text-red-600 hover:text-red-700"
                            title="Drop foreign key"
                          >
                            <Unlink className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="4" className="px-3 py-2 text-sm text-gray-500 text-center">
                        No foreign keys defined
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Add Column Modal */}
      {showAddColumn && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
            <div className="p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Add Column</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Column Name
                  </label>
                  <input
                    type="text"
                    value={newColumn.name}
                    onChange={(e) => setNewColumn({ ...newColumn, name: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter column name"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Data Type
                  </label>
                  <select
                    value={newColumn.data_type}
                    onChange={(e) => setNewColumn({ ...newColumn, data_type: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {columnTypes.map(type => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={newColumn.is_nullable}
                    onChange={(e) => setNewColumn({ ...newColumn, is_nullable: e.target.checked })}
                    className="rounded"
                  />
                  <label className="text-sm font-medium text-gray-700">NULLABLE</label>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Default Value
                  </label>
                  <input
                    type="text"
                    value={newColumn.column_default}
                    onChange={(e) => setNewColumn({ ...newColumn, column_default: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Default value (optional)"
                  />
                </div>
              </div>
              <div className="flex items-center justify-end gap-3 mt-6">
                <button
                  onClick={() => setShowAddColumn(false)}
                  className="px-4 py-2 text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
                >
                  Cancel
                </button>
                <button
                  onClick={handleAddColumn}
                  disabled={loading}
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
                >
                  {loading ? 'Adding...' : 'Add Column'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Foreign Key Modal */}
      {showAddForeignKey && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
            <div className="p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Add Foreign Key</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Column
                  </label>
                  <select
                    value={newForeignKey.column}
                    onChange={(e) => setNewForeignKey({ ...newForeignKey, column: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Select column</option>
                    {schemaData?.map(col => (
                      <option key={col.column_name} value={col.column_name}>{col.column_name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Reference Table
                  </label>
                  <select
                    value={newForeignKey.referenceTable}
                    onChange={(e) => {
                      setNewForeignKey({ 
                        ...newForeignKey, 
                        referenceTable: e.target.value,
                        referenceColumn: ''
                      });
                    }}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Select table</option>
                    {tables.filter(table => table !== selectedTable).map(table => (
                      <option key={table} value={table}>{table}</option>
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
                    onChange={(e) => setNewForeignKey({ ...newForeignKey, referenceColumn: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter reference column name"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Constraint Name
                  </label>
                  <input
                    type="text"
                    value={newForeignKey.constraintName}
                    onChange={(e) => setNewForeignKey({ ...newForeignKey, constraintName: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Auto-generated if empty"
                  />
                </div>
              </div>
              <div className="flex items-center justify-end gap-3 mt-6">
                <button
                  onClick={() => setShowAddForeignKey(false)}
                  className="px-4 py-2 text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
                >
                  Cancel
                </button>
                <button
                  onClick={handleAddForeignKey}
                  disabled={loading}
                  className="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 disabled:opacity-50"
                >
                  {loading ? 'Adding...' : 'Add Foreign Key'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SchemaManager;
