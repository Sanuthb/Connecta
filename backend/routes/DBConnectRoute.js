// routes/DBConnectRoute.js
import express from "express";
import { connection } from "../controllers/ConnectionController.js";
const router = express.Router();

router.post("/connect", connection);

export default router;
