// routes/CRUDRoutes.js
import express from "express";
import {
  createRecord,
  readAll,
  readOne,
  updateRecord,
  deleteRecord,
  listTables
} from "../controllers/CRUDController.js";

const router = express.Router();

// Create
router.post("/:connectionId/:table", createRecord);
// Read all
router.get("/:connectionId/:table", readAll);
// Read one
router.get("/:connectionId/:table/:id", readOne);
// Update
router.put("/:connectionId/:table/:id", updateRecord);
// Delete
router.delete("/:connectionId/:table/:id", deleteRecord);

// List tables for a connection
router.get("/:connectionId/tables", listTables);


export default router;
