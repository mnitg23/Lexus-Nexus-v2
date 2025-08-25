import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { WizardDraft, createEmptyDraft, Step1Data, Step2Data, Step3Data, Step4Data } from '../types/Wizard';
import { WIZARD_DRAFT_VERSION } from '../constants/wizard';

interface WizardStore {
  draft: WizardDraft;
  
  // Actions
  setCurrentStep: (step: 1 | 2 | 3 | 4) => void;
  updateStep1: (data: Partial<Step1Data>) => void;
  updateStep2: (data: Partial<Step2Data>) => void;
  updateStep3: (data: Partial<Step3Data>) => void;
  updateStep4: (data: Partial<Step4Data>) => void;
  saveDraft: () => void;
  resetDraft: () => void;
  isDirty: () => boolean;
}

export const useWizardStore = create<WizardStore>()(
  persist(
    (set, get) => ({
      draft: createEmptyDraft(),
      
      setCurrentStep: (step: 1 | 2 | 3 | 4) => {
        set(state => ({
          draft: {
            ...state.draft,
            currentStep: step,
          },
        }));
      },
      
      updateStep1: (data: Partial<Step1Data>) => {
        set(state => ({
          draft: {
            ...state.draft,
            step1: {
              ...state.draft.step1,
              ...data,
            },
          },
        }));
      },
      
      updateStep2: (data: Partial<Step2Data>) => {
        set(state => ({
          draft: {
            ...state.draft,
            step2: {
              ...state.draft.step2,
              ...data,
            },
          },
        }));
      },
      
      updateStep3: (data: Partial<Step3Data>) => {
        set(state => ({
          draft: {
            ...state.draft,
            step3: {
              ...state.draft.step3,
              ...data,
            },
          },
        }));
      },
      
      updateStep4: (data: Partial<Step4Data>) => {
        set(state => ({
          draft: {
            ...state.draft,
            step4: {
              ...state.draft.step4,
              ...data,
            },
          },
        }));
      },
      
      saveDraft: () => {
        set(state => ({
          draft: {
            ...state.draft,
            lastSaved: new Date().toISOString(),
          },
        }));
      },
      
      resetDraft: () => {
        set({ draft: createEmptyDraft() });
      },
      
      isDirty: () => {
        const { draft } = get();
        const empty = createEmptyDraft();
        
        // Simple dirty check - compare with empty draft
        return (
          draft.step1.title !== empty.step1.title ||
          draft.step1.alternateTitles.length > 0 ||
          draft.step1.publicDomain !== empty.step1.publicDomain ||
          draft.step1.released !== empty.step1.released ||
          draft.step2.contributors.length > 0 ||
          draft.step3.recordingSource !== empty.step3.recordingSource ||
          draft.step4.confirmed !== empty.step4.confirmed
        );
      },
    }),
    {
      name: 'wizard-store',
      storage: createJSONStorage(() => AsyncStorage),
      onRehydrateStorage: () => (state) => {
        // Reset draft if version differs to invalidate old drafts after schema changes
        if (state && state.draft.draftVersion !== WIZARD_DRAFT_VERSION) {
          state.resetDraft();
        }
      },
    }
  )
);