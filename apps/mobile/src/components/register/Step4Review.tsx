import React from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { WizardDraft } from '../../types/Wizard';

interface Step4ReviewProps {
  draft: WizardDraft;
  onSubmit: () => void;
  onConfirmChange: (confirmed: boolean) => void;
}

export const Step4Review: React.FC<Step4ReviewProps> = ({
  draft,
  onSubmit,
  onConfirmChange,
}) => {
  const { step1, step2, step3, step4 } = draft;

  const formatRole = (role: string) => {
    return role === 'Author & Composer' ? 'Author & Composer' : role;
  };

  const getRecordingSourceLabel = (source: string | null) => {
    switch (source) {
      case 'manual': return 'Manual Entry';
      case 'none': return 'Skip for now';
      default: return 'Not specified';
    }
  };

  return (
    <ScrollView style={{ flex: 1, paddingHorizontal: 16, paddingVertical: 24 }}>
      <Text style={{ fontSize: 24, fontWeight: 'bold', color: '#1F2937', marginBottom: 8 }}>
        Review & Submit
      </Text>
      <Text style={{ color: '#6B7280', marginBottom: 24 }}>
        Please review your song information before submitting your registration.
      </Text>

      {/* Song Details */}
      <View style={{ 
        backgroundColor: 'white', 
        borderWidth: 1, 
        borderColor: '#E5E7EB', 
        borderRadius: 8, 
        padding: 16, 
        marginBottom: 16 
      }}>
        <Text style={{ fontSize: 18, fontWeight: '600', color: '#1F2937', marginBottom: 12 }}>
          Song Details
        </Text>
        
        <View style={{ gap: 12 }}>
          <View>
            <Text style={{ fontSize: 14, fontWeight: '500', color: '#6B7280' }}>Title</Text>
            <Text style={{ color: '#1F2937' }}>{step1.title}</Text>
          </View>

          {step1.alternateTitles.length > 0 && (
            <View>
              <Text style={{ fontSize: 14, fontWeight: '500', color: '#6B7280' }}>Alternate Titles</Text>
              <Text style={{ color: '#1F2937' }}>{step1.alternateTitles.join(', ')}</Text>
            </View>
          )}

          <View>
            <Text style={{ fontSize: 14, fontWeight: '500', color: '#6B7280' }}>Public Domain</Text>
            <Text style={{ color: '#1F2937' }}>
              {step1.publicDomain === null 
                ? 'Not specified' 
                : step1.publicDomain ? 'Yes' : 'No'
              }
            </Text>
          </View>

          <View>
            <Text style={{ fontSize: 14, fontWeight: '500', color: '#6B7280' }}>Released</Text>
            <Text style={{ color: '#1F2937' }}>
              {step1.released === null 
                ? 'Not specified' 
                : step1.released ? 'Yes' : 'No'
              }
            </Text>
          </View>
        </View>
      </View>

      {/* Contributors */}
      <View style={{ 
        backgroundColor: 'white', 
        borderWidth: 1, 
        borderColor: '#E5E7EB', 
        borderRadius: 8, 
        padding: 16, 
        marginBottom: 16 
      }}>
        <Text style={{ fontSize: 18, fontWeight: '600', color: '#1F2937', marginBottom: 12 }}>
          Contributors
        </Text>
        
        <View style={{ gap: 12 }}>
          {step2.contributors.map((contributor, index) => (
            <View key={index} style={{ 
              borderLeftWidth: 4, 
              borderLeftColor: '#3B82F6', 
              paddingLeft: 12 
            }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontWeight: '500', color: '#1F2937' }}>
                    {contributor.person.name}
                    {index === 0 && (
                      <Text style={{ color: '#3B82F6', fontSize: 14 }}> (You)</Text>
                    )}
                  </Text>
                  {contributor.person.kind === 'user' && contributor.person.handle && (
                    <Text style={{ color: '#3B82F6', fontSize: 14 }}>{contributor.person.handle}</Text>
                  )}
                  {contributor.person.email && (
                    <Text style={{ color: '#6B7280', fontSize: 14 }}>{contributor.person.email}</Text>
                  )}
                  <Text style={{ fontSize: 14, color: '#6B7280' }}>
                    {formatRole(contributor.role)}
                  </Text>
                  {contributor.person.kind === 'guest' && contributor.person.proStatus && (
                    <Text style={{ fontSize: 14, color: '#6B7280' }}>
                      PRO Status: {contributor.person.proStatus === 'yes' ? 'Yes' : contributor.person.proStatus === 'no' ? 'No' : "Don't know"}
                      {contributor.person.proStatus === 'yes' && contributor.person.pro && (
                        <Text> ({contributor.person.pro})</Text>
                      )}
                    </Text>
                  )}
                </View>
                <Text style={{ fontWeight: '600', color: '#1F2937' }}>
                  {contributor.pct.toFixed(1)}%
                </Text>
              </View>
            </View>
          ))}
          
          <View style={{ 
            borderTopWidth: 1, 
            borderTopColor: '#E5E7EB', 
            paddingTop: 8, 
            marginTop: 12 
          }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={{ fontWeight: '600', color: '#374151' }}>Total</Text>
              <Text style={{ fontWeight: '600', color: '#1F2937' }}>
                {step2.contributors.reduce((sum, c) => sum + c.pct, 0).toFixed(1)}%
              </Text>
            </View>
          </View>
        </View>
      </View>

      {/* Recording Information */}
      <View style={{ 
        backgroundColor: 'white', 
        borderWidth: 1, 
        borderColor: '#E5E7EB', 
        borderRadius: 8, 
        padding: 16, 
        marginBottom: 24 
      }}>
        <Text style={{ fontSize: 18, fontWeight: '600', color: '#1F2937', marginBottom: 12 }}>
          Recording Information
        </Text>
        
        <View style={{ gap: 12 }}>
          <View>
            <Text style={{ fontSize: 14, fontWeight: '500', color: '#6B7280' }}>Source</Text>
            <Text style={{ color: '#1F2937' }}>{getRecordingSourceLabel(step3.recordingSource)}</Text>
          </View>

          {step3.recordingSource === 'manual' && (
            <>
              {step3.isrc && (
                <View>
                  <Text style={{ fontSize: 14, fontWeight: '500', color: '#6B7280' }}>ISRC</Text>
                  <Text style={{ color: '#1F2937' }}>{step3.isrc}</Text>
                </View>
              )}
              
              {step3.recordingTitle && (
                <View>
                  <Text style={{ fontSize: 14, fontWeight: '500', color: '#6B7280' }}>Recording Title</Text>
                  <Text style={{ color: '#1F2937' }}>{step3.recordingTitle}</Text>
                </View>
              )}
              
              {step3.recordingArtist && (
                <View>
                  <Text style={{ fontSize: 14, fontWeight: '500', color: '#6B7280' }}>Recording Artist</Text>
                  <Text style={{ color: '#1F2937' }}>{step3.recordingArtist}</Text>
                </View>
              )}
              
              {step3.releaseDate && (
                <View>
                  <Text style={{ fontSize: 14, fontWeight: '500', color: '#6B7280' }}>Release Date</Text>
                  <Text style={{ color: '#1F2937' }}>{step3.releaseDate}</Text>
                </View>
              )}
            </>
          )}
        </View>
      </View>

      {/* Confirmation */}
      <View style={{ 
        backgroundColor: '#F9FAFB', 
        borderWidth: 1, 
        borderColor: '#E5E7EB', 
        borderRadius: 8, 
        padding: 16, 
        marginBottom: 24 
      }}>
        <TouchableOpacity
          onPress={() => onConfirmChange(!step4.confirmed)}
          style={{ flexDirection: 'row', alignItems: 'flex-start' }}
        >
          <View style={{
            width: 24,
            height: 24,
            borderWidth: 2,
            borderRadius: 4,
            marginRight: 12,
            marginTop: 4,
            alignItems: 'center',
            justifyContent: 'center',
            borderColor: step4.confirmed ? '#3B82F6' : '#D1D5DB',
            backgroundColor: step4.confirmed ? '#3B82F6' : 'white',
          }}>
            {step4.confirmed && (
              <Ionicons name="checkmark" size={16} color="white" />
            )}
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ color: '#1F2937', fontWeight: '500', marginBottom: 4 }}>
              I confirm that the information above is accurate
            </Text>
            <Text style={{ fontSize: 14, color: '#6B7280' }}>
              By checking this box, I certify that I have the right to register this song and 
              that all information provided is true and accurate to the best of my knowledge.
            </Text>
          </View>
        </TouchableOpacity>

        {!step4.confirmed && (
          <Text style={{ color: '#EF4444', fontSize: 14, marginTop: 8 }}>
            You must confirm the information to submit your registration.
          </Text>
        )}
      </View>

      {/* Submit Button */}
      <TouchableOpacity
        onPress={onSubmit}
        disabled={!step4.confirmed}
        style={{
          borderRadius: 8,
          paddingVertical: 16,
          alignItems: 'center',
          marginBottom: 16,
          backgroundColor: step4.confirmed ? '#3B82F6' : '#E5E7EB',
        }}
      >
        <Text style={{
          fontWeight: '600',
          fontSize: 18,
          color: step4.confirmed ? 'white' : '#9CA3AF',
        }}>
          Submit Registration
        </Text>
      </TouchableOpacity>

      <Text style={{ fontSize: 12, color: '#9CA3AF', textAlign: 'center' }}>
        After submitting, you'll be able to view your song in the catalog and 
        manage split verification with your co-writers.
      </Text>
    </ScrollView>
  );
};