import React, { forwardRef } from 'react';
import { 
  TextInput, 
  View, 
  Text, 
  TextInputProps,
  ViewStyle,
  TextStyle 
} from 'react-native';

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  hint?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  containerStyle?: ViewStyle;
  inputStyle?: TextStyle;
}

export const Input = forwardRef<TextInput, InputProps>(({
  label,
  error,
  hint,
  leftIcon,
  rightIcon,
  containerStyle,
  inputStyle,
  style,
  ...props
}, ref) => {
  const getContainerStyle = (): ViewStyle => ({
    marginBottom: 16,
  });

  const getLabelStyle = (): TextStyle => ({
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
    marginBottom: 4,
  });

  const getInputContainerStyle = (): ViewStyle => ({
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: error ? '#EF4444' : '#D1D5DB',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: '#FFFFFF',
    minHeight: 44,
  });

  const getInputStyle = (): TextStyle => ({
    flex: 1,
    fontSize: 16,
    color: '#111827',
    paddingVertical: 0, // Remove default padding
  });

  const getErrorStyle = (): TextStyle => ({
    fontSize: 12,
    color: '#EF4444',
    marginTop: 4,
  });

  const getHintStyle = (): TextStyle => ({
    fontSize: 12,
    color: '#6B7280',
    marginTop: 4,
  });

  return (
    <View style={[getContainerStyle(), containerStyle]}>
      {label && <Text style={getLabelStyle()}>{label}</Text>}
      
      <View style={getInputContainerStyle()}>
        {leftIcon && (
          <View style={{ marginRight: 8 }}>
            {leftIcon}
          </View>
        )}
        
        <TextInput
          ref={ref}
          style={[getInputStyle(), inputStyle, style]}
          placeholderTextColor="#9CA3AF"
          {...props}
        />
        
        {rightIcon && (
          <View style={{ marginLeft: 8 }}>
            {rightIcon}
          </View>
        )}
      </View>
      
      {error && <Text style={getErrorStyle()}>{error}</Text>}
      {hint && !error && <Text style={getHintStyle()}>{hint}</Text>}
    </View>
  );
});