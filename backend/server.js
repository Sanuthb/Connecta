import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/database.js";
import connectRoute from "./routes/DBConnectRoute.js";
import crudRoutes from "./routes/CRUDRoutes.js";
import schemaRoutes from "./routes/SchemaRoutes.js";
import publicAPIRoutes from "./routes/PublicAPIRoutes.js";
import authRoutes from "./routes/AuthRoutes.js";
import projectRoutes from "./routes/ProjectRoutes.js";
import projectCRUDRoutes from "./routes/ProjectCRUDRoutes.js";
import tableManagementRoutes from "./routes/TableManagementRoutes.js";
import manualTablesRoutes from "./routes/ManualTablesRoutes.js";
import legacyRoutes from "./routes/LegacyRoutes.js";

dotenv.config();

// Connect to MongoDB
connectDB();
const app = express();

// Middleware
app.use(cors());
app.use(express.json({ limit: "5mb" }));

// Public routes
app.use("/api/auth", authRoutes);

// Legacy routes (for backward compatibility)
app.use("/api/v1/db/connectdb", connectRoute);
app.use("/api/v1/db", crudRoutes);
app.use("/api/v1/schema", schemaRoutes);
app.use("/api/v1/db", legacyRoutes);

// New project-based routes
app.use("/api/projects", projectRoutes);
app.use("/api/projects", projectCRUDRoutes);
app.use("/api/projects", tableManagementRoutes);
app.use("/api/manual-tables", manualTablesRoutes);

// Public API routes
app.use("/api/public", publicAPIRoutes);

// Health check
app.get("/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date() });
});

const port = process.env.PORT || 9000;
app.listen(port, () => console.log(`Server listening on ${port}`));