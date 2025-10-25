import React, { useState, useEffect } from 'react';
import { Edit, Trash2, Plus, RefreshCw, Loader2, Eye, EyeOff, Search, Filter, SortAsc, SortDesc } from 'lucide-react';
import { databaseAPI } from '../../services/api';
import toast from 'react-hot-toast';

const EnhancedDataTable = ({ projectId, tableName, tableSchema }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [data, setData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });

  const [editingRow, setEditingRow] = useState(null);
  const [editData, setEditData] = useState({});
  const [showInsertForm, setShowInsertForm] = useState(false);
  const [insertData, setInsertData] = useState({});
  const [visibleColumns, setVisibleColumns] = useState(new Set());

  useEffect(() => {
    if (tableName && projectId) {
      loadTableData();
    }
  }, [tableName, projectId]);

  useEffect(() => {
    if (tableSchema && tableSchema.length > 0) {
      setVisibleColumns(new Set(tableSchema.map(col => col.column_name || col.name)));
    }
  }, [tableSchema]);

  useEffect(() => {
    filterAndSortData();
  }, [data, searchTerm, sortConfig]);

  const loadTableData = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await databaseAPI.getTableData(projectId, tableName);
      setData(response.data.data || []);
    } catch (error) {
      setError('Failed to load table data');
      toast.error('Failed to load table data');
    } finally {
      setLoading(false);
    }
  };

  const filterAndSortData = () => {
    let filtered = [...data];

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(row =>
        Object.values(row).some(value =>
          String(value).toLowerCase().includes(searchTerm.toLowerCase())
        )
      );
    }

    // Apply sorting
    if (sortConfig.key) {
      filtered.sort((a, b) => {
        const aVal = a[sortConfig.key];
        const bVal = b[sortConfig.key];
        
        if (aVal < bVal) return sortConfig.direction === 'asc' ? -1 : 1;
        if (aVal > bVal) return sortConfig.direction === 'asc' ? 1 : -1;
        return 0;
      });
    }

    setFilteredData(filtered);
  };

  const handleSort = (columnName) => {
    setSortConfig(prev => ({
      key: columnName,
      direction: prev.key === columnName && prev.direction === 'asc' ? 'desc' : 'asc'
    }));
  };

  const handleEdit = (row) => {
    setEditingRow(row);
    setEditData({ ...row });
  };

  const handleSave = async () => {
    if (!editingRow || !tableName) return;
    try {
      setLoading(true);
      await databaseAPI.updateRecord(projectId, tableName, editingRow.id, editData);
      toast.success('Record updated successfully');
      setEditingRow(null);
      setEditData({});
      await loadTableData();
    } catch (error) {
      toast.error('Failed to update record');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setEditingRow(null);
    setEditData({});
  };

  const handleDelete = async (row) => {
    if (!tableName || !confirm('Are you sure you want to delete this row?')) return;
    try {
      setLoading(true);
      await databaseAPI.deleteRecord(projectId, tableName, row.id);
      toast.success('Record deleted successfully');
      await loadTableData();
    } catch (error) {
      toast.error('Failed to delete record');
    } finally {
      setLoading(false);
    }
  };

  const handleInsert = async () => {
    if (!tableName || !insertData) return;
    try {
      setLoading(true);
      await databaseAPI.createRecord(projectId, tableName, insertData);
      toast.success('Record created successfully');
      setShowInsertForm(false);
      setInsertData({});
      await loadTableData();
    } catch (error) {
      toast.error('Failed to create record');
    } finally {
      setLoading(false);
    }
  };

  const toggleColumnVisibility = (columnName) => {
    setVisibleColumns(prev => {
      const newSet = new Set(prev);
      if (newSet.has(columnName)) {
        newSet.delete(columnName);
      } else {
        newSet.add(columnName);
      }
      return newSet;
    });
  };

  const getSortIcon = (columnName) => {
    if (sortConfig.key !== columnName) return null;
    return sortConfig.direction === 'asc' ? <SortAsc size={14} /> : <SortDesc size={14} />;
  };

  if (loading && data.length === 0) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
        <span className="ml-3 text-blue-700 font-medium">Loading...</span>
      </div>
    );
  }

  if (!tableName) {
    return (
      <div className="text-center py-8 text-gray-500">
        Please select a table to view data
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-md p-4">
        <div className="flex items-center gap-2">
          <span className="text-red-700">{error}</span>
        </div>
      </div>
    );
  }

  const columns = tableSchema || [];
  const visibleColumnsList = columns.filter(col => visibleColumns.has(col.column_name || col.name));

  return (
    <div className="space-y-4">
      {/* Header with actions */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <h3 className="text-lg font-medium text-gray-900">
            {tableName} ({filteredData.length} rows)
          </h3>
          <button
            onClick={loadTableData}
            disabled={loading}
            className="flex items-center gap-2 px-3 py-1 text-sm text-gray-600 hover:text-gray-800 disabled:opacity-50"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <RefreshCw className="h-4 w-4" />
            )}
            Refresh
          </button>
        </div>
        
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowInsertForm(!showInsertForm)}
            className="cursor-pointer flex items-center gap-2 px-3 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            <Plus className="h-4 w-4" />
            Add Row
          </button>
        </div>
      </div>

      {/* Search and Filter Controls */}
      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
          <input
            type="text"
            placeholder="Search in all columns..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
      </div>

      {/* Column visibility controls */}
      <div className="bg-gray-50 p-3 rounded-md">
        <div className="flex items-center gap-2 mb-2">
          <span className="text-sm font-medium text-gray-700">Visible Columns:</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {columns.map(column => {
            const columnName = column.column_name || column.name;
            return (
              <button
                key={columnName}
                onClick={() => toggleColumnVisibility(columnName)}
                className={`flex items-center gap-1 px-2 py-1 text-xs rounded-md transition-colors ${
                  visibleColumns.has(columnName)
                    ? 'bg-blue-100 text-blue-800'
                    : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
                }`}
              >
                {visibleColumns.has(columnName) ? (
                  <Eye className="h-3 w-3" />
                ) : (
                  <EyeOff className="h-3 w-3" />
                )}
                {columnName}
              </button>
            );
          })}
        </div>
      </div>

      {/* Insert Form */}
      {showInsertForm && (
        <div className="bg-blue-50 border border-blue-200 rounded-md p-4">
          <h4 className="font-medium text-blue-900 mb-3">Add New Row</h4>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {columns.map(column => {
              const columnName = column.column_name || column.name;
              return (
                <div key={columnName}>
                  <label className="block text-xs font-medium text-blue-700 mb-1">
                    {columnName}
                  </label>
                  <input
                    type="text"
                    value={insertData[columnName] || ''}
                    onChange={(e) => setInsertData(prev => ({
                      ...prev,
                      [columnName]: e.target.value
                    }))}
                    className="w-full px-2 py-1 text-sm border border-blue-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
                    placeholder={column.data_type || column.type}
                  />
                </div>
              );
            })}
          </div>
          <div className="flex gap-2 mt-3">
            <button
              onClick={handleInsert}
              disabled={loading}
              className="px-3 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700 disabled:opacity-50"
            >
              {loading ? 'Saving...' : 'Save'}
            </button>
            <button
              onClick={() => {
                setShowInsertForm(false);
                setInsertData({});
              }}
              className="px-3 py-1 bg-gray-300 text-gray-700 text-sm rounded hover:bg-gray-400"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Data Table */}
      <div className="bg-white border border-gray-200 rounded-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                {visibleColumnsList.map(column => {
                  const columnName = column.column_name || column.name;
                  return (
                    <th
                      key={columnName}
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                      onClick={() => handleSort(columnName)}
                    >
                      <div className="flex items-center gap-1">
                        {columnName}
                        {getSortIcon(columnName)}
                      </div>
                    </th>
                  );
                })}
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {loading ? (
                <tr>
                  <td colSpan={visibleColumnsList.length + 1} className="px-6 py-4 text-center">
                    <div className="flex items-center justify-center gap-2">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Loading...
                    </div>
                  </td>
                </tr>
              ) : filteredData.length === 0 ? (
                <tr>
                  <td colSpan={visibleColumnsList.length + 1} className="px-6 py-4 text-center text-gray-500">
                    {searchTerm ? 'No data matches your search' : 'No data available'}
                  </td>
                </tr>
              ) : (
                filteredData.map((row, index) => {
                  const rowId = row.id || row._id || index;
                  return (
                    <tr key={rowId} className="hover:bg-gray-50">
                      {visibleColumnsList.map(column => {
                        const columnName = column.column_name || column.name;
                        return (
                          <td key={columnName} className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {editingRow === row ? (
                              <input
                                type="text"
                                value={editData[columnName] || ''}
                                onChange={(e) => setEditData(prev => ({
                                  ...prev,
                                  [columnName]: e.target.value
                                }))}
                                className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
                              />
                            ) : (
                              <span className="truncate max-w-xs block">
                                {row[columnName]?.toString() || ''}
                              </span>
                            )}
                          </td>
                        );
                      })}
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        {editingRow === row ? (
                          <div className="flex gap-2">
                            <button
                              onClick={handleSave}
                              className="text-green-600 hover:text-green-900"
                            >
                              Save
                            </button>
                            <button
                              onClick={handleCancel}
                              className="text-gray-600 hover:text-gray-900"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleEdit(row)}
                              className="text-blue-600 hover:text-blue-900"
                              title="Edit row"
                            >
                              <Edit className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => handleDelete(row)}
                              className="text-red-600 hover:text-red-900"
                              title="Delete row"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default EnhancedDataTable;
