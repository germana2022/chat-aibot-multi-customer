/**
 * Base Repository
 * 
 * Provides common Firestore operations that can be extended by specific repositories.
 */

import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  type WhereFilterOp,
  type OrderByDirection,
  type QueryConstraint,
  type DocumentData,
  type CollectionReference,
} from 'firebase/firestore';
import { db } from '../../config/firebase.config';

export interface QueryOptions {
  orderByField?: string;
  orderDirection?: OrderByDirection;
  limitCount?: number;
}

export class BaseRepository<T extends DocumentData> {
  protected collectionName: string;
  protected collectionRef: CollectionReference;

  constructor(collectionName: string) {
    this.collectionName = collectionName;
    this.collectionRef = collection(db, collectionName);
  }

  /**
   * Get document by ID
   */
  async getById(id: string): Promise<T | null> {
    try {
      const docRef = doc(this.collectionRef, id);
      const docSnap = await getDoc(docRef);
      
      if (docSnap.exists()) {
        return { id: docSnap.id, ...docSnap.data() } as unknown as T;
      }
      
      return null;
    } catch (error) {
      console.error(`Error getting document from ${this.collectionName}:`, error);
      throw error;
    }
  }

  /**
   * Get all documents in collection
   */
  async getAll(options?: QueryOptions): Promise<T[]> {
    try {
      const constraints: QueryConstraint[] = [];
      
      if (options?.orderByField) {
        constraints.push(orderBy(options.orderByField, options.orderDirection || 'asc'));
      }
      
      if (options?.limitCount) {
        constraints.push(limit(options.limitCount));
      }
      
      const q = constraints.length > 0 
        ? query(this.collectionRef, ...constraints)
        : this.collectionRef;
      
      const querySnapshot = await getDocs(q);
      
      return querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as unknown as T));
    } catch (error) {
      console.error(`Error getting all documents from ${this.collectionName}:`, error);
      throw error;
    }
  }

  /**
   * Query documents with filters
   */
  async queryDocuments(
    filters: Array<{ field: string; operator: WhereFilterOp; value: any }>,
    options?: QueryOptions
  ): Promise<T[]> {
    try {
      const constraints: QueryConstraint[] = filters.map(f => 
        where(f.field, f.operator, f.value)
      );
      
      if (options?.orderByField) {
        constraints.push(orderBy(options.orderByField, options.orderDirection || 'asc'));
      }
      
      if (options?.limitCount) {
        constraints.push(limit(options.limitCount));
      }
      
      const q = query(this.collectionRef, ...constraints);
      const querySnapshot = await getDocs(q);
      
      return querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as unknown as T));
    } catch (error) {
      console.error(`Error querying ${this.collectionName}:`, error);
      throw error;
    }
  }

  /**
   * Create document with auto-generated ID
   */
  async create(data: Omit<T, 'id'>): Promise<T> {
    try {
      const docRef = await addDoc(this.collectionRef, data);
      const docSnap = await getDoc(docRef);
      
      return { id: docSnap.id, ...docSnap.data() } as unknown as T;
    } catch (error) {
      console.error(`Error creating document in ${this.collectionName}:`, error);
      throw error;
    }
  }

  /**
   * Create or update document with specific ID
   */
  async set(id: string, data: Omit<T, 'id'>): Promise<T> {
    try {
      const docRef = doc(this.collectionRef, id);
      await setDoc(docRef, data);
      
      return { id, ...data } as unknown as T;
    } catch (error) {
      console.error(`Error setting document in ${this.collectionName}:`, error);
      throw error;
    }
  }

  /**
   * Update existing document
   */
  async update(id: string, data: Partial<Omit<T, 'id'>>): Promise<void> {
    try {
      const docRef = doc(this.collectionRef, id);
      await updateDoc(docRef, data);
    } catch (error) {
      console.error(`Error updating document in ${this.collectionName}:`, error);
      throw error;
    }
  }

  /**
   * Delete document by ID
   */
  async delete(id: string): Promise<void> {
    try {
      const docRef = doc(this.collectionRef, id);
      await deleteDoc(docRef);
    } catch (error) {
      console.error(`Error deleting document from ${this.collectionName}:`, error);
      throw error;
    }
  }

  /**
   * Check if document exists
   */
  async exists(id: string): Promise<boolean> {
    try {
      const docRef = doc(this.collectionRef, id);
      const docSnap = await getDoc(docRef);
      return docSnap.exists();
    } catch (error) {
      console.error(`Error checking document existence in ${this.collectionName}:`, error);
      throw error;
    }
  }
}
