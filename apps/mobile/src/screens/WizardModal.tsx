import React, { useState } from 'react';
import { View, Text, Alert, Modal, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';

import { WizardShell } from '../components/register/WizardShell';
import { Step1Basics } from '../components/register/Step1Basics';
import { Step2Contributors } from '../components/register/Step2Contributors';
import { Step3Recording } from '../components/register/Step3Recording';
import { Step4Review } from '../components/register/Step4Review';
import { showConfirmExitDialog } from '../components/ui/ConfirmExitDialog';

import { useWizardStore } from '../stores/useWizardStore';
import { useSongsStore } from '../stores/useSongsStore';
import { useAuth } from '../hooks/useAuth';

import { step1Schema, step2Schema, step3Schema, step4Schema } from '../schemas/wizardSchemas';
import { RootStackParamList } from '../navigation/AppNavigator';
import { Song } from '../types/Song';

type WizardModalNavigationProp = NativeStackNavigationProp<RootStackParamList, 'WizardModal'>;

export const WizardModal: React.FC = () => {
  const navigation = useNavigation<WizardModalNavigationProp>();
  const { user } = useAuth();
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [newSongId, setNewSongId] = useState<string | null>(null);

  const {
    draft,
    setCurrentStep,
    updateStep1,
    updateStep2,
    updateStep3,
    updateStep4,
    saveDraft,
    resetDraft,
    isDirty,
  } = useWizardStore();

  const { createSong, updateSong } = useSongsStore();

  const validateCurrentStep = (): boolean => {
    try {
      switch (draft.currentStep) {
        case 1:
          step1Schema.parse(draft.step1);
          return true;
        case 2:
          // Compute total percentage for diagnostics
          const totalPct = draft.step2.contributors.reduce((sum, c) => sum + (Number(c.pct) || 0), 0);
          
          // Run the Step 2 Zod safeParse
          const result = step2Schema.safeParse(draft.step2.contributors);
          
          if (!result.success) {
            // Build issues array from Zod error
            const issues = result.error.issues.map((issue, index) => ({
              index,
              message: issue.message,
              path: issue.path.join('.'),
              code: issue.code
            }));
            
            // Console log diagnostics
            console.log({
              step: 2,
              totalPct,
              issues
            });
            
            return false;
          }
          return true;
        case 3:
          step3Schema.parse(draft.step3);
          return true;
        case 4:
          step4Schema.parse(draft.step4);
          return true;
        default:
          return false;
      }
    } catch {
      return false;
    }
  };

  const handleExit = () => {
    if (isDirty() && !validateCurrentStep()) {
      showConfirmExitDialog(
        () => navigation.goBack(),
        () => {} // Cancel - do nothing
      );
    } else {
      navigation.goBack();
    }
  };

  const handleSave = () => {
    saveDraft();
    Alert.alert('Progress Saved', 'Your registration progress has been saved.');
  };

  const handleBack = () => {
    if (draft.currentStep > 1) {
      setCurrentStep((draft.currentStep - 1) as 1 | 2 | 3 | 4);
    }
  };

  const handleNext = () => {
    if (!validateCurrentStep()) {
      Alert.alert('Invalid Input', 'Please complete all required fields before continuing.');
      return;
    }

    if (draft.currentStep < 4) {
      setCurrentStep((draft.currentStep + 1) as 1 | 2 | 3 | 4);
    } else {
      handleSubmit();
    }
  };

  const handleSubmit = () => {
    if (!validateCurrentStep()) {
      Alert.alert('Invalid Input', 'Please complete all required fields before submitting.');
      return;
    }

    try {
      // Create basic song
      const song = createSong(draft.step1.title, []);
      
      // Update song with full wizard data
      const songData: Partial<Song> = {
        title: draft.step1.title,
        splitSheet: {
          rows: draft.step2.contributors.map((contrib, index) => ({
            id: `split-row-${Date.now()}-${index}`,
            name: contrib.person.name,
            role: contrib.role as any, // Convert from wizard role to song role
            pctBips: Math.floor(contrib.pct * 100), // Convert percentage to basis points
            // Carry forward contact and PRO info for guests
            ...(contrib.person.kind === 'guest' && {
              email: contrib.person.email,
              pro: contrib.person.pro,
              publisher: contrib.person.publisher,
              proStatus: contrib.person.proStatus,
            }),
            // For users, include available contact info
            ...(contrib.person.kind === 'user' && {
              email: contrib.person.email,
              pro: contrib.person.pro,
              publisher: contrib.person.publisher,
            }),
          })),
          initiatorRowId: `split-row-${Date.now()}-0`, // First contributor is initiator
          isNormalized: true,
          lastNormalizedAt: new Date().toISOString(),
        },
        metadata: {
          // Add alternate titles and other metadata
          notes: draft.step1.alternateTitles.length > 0 
            ? `Alternate titles: ${draft.step1.alternateTitles.join(', ')}` 
            : undefined,
        },
        registration: {
          // Add recording information if provided
          ...(draft.step3.recordingSource === 'manual' && {
            isrcCode: draft.step3.isrc,
          }),
        },
      };

      // Update the song with complete data
      updateSong(song.id, songData);
      
      setNewSongId(song.id);
      setShowSuccessModal(true);
      console.log('New song registered:', song.id);

    } catch (error) {
      console.error('Failed to create song:', error);
      Alert.alert('Registration Failed', 'There was an error registering your song. Please try again.');
    }
  };

  const handleViewInCatalog = () => {
    setShowSuccessModal(false);
    // Navigate to Catalog tab and highlight the new song
    navigation.navigate('Main');
    // TODO: Navigate to catalog and highlight song
    console.log('Navigate to catalog for song:', newSongId);
  };

  const handleRegisterAnother = () => {
    setShowSuccessModal(false);
    resetDraft();
    setCurrentStep(1);
    setNewSongId(null);
  };

  const renderStepContent = () => {
    switch (draft.currentStep) {
      case 1:
        return (
          <Step1Basics 
            data={draft.step1} 
            onChange={updateStep1} 
          />
        );
      case 2:
        return (
          <Step2Contributors 
            data={draft.step2} 
            onChange={updateStep2} 
          />
        );
      case 3:
        return (
          <Step3Recording 
            data={draft.step3} 
            step1Data={draft.step1}
            onChange={updateStep3} 
          />
        );
      case 4:
        return (
          <Step4Review 
            draft={draft}
            onSubmit={handleSubmit}
            onConfirmChange={(confirmed) => updateStep4({ confirmed })}
          />
        );
      default:
        return null;
    }
  };

  const renderSummaryStrip = () => {
    const items = [];
    
    if (draft.step1.title) {
      items.push(`"${draft.step1.title}"`);
    }
    
    if (draft.step2.contributors.length > 0) {
      const total = draft.step2.contributors.reduce((sum, c) => sum + c.pct, 0);
      items.push(`${draft.step2.contributors.length} contributor${draft.step2.contributors.length > 1 ? 's' : ''} (${total.toFixed(1)}%)`);
    }
    
    if (draft.step3.recordingSource) {
      items.push(draft.step3.recordingSource === 'manual' ? 'Recording info provided' : 'Recording info skipped');
    }

    if (items.length === 0) return null;

    return (
      <Text style={{ fontSize: 14, color: '#6B7280' }}>
        {items.join(' • ')}
      </Text>
    );
  };

  return (
    <>
      <WizardShell
        currentStep={draft.currentStep}
        onExit={handleExit}
        onSave={handleSave}
        onBack={handleBack}
        onNext={handleNext}
        canGoBack={draft.currentStep > 1}
        canGoNext={draft.currentStep <= 4}
        isNextDisabled={!validateCurrentStep()}
        summaryStrip={renderSummaryStrip()}
      >
        {renderStepContent()}
      </WizardShell>

      {/* Success Modal */}
      <Modal
        visible={showSuccessModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowSuccessModal(false)}
      >
        <View style={{ flex: 1, backgroundColor: 'white' }}>
          <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 32 }}>
            <View style={{ 
              width: 80, 
              height: 80, 
              backgroundColor: '#DCFCE7', 
              borderRadius: 40, 
              alignItems: 'center', 
              justifyContent: 'center', 
              marginBottom: 24 
            }}>
              <Ionicons name="checkmark-circle" size={40} color="#10B981" />
            </View>
            
            <Text style={{ fontSize: 24, fontWeight: 'bold', color: '#1F2937', textAlign: 'center', marginBottom: 16 }}>
              Registration Complete!
            </Text>
            
            <Text style={{ color: '#6B7280', textAlign: 'center', marginBottom: 32, lineHeight: 24 }}>
              Your song "{draft.step1.title}" has been successfully registered. 
              You can now manage splits and invite collaborators.
            </Text>

            <View style={{ width: '100%', maxWidth: 320, gap: 12 }}>
              <TouchableOpacity
                style={{
                  backgroundColor: '#3B82F6',
                  borderRadius: 8,
                  paddingVertical: 16,
                  alignItems: 'center',
                }}
                onPress={handleViewInCatalog}
              >
                <Text style={{ color: 'white', fontWeight: '600', fontSize: 16 }}>
                  View in Catalog
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={{
                  borderWidth: 1,
                  borderColor: '#3B82F6',
                  borderRadius: 8,
                  paddingVertical: 16,
                  alignItems: 'center',
                }}
                onPress={handleRegisterAnother}
              >
                <Text style={{ color: '#3B82F6', fontWeight: '600', fontSize: 16 }}>
                  Register Another Song
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
};