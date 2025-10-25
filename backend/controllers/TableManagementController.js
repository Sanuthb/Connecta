import { createConnector } from '../connectors/ConnectorFactory.js';
import DBManager from '../services/DBManager.js';
import { getProjectById } from './ProjectController.js';

// Create table
export const createTable = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { tableName, columns, foreignKeys = [] } = req.body;
    const userId = req.user.id;
    
    // Validate input
    if (!tableName || !columns || !Array.isArray(columns)) {
      return res.status(400).json({ error: 'Table name and columns are required' });
    }
    
    // Get project and validate access
    const project = await getProjectById(projectId);
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }
    
    if (project.userId.toString() !== userId.toString()) {
      return res.status(403).json({ error: 'Access denied' });
    }
    
    if (project.status !== 'connected') {
      return res.status(400).json({ error: 'Project is not connected' });
    }
    
    // Get connection and create connector
    const connection = DBManager.getConnection(project.connectionId);
    const connector = await createConnector(connection);
    
    // Create table
    const result = await connector.createTable(tableName, columns, foreignKeys);
    
    res.json({
      message: 'Table created successfully',
      tableName,
      result
    });
  } catch (error) {
    console.error('Create table error:', error);
    res.status(500).json({ error: error.message || 'Failed to create table' });
  }
};

// Drop table
export const dropTable = async (req, res) => {
  try {
    const { projectId, tableName } = req.params;
    const userId = req.user.id;
    
    // Get project and validate access
    const project = await getProjectById(projectId);
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }
    
    if (project.userId.toString() !== userId.toString()) {
      return res.status(403).json({ error: 'Access denied' });
    }
    
    if (project.status !== 'connected') {
      return res.status(400).json({ error: 'Project is not connected' });
    }
    
    // Get connection and create connector
    const connection = DBManager.getConnection(project.connectionId);
    const connector = await createConnector(connection);
    
    // Drop table
    const result = await connector.dropTable(tableName);
    
    res.json({
      message: 'Table dropped successfully',
      tableName,
      result
    });
  } catch (error) {
    console.error('Drop table error:', error);
    res.status(500).json({ error: error.message || 'Failed to drop table' });
  }
};

// Add column to table
export const addColumn = async (req, res) => {
  try {
    const { projectId, tableName } = req.params;
    const { column } = req.body;
    const userId = req.user.id;
    
    // Validate input
    if (!column || !column.name || !column.type) {
      return res.status(400).json({ error: 'Column name and type are required' });
    }
    
    // Get project and validate access
    const project = await getProjectById(projectId);
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }
    
    if (project.userId.toString() !== userId.toString()) {
      return res.status(403).json({ error: 'Access denied' });
    }
    
    if (project.status !== 'connected') {
      return res.status(400).json({ error: 'Project is not connected' });
    }
    
    // Get connection and create connector
    const connection = DBManager.getConnection(project.connectionId);
    const connector = await createConnector(connection);
    
    // Add column
    const result = await connector.addColumn(tableName, column);
    
    res.json({
      message: 'Column added successfully',
      tableName,
      column: column.name,
      result
    });
  } catch (error) {
    console.error('Add column error:', error);
    res.status(500).json({ error: error.message || 'Failed to add column' });
  }
};

// Drop column from table
export const dropColumn = async (req, res) => {
  try {
    const { projectId, tableName, columnName } = req.params;
    const userId = req.user.id;
    
    // Get project and validate access
    const project = await getProjectById(projectId);
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }
    
    if (project.userId.toString() !== userId.toString()) {
      return res.status(403).json({ error: 'Access denied' });
    }
    
    if (project.status !== 'connected') {
      return res.status(400).json({ error: 'Project is not connected' });
    }
    
    // Get connection and create connector
    const connection = DBManager.getConnection(project.connectionId);
    const connector = await createConnector(connection);
    
    // Drop column
    const result = await connector.dropColumn(tableName, columnName);
    
    res.json({
      message: 'Column dropped successfully',
      tableName,
      columnName,
      result
    });
  } catch (error) {
    console.error('Drop column error:', error);
    res.status(500).json({ error: error.message || 'Failed to drop column' });
  }
};

// Add foreign key to table
export const addForeignKey = async (req, res) => {
  try {
    const { projectId, tableName } = req.params;
    const { column, referenceTable, referenceColumn, constraintName } = req.body;
    const userId = req.user.id;
    
    // Validate input
    if (!column || !referenceTable || !referenceColumn) {
      return res.status(400).json({ error: 'Column, reference table, and reference column are required' });
    }
    
    // Get project and validate access
    const project = await getProjectById(projectId);
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }
    
    if (project.userId.toString() !== userId.toString()) {
      return res.status(403).json({ error: 'Access denied' });
    }
    
    if (project.status !== 'connected') {
      return res.status(400).json({ error: 'Project is not connected' });
    }
    
    // Get connection and create connector
    const connection = DBManager.getConnection(project.connectionId);
    const connector = await createConnector(connection);
    
    // Add foreign key
    const result = await connector.addForeignKey(tableName, column, referenceTable, referenceColumn, constraintName);
    
    res.json({
      message: 'Foreign key added successfully',
      tableName,
      column,
      referenceTable,
      referenceColumn,
      result
    });
  } catch (error) {
    console.error('Add foreign key error:', error);
    res.status(500).json({ error: error.message || 'Failed to add foreign key' });
  }
};

// Drop foreign key from table
export const dropForeignKey = async (req, res) => {
  try {
    const { projectId, tableName, constraintName } = req.params;
    const userId = req.user.id;
    
    // Get project and validate access
    const project = await getProjectById(projectId);
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }
    
    if (project.userId.toString() !== userId.toString()) {
      return res.status(403).json({ error: 'Access denied' });
    }
    
    if (project.status !== 'connected') {
      return res.status(400).json({ error: 'Project is not connected' });
    }
    
    // Get connection and create connector
    const connection = DBManager.getConnection(project.connectionId);
    const connector = await createConnector(connection);
    
    // Drop foreign key
    const result = await connector.dropForeignKey(tableName, constraintName);
    
    res.json({
      message: 'Foreign key dropped successfully',
      tableName,
      constraintName,
      result
    });
  } catch (error) {
    console.error('Drop foreign key error:', error);
    res.status(500).json({ error: error.message || 'Failed to drop foreign key' });
  }
};

// Get foreign keys for table
export const getForeignKeys = async (req, res) => {
  try {
    const { projectId, tableName } = req.params;
    const userId = req.user.id;
    
    // Get project and validate access
    const project = await getProjectById(projectId);
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }
    
    if (project.userId.toString() !== userId.toString()) {
      return res.status(403).json({ error: 'Access denied' });
    }
    
    if (project.status !== 'connected') {
      return res.status(400).json({ error: 'Project is not connected' });
    }
    
    // Get connection and create connector
    const connection = DBManager.getConnection(project.connectionId);
    const connector = await createConnector(connection);
    
    // Get foreign keys
    const foreignKeys = await connector.getForeignKeys(tableName);
    
    res.json({ foreignKeys });
  } catch (error) {
    console.error('Get foreign keys error:', error);
    res.status(500).json({ error: error.message || 'Failed to get foreign keys' });
  }
};
