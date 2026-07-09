/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { initializeApp } from 'firebase/app';
import { 
  getFirestore, 
  doc, 
  getDocFromServer,
  collection,
  setDoc,
  updateDoc,
  onSnapshot 
} from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyBz7hNsZsMlGKCslTQwewTAYH2poVA-GMA",
  authDomain: "mystic-grid-b3bk6.firebaseapp.com",
  projectId: "mystic-grid-b3bk6",
  storageBucket: "mystic-grid-b3bk6.firebasestorage.app",
  messagingSenderId: "828685126929",
  appId: "1:828685126929:web:f11917cae2fe81cbcd50b0"
};

const customDatabaseId = "ai-studio-aimeefoodposwebs-d38419b7-7f7d-4a79-99d3-e5d03aa14fb9";

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firestore
export const db = getFirestore(app, customDatabaseId);

export { collection, doc, setDoc, updateDoc, onSnapshot };

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  }
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: null,
      email: null,
      emailVerified: null,
      isAnonymous: null,
      tenantId: null,
      providerInfo: []
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}
