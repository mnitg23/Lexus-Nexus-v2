import React from 'react';
import { View, Text, TouchableOpacity, SafeAreaView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ProgressDots } from './ProgressDots';

interface WizardShellProps {
  currentStep: 1 | 2 | 3 | 4;
  children: React.ReactNode;
  onExit: () => void;
  onSave: () => void;
  onBack: () => void;
  onNext: () => void;
  canGoBack: boolean;
  canGoNext: boolean;
  isNextDisabled: boolean;
  summaryStrip?: React.ReactNode;
}

export const WizardShell: React.FC<WizardShellProps> = ({
  currentStep,
  children,
  onExit,
  onSave,
  onBack,
  onNext,
  canGoBack,
  canGoNext,
  isNextDisabled,
  summaryStrip,
}) => {
  const getStepTitle = () => {
    switch (currentStep) {
      case 1: return 'Song Details';
      case 2: return 'Contributors';
      case 3: return 'Recording Info';
      case 4: return 'Review & Submit';
      default: return 'Register Song';
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: 'white' }}>
      {/* Top Bar */}
      <View style={{ 
        flexDirection: 'row', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        paddingHorizontal: 16, 
        paddingVertical: 12, 
        borderBottomWidth: 1, 
        borderBottomColor: '#E5E7EB' 
      }}>
        <TouchableOpacity 
          onPress={onExit}
          style={{ flexDirection: 'row', alignItems: 'center' }}
          accessibilityLabel="Exit registration"
        >
          <Ionicons name="close" size={24} color="#6B7280" />
          <Text style={{ marginLeft: 8, color: '#6B7280', fontWeight: '500' }}>Exit</Text>
        </TouchableOpacity>
        
        <Text style={{ fontSize: 18, fontWeight: '600', color: '#1F2937' }}>
          {getStepTitle()}
        </Text>
        
        <TouchableOpacity 
          onPress={onSave}
          style={{ flexDirection: 'row', alignItems: 'center' }}
          accessibilityLabel="Save progress"
        >
          <Text style={{ marginRight: 8, color: '#3B82F6', fontWeight: '500' }}>Save</Text>
          <Ionicons name="save-outline" size={20} color="#3B82F6" />
        </TouchableOpacity>
      </View>

      {/* Progress Dots */}
      <ProgressDots current={currentStep} />

      {/* Summary Strip */}
      {summaryStrip && (
        <View style={{ 
          paddingHorizontal: 16, 
          paddingVertical: 8, 
          backgroundColor: '#F9FAFB', 
          borderBottomWidth: 1, 
          borderBottomColor: '#E5E7EB' 
        }}>
          {summaryStrip}
        </View>
      )}

      {/* Content */}
      <View style={{ flex: 1 }}>
        {children}
      </View>

      {/* Bottom Bar */}
      <View style={{ 
        flexDirection: 'row', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        paddingHorizontal: 16, 
        paddingVertical: 16, 
        borderTopWidth: 1, 
        borderTopColor: '#E5E7EB', 
        backgroundColor: 'white' 
      }}>
        <TouchableOpacity
          onPress={onBack}
          disabled={!canGoBack}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            paddingHorizontal: 16,
            paddingVertical: 8,
            borderRadius: 8,
            backgroundColor: canGoBack ? '#F3F4F6' : '#F9FAFB',
            opacity: canGoBack ? 1 : 0.5,
          }}
          accessibilityLabel="Go back"
        >
          <Ionicons 
            name="chevron-back" 
            size={20} 
            color={canGoBack ? "#374151" : "#9CA3AF"} 
          />
          <Text style={{
            marginLeft: 4,
            fontWeight: '500',
            color: canGoBack ? '#374151' : '#9CA3AF',
          }}>
            Back
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={onNext}
          disabled={!canGoNext || isNextDisabled}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            paddingHorizontal: 24,
            paddingVertical: 12,
            borderRadius: 8,
            backgroundColor: canGoNext && !isNextDisabled ? '#3B82F6' : '#E5E7EB',
          }}
          accessibilityLabel={currentStep === 4 ? "Submit registration" : "Continue to next step"}
        >
          <Text style={{
            fontWeight: '600',
            color: canGoNext && !isNextDisabled ? 'white' : '#9CA3AF',
          }}>
            {currentStep === 4 ? 'Submit' : 'Next'}
          </Text>
          {currentStep !== 4 && (
            <Ionicons 
              name="chevron-forward" 
              size={20} 
              color={canGoNext && !isNextDisabled ? "#FFFFFF" : "#9CA3AF"} 
              style={{ marginLeft: 4 }}
            />
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};