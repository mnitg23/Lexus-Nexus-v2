import React from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView } from 'react-native';
import { Step3Data, Step1Data } from '../../types/Wizard';

interface RadioGroupProps {
  value: string | null;
  onValueChange: (value: string | null) => void;
  options: { label: string; value: string; description?: string }[];
}

const RadioGroup: React.FC<RadioGroupProps> = ({ value, onValueChange, options }) => {
  return (
    <View style={{ gap: 8 }}>
      {options.map((option) => {
        const isSelected = value === option.value;
        return (
          <TouchableOpacity
            key={option.value}
            onPress={() => onValueChange(option.value)}
            style={{
              borderWidth: 2,
              borderRadius: 8,
              padding: 16,
              borderColor: isSelected ? '#3B82F6' : '#E5E7EB',
              backgroundColor: isSelected ? '#EFF6FF' : 'white',
            }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <View style={{
                width: 20,
                height: 20,
                borderRadius: 10,
                borderWidth: 2,
                marginRight: 12,
                borderColor: isSelected ? '#3B82F6' : '#D1D5DB',
                backgroundColor: isSelected ? '#3B82F6' : 'transparent',
                alignItems: 'center',
                justifyContent: 'center',
              }}>
                {isSelected && (
                  <View style={{ 
                    width: 8, 
                    height: 8, 
                    borderRadius: 4, 
                    backgroundColor: 'white' 
                  }} />
                )}
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{
                  fontWeight: '500',
                  color: isSelected ? '#1D4ED8' : '#374151',
                }}>
                  {option.label}
                </Text>
                {option.description && (
                  <Text style={{ fontSize: 14, color: '#6B7280', marginTop: 4 }}>
                    {option.description}
                  </Text>
                )}
              </View>
            </View>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

interface Step3RecordingProps {
  data: Step3Data;
  step1Data: Step1Data;
  onChange: (data: Partial<Step3Data>) => void;
}

export const Step3Recording: React.FC<Step3RecordingProps> = ({ 
  data, 
  step1Data, 
  onChange 
}) => {
  const isReleased = step1Data.released === true;

  const validateISRC = (isrc: string): boolean => {
    // Basic ISRC format: CC-XXX-YY-NNNNN
    const isrcPattern = /^[A-Z]{2}-[A-Z0-9]{3}-\d{2}-\d{5}$/;
    return isrcPattern.test(isrc.toUpperCase());
  };

  if (!isReleased) {
    return (
      <ScrollView style={{ flex: 1, paddingHorizontal: 16, paddingVertical: 24 }}>
        <Text style={{ fontSize: 24, fontWeight: 'bold', color: '#1F2937', marginBottom: 16 }}>
          Recording Information
        </Text>
        
        <View style={{ 
          backgroundColor: '#EFF6FF', 
          borderWidth: 1, 
          borderColor: '#BFDBFE', 
          borderRadius: 8, 
          padding: 16, 
          marginBottom: 24 
        }}>
          <Text style={{ color: '#1E40AF', fontWeight: '500', marginBottom: 8 }}>
            No Recording Needed
          </Text>
          <Text style={{ color: '#1D4ED8' }}>
            Since this song hasn't been released yet, we don't need recording information right now. 
            You can link a recording later when it becomes available.
          </Text>
        </View>

        <View style={{ backgroundColor: '#F9FAFB', borderRadius: 8, padding: 16 }}>
          <Text style={{ color: '#374151', fontWeight: '500', marginBottom: 8 }}>What's Next?</Text>
          <Text style={{ color: '#6B7280' }}>
            • Complete your song registration{'\n'}
            • When you're ready to release, come back to add recording details{'\n'}
            • We'll help you connect your recording to your registered song
          </Text>
        </View>
      </ScrollView>
    );
  }

  return (
    <ScrollView style={{ flex: 1, paddingHorizontal: 16, paddingVertical: 24 }}>
      <Text style={{ fontSize: 24, fontWeight: 'bold', color: '#1F2937', marginBottom: 16 }}>
        Recording Information
      </Text>
      
      <Text style={{ color: '#6B7280', marginBottom: 24 }}>
        Since this song has been released, let's connect it to the recording.
      </Text>

      {/* Recording Source */}
      <View style={{ marginBottom: 24 }}>
        <Text style={{ fontSize: 16, fontWeight: '600', color: '#374151', marginBottom: 12 }}>
          How would you like to provide recording information?
        </Text>
        <RadioGroup
          value={data.recordingSource}
          onValueChange={(value) => onChange({ recordingSource: value as 'manual' | 'none' })}
          options={[
            {
              label: 'Enter manually',
              value: 'manual',
              description: 'Provide ISRC, title, and artist information'
            },
            {
              label: 'Skip for now',
              value: 'none',
              description: 'I\'ll add recording information later'
            }
          ]}
        />
      </View>

      {/* Manual Entry Fields */}
      {data.recordingSource === 'manual' && (
        <View style={{ gap: 24 }}>
          {/* ISRC */}
          <View>
            <Text style={{ fontSize: 16, fontWeight: '600', color: '#374151', marginBottom: 8 }}>
              ISRC Code *
            </Text>
            <Text style={{ fontSize: 14, color: '#6B7280', marginBottom: 12 }}>
              International Standard Recording Code (format: CC-XXX-YY-NNNNN)
            </Text>
            <TextInput
              value={data.isrc || ''}
              onChangeText={(text) => onChange({ isrc: text.toUpperCase() })}
              placeholder="US-ABC-12-34567"
              style={{
                borderWidth: 1,
                borderColor: '#D1D5DB',
                borderRadius: 8,
                paddingHorizontal: 16,
                paddingVertical: 12,
                fontSize: 16,
                backgroundColor: 'white',
              }}
              autoCapitalize="characters"
            />
            {data.isrc && !validateISRC(data.isrc) && (
              <Text style={{ color: '#EF4444', fontSize: 14, marginTop: 4 }}>
                Please enter a valid ISRC format (CC-XXX-YY-NNNNN)
              </Text>
            )}
          </View>

          {/* Recording Title */}
          <View>
            <Text style={{ fontSize: 16, fontWeight: '600', color: '#374151', marginBottom: 8 }}>
              Recording Title *
            </Text>
            <Text style={{ fontSize: 14, color: '#6B7280', marginBottom: 12 }}>
              This may be different from the song title
            </Text>
            <TextInput
              value={data.recordingTitle || ''}
              onChangeText={(text) => onChange({ recordingTitle: text })}
              placeholder="Enter recording title"
              style={{
                borderWidth: 1,
                borderColor: '#D1D5DB',
                borderRadius: 8,
                paddingHorizontal: 16,
                paddingVertical: 12,
                fontSize: 16,
                backgroundColor: 'white',
              }}
            />
          </View>

          {/* Recording Artist */}
          <View>
            <Text style={{ fontSize: 16, fontWeight: '600', color: '#374151', marginBottom: 8 }}>
              Recording Artist *
            </Text>
            <Text style={{ fontSize: 14, color: '#6B7280', marginBottom: 12 }}>
              The performer or artist who recorded this version
            </Text>
            <TextInput
              value={data.recordingArtist || ''}
              onChangeText={(text) => onChange({ recordingArtist: text })}
              placeholder="Enter artist name"
              style={{
                borderWidth: 1,
                borderColor: '#D1D5DB',
                borderRadius: 8,
                paddingHorizontal: 16,
                paddingVertical: 12,
                fontSize: 16,
                backgroundColor: 'white',
              }}
            />
          </View>

          {/* Release Date */}
          <View>
            <Text style={{ fontSize: 16, fontWeight: '600', color: '#374151', marginBottom: 8 }}>
              Release Date
            </Text>
            <Text style={{ fontSize: 14, color: '#6B7280', marginBottom: 12 }}>
              When was this recording first released? (YYYY-MM-DD)
            </Text>
            <TextInput
              value={data.releaseDate || ''}
              onChangeText={(text) => onChange({ releaseDate: text })}
              placeholder="2024-01-15"
              style={{
                borderWidth: 1,
                borderColor: '#D1D5DB',
                borderRadius: 8,
                paddingHorizontal: 16,
                paddingVertical: 12,
                fontSize: 16,
                backgroundColor: 'white',
              }}
            />
            {data.releaseDate && !/^\d{4}-\d{2}-\d{2}$/.test(data.releaseDate) && (
              <Text style={{ color: '#EF4444', fontSize: 14, marginTop: 4 }}>
                Please use YYYY-MM-DD format
              </Text>
            )}
          </View>

          {/* Validation Messages */}
          {(!data.isrc || !data.recordingTitle || !data.recordingArtist) && (
            <View style={{ 
              backgroundColor: '#FEF3C7', 
              borderWidth: 1, 
              borderColor: '#F59E0B', 
              borderRadius: 8, 
              padding: 16 
            }}>
              <Text style={{ color: '#92400E', fontWeight: '500', marginBottom: 4 }}>
                Required Fields Missing
              </Text>
              <Text style={{ color: '#D97706', fontSize: 14 }}>
                Please fill in ISRC code, recording title, and recording artist to continue.
              </Text>
            </View>
          )}
        </View>
      )}

      {/* Skip Option Info */}
      {data.recordingSource === 'none' && (
        <View style={{ 
          backgroundColor: '#F9FAFB', 
          borderWidth: 1, 
          borderColor: '#E5E7EB', 
          borderRadius: 8, 
          padding: 16 
        }}>
          <Text style={{ color: '#374151', fontWeight: '500', marginBottom: 8 }}>
            Recording Information Skipped
          </Text>
          <Text style={{ color: '#6B7280' }}>
            You can add recording information later from your song's detail page. 
            This won't affect your song registration.
          </Text>
        </View>
      )}
    </ScrollView>
  );
};