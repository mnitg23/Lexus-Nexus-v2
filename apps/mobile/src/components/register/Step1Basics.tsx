import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView } from 'react-native';
import { Step1Data } from '../../types/Wizard';

interface ToggleGroupProps {
  value: boolean | null;
  onValueChange: (value: boolean | null) => void;
  options: { label: string; value: boolean | null }[];
}

const ToggleGroup: React.FC<ToggleGroupProps> = ({ value, onValueChange, options }) => {
  return (
    <View style={{ flexDirection: 'row', gap: 8 }}>
      {options.map((option) => {
        const isSelected = value === option.value;
        return (
          <TouchableOpacity
            key={String(option.value)}
            onPress={() => onValueChange(option.value)}
            style={{
              flex: 1,
              paddingVertical: 12,
              paddingHorizontal: 16,
              borderRadius: 8,
              borderWidth: 2,
              borderColor: isSelected ? '#3B82F6' : '#E5E7EB',
              backgroundColor: isSelected ? '#EFF6FF' : 'white',
              alignItems: 'center',
            }}
          >
            <Text style={{
              fontWeight: '500',
              color: isSelected ? '#1D4ED8' : '#374151',
            }}>
              {option.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

interface Step1BasicsProps {
  data: Step1Data;
  onChange: (data: Partial<Step1Data>) => void;
}

export const Step1Basics: React.FC<Step1BasicsProps> = ({ data, onChange }) => {
  const [alternateTitlesText, setAlternateTitlesText] = useState(
    data.alternateTitles.join(', ')
  );

  const handleAlternateTitlesChange = (text: string) => {
    setAlternateTitlesText(text);
    const titles = text
      .split(',')
      .map(t => t.trim())
      .filter(t => t.length > 0);
    onChange({ alternateTitles: titles });
  };

  return (
    <ScrollView style={{ flex: 1, paddingHorizontal: 16, paddingVertical: 24 }}>
      <Text style={{ fontSize: 24, fontWeight: 'bold', color: '#1F2937', marginBottom: 24 }}>
        Let's start with the basics
      </Text>

      {/* Title */}
      <View style={{ marginBottom: 24 }}>
        <Text style={{ fontSize: 16, fontWeight: '600', color: '#374151', marginBottom: 8 }}>
          Song Title *
        </Text>
        <TextInput
          value={data.title}
          onChangeText={(text) => onChange({ title: text })}
          placeholder="Enter the song title"
          style={{
            borderWidth: 1,
            borderColor: '#D1D5DB',
            borderRadius: 8,
            paddingHorizontal: 16,
            paddingVertical: 12,
            fontSize: 16,
            backgroundColor: 'white',
          }}
          accessibilityLabel="Song title"
        />
        {!data.title && (
          <Text style={{ color: '#EF4444', fontSize: 14, marginTop: 4 }}>Title is required</Text>
        )}
      </View>

      {/* Alternate Titles */}
      <View style={{ marginBottom: 24 }}>
        <Text style={{ fontSize: 16, fontWeight: '600', color: '#374151', marginBottom: 8 }}>
          Alternate Titles
        </Text>
        <Text style={{ fontSize: 14, color: '#6B7280', marginBottom: 12 }}>
          Enter any alternative titles, separated by commas
        </Text>
        <TextInput
          value={alternateTitlesText}
          onChangeText={handleAlternateTitlesChange}
          placeholder="Alternative Title 1, Alternative Title 2"
          style={{
            borderWidth: 1,
            borderColor: '#D1D5DB',
            borderRadius: 8,
            paddingHorizontal: 16,
            paddingVertical: 12,
            fontSize: 16,
            backgroundColor: 'white',
            minHeight: 80,
            textAlignVertical: 'top',
          }}
          multiline
          accessibilityLabel="Alternate titles"
        />
      </View>

      {/* Public Domain */}
      <View style={{ marginBottom: 24 }}>
        <Text style={{ fontSize: 16, fontWeight: '600', color: '#374151', marginBottom: 8 }}>
          Is this song in the public domain?
        </Text>
        <Text style={{ fontSize: 14, color: '#6B7280', marginBottom: 12 }}>
          Public domain works have no copyright restrictions
        </Text>
        <ToggleGroup
          value={data.publicDomain}
          onValueChange={(value) => onChange({ publicDomain: value })}
          options={[
            { label: 'Yes', value: true },
            { label: 'No', value: false },
          ]}
        />
      </View>

      {/* Released */}
      <View style={{ marginBottom: 24 }}>
        <Text style={{ fontSize: 16, fontWeight: '600', color: '#374151', marginBottom: 8 }}>
          Has this song been released?
        </Text>
        <Text style={{ fontSize: 14, color: '#6B7280', marginBottom: 12 }}>
          This helps us understand if there's already a recording available
        </Text>
        <ToggleGroup
          value={data.released}
          onValueChange={(value) => onChange({ released: value })}
          options={[
            { label: 'Yes', value: true },
            { label: 'No', value: false },
          ]}
        />
      </View>
    </ScrollView>
  );
};