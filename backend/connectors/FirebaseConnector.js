// connectors/FirebaseConnector.js
import BaseConnector from "./BaseConnector.js";

export default class FirebaseConnector extends BaseConnector {
  constructor(firestore) {
    super();
    this.db = firestore; // admin.firestore()
  }

  async create(collection, data) {
    const ref = await this.db.collection(collection).add(data);
    return { id: ref.id, ...data };
  }

  async readAll(collection) {
    const snap = await this.db.collection(collection).get();
    return snap.docs.map(d => ({ id: d.id, ...d.data() }));
  }

  async readOne(collection, id) {
    const doc = await this.db.collection(collection).doc(id).get();
    return doc.exists ? { id: doc.id, ...doc.data() } : null;
  }

  async update(collection, id, data) {
    await this.db.collection(collection).doc(id).update(data);
    const updated = await this.readOne(collection, id);
    return updated;
  }

  async delete(collection, id) {
    const existing = await this.readOne(collection, id);
    await this.db.collection(collection).doc(id).delete();
    return existing;
  }
  async listTables() {
    try {
      const collections = await this.db.listCollections();
      return collections.map(c => c.id);
    } catch (error) {
      console.error('Error listing Firebase collections:', error);
      return [];
    }
  }

  async getTableSchema(collection) {
    // Firebase is schemaless, so infer from sample documents
    try {
      const sample = await this.db.collection(collection).limit(1).get();
      if (sample.empty) return [];
      
      const doc = sample.docs[0];
      const data = doc.data();
      
      return Object.keys(data).map(key => ({
        field: key,
        type: typeof data[key],
        sample: data[key]
      }));
    } catch (error) {
      console.error('Error getting Firebase collection schema:', error);
      return [];
    }
  }

  async getTableStats(collection) {
    try {
      const snapshot = await this.db.collection(collection).get();
      return { 
        documentCount: snapshot.size,
        collectionName: collection 
      };
    } catch (error) {
      console.error('Error getting Firebase collection stats:', error);
      return { documentCount: 0, collectionName: collection };
    }
  }

}
