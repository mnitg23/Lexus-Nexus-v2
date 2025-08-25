import React from 'react';
import { View } from 'react-native';

interface ProgressDotsProps {
  current: 1 | 2 | 3 | 4;
  total?: number;
}

export const ProgressDots: React.FC<ProgressDotsProps> = ({ 
  current, 
  total = 4 
}) => {
  return (
    <View style={{ 
      flexDirection: 'row', 
      justifyContent: 'center', 
      alignItems: 'center', 
      paddingVertical: 16,
      gap: 12 
    }}>
      {Array.from({ length: total }, (_, index) => {
        const step = index + 1;
        const isActive = step === current;
        const isCompleted = step < current;
        
        return (
          <View
            key={step}
            style={{
              width: 12,
              height: 12,
              borderRadius: 6,
              backgroundColor: isActive 
                ? '#3B82F6' 
                : isCompleted 
                  ? '#93C5FD' 
                  : '#D1D5DB'
            }}
            accessibilityLabel={`Step ${step}${isActive ? ' (current)' : isCompleted ? ' (completed)' : ''}`}
            accessibilityRole="progressbar"
          />
        );
      })}
    </View>
  );
};