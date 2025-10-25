import express from 'express';
import { authenticateToken } from '../middleware/auth.js';
import {
  createTable,
  dropTable,
  addColumn,
  dropColumn,
  addForeignKey,
  dropForeignKey,
  getForeignKeys
} from '../controllers/TableManagementController.js';

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

// Create table
router.post('/:projectId/tables', createTable);

// Drop table
router.delete('/:projectId/tables/:tableName', dropTable);

// Add column to table
router.post('/:projectId/tables/:tableName/columns', addColumn);

// Drop column from table
router.delete('/:projectId/tables/:tableName/columns/:columnName', dropColumn);

// Add foreign key to table
router.post('/:projectId/tables/:tableName/foreign-keys', addForeignKey);

// Drop foreign key from table
router.delete('/:projectId/tables/:tableName/foreign-keys/:constraintName', dropForeignKey);

// Get foreign keys for table
router.get('/:projectId/tables/:tableName/foreign-keys', getForeignKeys);

export default router;
