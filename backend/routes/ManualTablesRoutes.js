import express from 'express';
import { authenticateToken } from '../middleware/auth.js';
import {
  addManualTables,
  getManualTables,
  removeManualTable,
  clearManualTables
} from '../controllers/ManualTablesController.js';

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

// Add manual tables to a project
router.post('/:projectId/tables', addManualTables);

// Get manual tables for a project
router.get('/:projectId/tables', getManualTables);

// Remove a specific manual table
router.delete('/:projectId/tables/:tableName', removeManualTable);

// Clear all manual tables
router.delete('/:projectId/tables', clearManualTables);

export default router;
