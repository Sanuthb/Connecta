// connectors/ConnectorFactory.js
import PostgresConnector from "./PostgresConnector.js";
import MongoConnector from "./MongoConnector.js";
import FirebaseConnector from "./FirebaseConnector.js";
import SupabaseConnector from "./SupabaseConnector.js";

export function createConnector({ type, client, meta }) {
  switch (type) {
    case "neondb":
    case "postgres":
      return new PostgresConnector(client, meta);
    case "mongodb":
      return new MongoConnector(client, meta);
    case "firebase":
      // client = { appName, app, firestore }
      return new FirebaseConnector(client.firestore);
    case "supabase":
      return new SupabaseConnector(client);
    default:
      throw new Error("Unsupported connector type");
  }
}
