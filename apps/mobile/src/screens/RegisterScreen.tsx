import React, { useRef, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { RootStackParamList } from '../navigation/AppNavigator';

type RegisterScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'Main'>;

export const RegisterScreen: React.FC = () => {
  const navigation = useNavigation<RegisterScreenNavigationProp>();
  const hasAutoOpenedRef = useRef(false);

  const openWizard = () => {
    navigation.navigate('WizardModal');
  };

  useFocusEffect(
    React.useCallback(() => {
      // Auto-open wizard on first focus (only once per mount)
      if (!hasAutoOpenedRef.current) {
        hasAutoOpenedRef.current = true;
        // Small delay to ensure navigation is ready
        setTimeout(openWizard, 100);
      }
    }, [])
  );

  // Reset the ref when component unmounts
  useEffect(() => {
    return () => {
      hasAutoOpenedRef.current = false;
    };
  }, []);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#F9FAFB' }}>
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 32 }}>
        {/* Header */}
        <View style={{ alignItems: 'center', marginBottom: 48 }}>
          <View style={{ 
            width: 96, 
            height: 96, 
            backgroundColor: '#DBEAFE', 
            borderRadius: 48, 
            alignItems: 'center', 
            justifyContent: 'center', 
            marginBottom: 24 
          }}>
            <Ionicons name="musical-notes" size={40} color="#3B82F6" />
          </View>
          
          <Text style={{ 
            fontSize: 30, 
            fontWeight: 'bold', 
            color: '#1F2937', 
            textAlign: 'center', 
            marginBottom: 12 
          }}>
            Register Your Songs
          </Text>
          
          <Text style={{ 
            color: '#6B7280', 
            textAlign: 'center', 
            fontSize: 16, 
            lineHeight: 24 
          }}>
            Protect your creative work and manage splits with collaborators. 
            Get started by registering your first song.
          </Text>
        </View>

        {/* Main CTA */}
        <TouchableOpacity
          onPress={openWizard}
          style={{
            backgroundColor: '#3B82F6',
            borderRadius: 12,
            paddingHorizontal: 32,
            paddingVertical: 16,
            alignItems: 'center',
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.1,
            shadowRadius: 8,
            elevation: 4,
            width: '100%',
            maxWidth: 320,
          }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Ionicons name="add-circle-outline" size={24} color="white" />
            <Text style={{ 
              color: 'white', 
              fontWeight: '600', 
              fontSize: 18, 
              marginLeft: 12 
            }}>
              Register New Song
            </Text>
          </View>
        </TouchableOpacity>

        {/* Features */}
        <View style={{ marginTop: 48, width: '100%', maxWidth: 320 }}>
          <Text style={{ 
            color: '#374151', 
            fontWeight: '600', 
            marginBottom: 16, 
            textAlign: 'center' 
          }}>
            What you can do:
          </Text>
          
          <View style={{ gap: 12 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <View style={{ 
                width: 24, 
                height: 24, 
                backgroundColor: '#DBEAFE', 
                borderRadius: 12, 
                alignItems: 'center', 
                justifyContent: 'center', 
                marginRight: 12 
              }}>
                <Ionicons name="checkmark" size={14} color="#3B82F6" />
              </View>
              <Text style={{ color: '#6B7280', flex: 1 }}>
                Register songs and protect your rights
              </Text>
            </View>
            
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <View style={{ 
                width: 24, 
                height: 24, 
                backgroundColor: '#DBEAFE', 
                borderRadius: 12, 
                alignItems: 'center', 
                justifyContent: 'center', 
                marginRight: 12 
              }}>
                <Ionicons name="checkmark" size={14} color="#3B82F6" />
              </View>
              <Text style={{ color: '#6B7280', flex: 1 }}>
                Manage splits with collaborators
              </Text>
            </View>
            
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <View style={{ 
                width: 24, 
                height: 24, 
                backgroundColor: '#DBEAFE', 
                borderRadius: 12, 
                alignItems: 'center', 
                justifyContent: 'center', 
                marginRight: 12 
              }}>
                <Ionicons name="checkmark" size={14} color="#3B82F6" />
              </View>
              <Text style={{ color: '#6B7280', flex: 1 }}>
                Track recording information and ISRC codes
              </Text>
            </View>
            
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <View style={{ 
                width: 24, 
                height: 24, 
                backgroundColor: '#DBEAFE', 
                borderRadius: 12, 
                alignItems: 'center', 
                justifyContent: 'center', 
                marginRight: 12 
              }}>
                <Ionicons name="checkmark" size={14} color="#3B82F6" />
              </View>
              <Text style={{ color: '#6B7280', flex: 1 }}>
                Connect with PRO organizations
              </Text>
            </View>
          </View>
        </View>

        {/* Secondary Info */}
        <View style={{ marginTop: 32, alignItems: 'center' }}>
          <Text style={{ color: '#9CA3AF', fontSize: 14, textAlign: 'center' }}>
            Registration takes just a few minutes.{'\n'}
            You can save your progress and return later.
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
};