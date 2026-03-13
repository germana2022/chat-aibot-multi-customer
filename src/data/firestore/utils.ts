/**
 * Firestore Utility Functions
 * 
 * Helper functions for working with Firestore documents and data conversion.
 */

import type { Timestamp } from 'firebase/firestore';

/**
 * Convert Firestore Timestamp to JavaScript Date
 */
export function timestampToDate(timestamp: Timestamp): Date {
  return timestamp.toDate();
}

/**
 * Convert JavaScript Date to Firestore Timestamp
 * Note: Firestore serverTimestamp() is preferred for 'createdAt' fields
 */
export function dateToTimestamp(date: Date): Timestamp {
  return {
    seconds: Math.floor(date.getTime() / 1000),
    nanoseconds: (date.getTime() % 1000) * 1000000,
    toDate: () => date,
    toMillis: () => date.getTime(),
  } as Timestamp;
}

/**
 * Convert Firestore document data with Timestamps to entity with Dates
 */
export function convertTimestamps<TDoc extends Record<string, any>, TEntity = TDoc>(
  doc: TDoc,
  timestampFields: (keyof TDoc)[]
): TEntity {
  const converted: any = { ...doc };
  
  for (const field of timestampFields) {
    if (converted[field] && typeof (converted[field] as any).toDate === 'function') {
      converted[field] = (converted[field] as any).toDate();
    }
  }
  
  return converted as TEntity;
}

/**
 * Generate a unique ID (fallback if not using Firestore auto-generated IDs)
 */
export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}
