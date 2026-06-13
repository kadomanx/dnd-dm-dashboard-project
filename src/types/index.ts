import { Timestamp } from "firebase/firestore";

export type Role = "dm" | "player";

export interface UserProfile {
  id: string; // Document ID
  email: string;
  role: Role;
  createdAt: Timestamp;
}

export interface Character {
  id: string; // Document ID
  userId: string;
  name: string;
  race: string;
  class: string;
  hp: number;
  maxHp: number;
  ac: number;
  passivePerception: number;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface InventoryItem {
  id: string; // Document ID
  userId: string;
  characterId: string;
  name: string;
  description: string;
  cost: string;
  weight: number;
  createdAt: Timestamp;
}

export interface CampaignNote {
  id: string; // Document ID
  title: string;
  content: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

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
