import express from 'express';
import { createConnector } from '../connectors/ConnectorFactory.js';
import DBManager from '../services/DBManager.js';
import { getProjectById } from '../controllers/ProjectController.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

// Middleware to validate project access
const validateProjectAccess = async (req, res, next) => {
  try {
    const { projectId } = req.params;
    const userId = req.user.id;
    
    const project = await getProjectById(projectId);
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }
    
    // Convert both to strings for comparison (MongoDB ObjectId comparison)
    if (project.userId.toString() !== userId.toString()) {
      return res.status(403).json({ error: 'Access denied' });
    }
    
    if (project.status !== 'connected') {
      return res.status(400).json({ error: 'Project is not connected' });
    }
    
    req.project = project;
    next();
  } catch (error) {
    console.error('Validate project access error:', error);
    res.status(500).json({ error: 'Failed to validate project access' });
  }
};

// Get tables/collections for a project
router.get('/:projectId/tables', validateProjectAccess, async (req, res) => {
  try {
    const { projectId } = req.params;
    const connection = DBManager.getConnection(req.project.connectionId);
    const connector = await createConnector(connection);
    
    const tables = await connector.listTables();
    res.json({ tables });
  } catch (error) {
    console.error('Get tables error:', error);
    res.status(500).json({ error: 'Failed to get tables' });
  }
});

// Get table schema
router.get('/:projectId/tables/:tableName/schema', validateProjectAccess, async (req, res) => {
  try {
    const { tableName } = req.params;
    const connection = DBManager.getConnection(req.project.connectionId);
    const connector = await createConnector(connection);
    
    const schema = await connector.getTableSchema(tableName);
    res.json({ schema });
  } catch (error) {
    console.error('Get schema error:', error);
    res.status(500).json({ error: 'Failed to get table schema' });
  }
});

// Get table data
router.get('/:projectId/tables/:tableName', validateProjectAccess, async (req, res) => {
  try {
    const { tableName } = req.params;
    const connection = DBManager.getConnection(req.project.connectionId);
    const connector = await createConnector(connection);
    
    const data = await connector.readAll(tableName);
    res.json({ data });
  } catch (error) {
    console.error('Get table data error:', error);
    res.status(500).json({ error: 'Failed to get table data' });
  }
});

// Get single record
router.get('/:projectId/tables/:tableName/:id', validateProjectAccess, async (req, res) => {
  try {
    const { tableName, id } = req.params;
    const connection = DBManager.getConnection(req.project.connectionId);
    const connector = await createConnector(connection);
    
    const record = await connector.readOne(tableName, id);
    if (!record) {
      return res.status(404).json({ error: 'Record not found' });
    }
    
    res.json({ data: record });
  } catch (error) {
    console.error('Get record error:', error);
    res.status(500).json({ error: 'Failed to get record' });
  }
});

// Create new record
router.post('/:projectId/tables/:tableName', validateProjectAccess, async (req, res) => {
  try {
    const { tableName } = req.params;
    const connection = DBManager.getConnection(req.project.connectionId);
    const connector = await createConnector(connection);
    
    console.log('Creating record in table:', tableName);
    console.log('Data:', req.body);
    console.log('Connection type:', connection.type);
    
    const newRecord = await connector.create(tableName, req.body);
    res.status(201).json({ data: newRecord });
  } catch (error) {
    console.error('Create record error:', error);
    console.error('Error details:', {
      message: error.message,
      stack: error.stack,
      tableName: req.params.tableName,
      data: req.body
    });
    res.status(500).json({ error: error.message || 'Failed to create record' });
  }
});

// Update record
router.put('/:projectId/tables/:tableName/:id', validateProjectAccess, async (req, res) => {
  try {
    const { tableName, id } = req.params;
    const connection = DBManager.getConnection(req.project.connectionId);
    const connector = await createConnector(connection);
    
    const updatedRecord = await connector.update(tableName, id, req.body);
    res.json({ data: updatedRecord });
  } catch (error) {
    console.error('Update record error:', error);
    res.status(500).json({ error: 'Failed to update record' });
  }
});

// Delete record
router.delete('/:projectId/tables/:tableName/:id', validateProjectAccess, async (req, res) => {
  try {
    const { tableName, id } = req.params;
    const connection = DBManager.getConnection(req.project.connectionId);
    const connector = await createConnector(connection);
    
    const deletedRecord = await connector.delete(tableName, id);
    res.json({ data: deletedRecord });
  } catch (error) {
    console.error('Delete record error:', error);
    res.status(500).json({ error: 'Failed to delete record' });
  }
});

// Get table statistics
router.get('/:projectId/tables/:tableName/stats', validateProjectAccess, async (req, res) => {
  try {
    const { tableName } = req.params;
    const connection = DBManager.getConnection(req.project.connectionId);
    const connector = await createConnector(connection);
    
    const stats = await connector.getTableStats(tableName);
    res.json({ stats });
  } catch (error) {
    console.error('Get table stats error:', error);
    res.status(500).json({ error: 'Failed to get table statistics' });
  }
});

export default router;
