// controllers/ConnectionController.js
import { v4 as uuidv4 } from "uuid";
import { Pool } from "pg";
import { MongoClient } from "mongodb";
import admin from "firebase-admin";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import DBManager from "../services/DBManager.js";

function parseMongoDbName(connectionString) {
  // Try to extract '/dbname' from URI if provided, fallback to 'test'
  const m = connectionString.match(/\/([^/?]+)(\?|$)/);
  return m ? m[1] : "test";
}

export const connection = async (req, res) => {
  try {
    const { type, config } = req.body;
    if (!type || !config) return res.status(400).json({ error: "Missing type or config" });

    const connectionId = uuidv4();
    let client = null;
    let meta = {};

    switch (type) {
      case "neondb": // Postgres (Neon)
      case "postgres": {
        if (!config.connectionString) return res.status(400).json({ error: "Missing connectionString" });
        const pool = new Pool({ connectionString: config.connectionString });
        // quick smoke test
        await pool.query("SELECT 1");
        client = pool;
        meta = { schema: config.schema || "public" };
        break;
      }

      case "mongodb": {
        if (!config.connectionString) return res.status(400).json({ error: "Missing connectionString" });
        const clientMongo = new MongoClient(config.connectionString);
        await clientMongo.connect();
        const dbName = config.dbName || parseMongoDbName(config.connectionString) || "test";
        client = clientMongo;
        meta = { dbName };
        break;
      }

      case "firebase": {
        if (!config.serviceAccount) return res.status(400).json({ error: "Missing serviceAccount" });
        // initialize named app so multiple firebase connections can coexist
        const appName = `app-${connectionId}`;
        admin.initializeApp({
          credential: admin.credential.cert(config.serviceAccount),
        }, appName);
        const firestore = admin.app(appName).firestore();
        client = { appName, app: admin.app(appName), firestore };
        meta = { projectId: config.serviceAccount.project_id };
        break;
      }

      case "supabase": {
        if (!config.url || !config.anonKey) return res.status(400).json({ error: "Missing supabase url/key" });
        const supabase = createSupabaseClient(config.url, config.anonKey);
        // no easy smoke test in general, user must ensure url/key valid
        client = supabase;
        meta = { url: config.url };
        break;
      }

      default:
        return res.status(400).json({ error: "Unsupported database type" });
    }

    DBManager.setConnection(connectionId, { type, client, meta, projectId: null, userId: null });

    return res.status(200).json({
      message: `Connected to ${type}`,
      connectionId,
      meta,
    });
  } catch (error) {
    console.error("connect error:", error);
    return res.status(500).json({ error: "Connection failed", details: error.message });
  }
};
