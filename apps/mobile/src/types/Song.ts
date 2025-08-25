// Song domain types for lifecycle management and split-sheets

export type ContributorRole = 'writer' | 'producer' | 'performer' | 'publisher' | 'other';

export type SongLifecycleStage = 
  | 'draft' 
  | 'split_pending' 
  | 'split_verified' 
  | 'registered' 
  | 'released' 
  | 'archived';

export interface SplitRow {
  id: string;
  name: string;
  role: ContributorRole;
  pctBips: number; // 0..10000
  email?: string;
  pro?: string;        // performing rights org
  ipi?: string;        // IPI/CAE
  publisher?: string;  // publisher name
  proStatus?: 'yes' | 'no' | 'unknown';
}

export interface SongSplitSheet {
  rows: SplitRow[];
  initiatorRowId?: string; // ID of the row that gets leftover bips
  isNormalized: boolean;
  lastNormalizedAt?: string;
}

export interface SongRegistration {
  isrcCode?: string;
  publishingRights?: string;
  masterRights?: string;
  registrationDate?: string;
  registrationStatus?: 'pending' | 'approved' | 'rejected';
}

export interface Song {
  id: string;
  title: string;
  artists: string[];
  genre?: string;
  duration?: number; // in seconds
  createdAt: string;
  updatedAt: string;
  
  // Lifecycle management
  lifecycle: {
    stage: SongLifecycleStage;
    stageHistory: Array<{
      stage: SongLifecycleStage;
      timestamp: string;
      notes?: string;
    }>;
  };
  
  // Split-sheet management
  splitSheet: SongSplitSheet;
  
  // Registration and rights
  registration: SongRegistration;
  
  // Metadata
  metadata?: {
    bpm?: number;
    key?: string;
    recordingDate?: string;
    notes?: string;
  };
}