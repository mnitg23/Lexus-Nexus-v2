// Wizard types for registration flow

export type PersonRef =
  | { 
      kind: 'user'; 
      userId: string; 
      handle?: string; 
      name: string; 
      email?: string; 
      phone?: string; 
      ipi?: string; 
      pro?: string; 
      publisher?: string 
    }
  | { 
      kind: 'guest'; 
      name: string; 
      email?: string; 
      phone?: string; 
      ipi?: string; 
      proStatus: 'yes' | 'no' | 'unknown'; 
      pro?: string; 
      publisher?: string 
    };

export type ContributorRole = 'Author' | 'Composer' | 'Author & Composer';

export type WizardContributor = {
  person: PersonRef;
  role: ContributorRole;
  pct: number;
};

export interface Step1Data {
  title: string;
  alternateTitles: string[];
  publicDomain: boolean | null;
  released: boolean | null;
}

export interface Step2Data {
  contributors: WizardContributor[];
}

export interface Step3Data {
  recordingSource: 'manual' | 'none' | null;
  isrc?: string;
  recordingTitle?: string;
  recordingArtist?: string;
  releaseDate?: string;
}

export interface Step4Data {
  confirmed: boolean;
}

export interface WizardDraft {
  draftVersion: number;
  currentStep: 1 | 2 | 3 | 4;
  lastSaved?: string;
  step1: Step1Data;
  step2: Step2Data;
  step3: Step3Data;
  step4: Step4Data;
}

import { WIZARD_DRAFT_VERSION } from '../constants/wizard';

export const createEmptyDraft = (): WizardDraft => ({
  draftVersion: WIZARD_DRAFT_VERSION,
  currentStep: 1,
  step1: {
    title: '',
    alternateTitles: [],
    publicDomain: null,
    released: null,
  },
  step2: {
    contributors: [],
  },
  step3: {
    recordingSource: null,
  },
  step4: {
    confirmed: false,
  },
});