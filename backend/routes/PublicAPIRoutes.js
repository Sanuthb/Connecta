import express from "express";
import { generatePublicAPI, handlePublicAPI } from "../controllers/PublicAPIController.js";
import { authenticateToken } from "../middleware/auth.js";

const router = express.Router();

// Generate public API key for a project (requires authentication)
router.post("/generate/:projectId", authenticateToken, generatePublicAPI);

// Public API endpoints (no auth required beyond API key)
router.get("/:apiKey/:table", handlePublicAPI);
router.post("/:apiKey/:table", handlePublicAPI);
router.put("/:apiKey/:table", handlePublicAPI);
router.patch("/:apiKey/:table", handlePublicAPI);
router.delete("/:apiKey/:table", handlePublicAPI);
router.get("/:apiKey/:table/:id", handlePublicAPI);
router.put("/:apiKey/:table/:id", handlePublicAPI);
router.patch("/:apiKey/:table/:id", handlePublicAPI);
router.delete("/:apiKey/:table/:id", handlePublicAPI);

// Note: Express will automatically return 404 for unmatched routes
// No need for catch-all routes that cause path-to-regexp errors

export default router;