import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../hooks/useAuth';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';

export const ProfileScreen: React.FC = () => {
  const { user, logout, logoutAll, isLogoutPending } = useAuth();

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Logout', onPress: logout },
      ]
    );
  };

  const handleLogoutAll = () => {
    Alert.alert(
      'Logout All Devices',
      'This will logout your account from all devices. Are you sure?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Logout All', style: 'destructive', onPress: logoutAll },
      ]
    );
  };

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  if (!user) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: '#F9FAFB' }}>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <Text style={{ fontSize: 16, color: '#6B7280' }}>Loading profile...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#F9FAFB' }}>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 20 }}>
        {/* Profile Header */}
        <Card variant="elevated" padding="lg" style={{ marginBottom: 20 }}>
          <View style={{ alignItems: 'center', marginBottom: 20 }}>
            <View style={{
              width: 80,
              height: 80,
              borderRadius: 40,
              backgroundColor: '#3B82F6',
              justifyContent: 'center',
              alignItems: 'center',
              marginBottom: 16,
            }}>
              <Text style={{
                fontSize: 32,
                fontWeight: '700',
                color: '#FFFFFF',
              }}>
                {user.name.charAt(0).toUpperCase()}
              </Text>
            </View>
            
            <Text style={{
              fontSize: 24,
              fontWeight: '700',
              color: '#111827',
              marginBottom: 4,
            }}>
              {user.name}
            </Text>
            
            <Text style={{
              fontSize: 16,
              color: '#6B7280',
            }}>
              {user.email}
            </Text>
          </View>

          <View style={{
            borderTopWidth: 1,
            borderTopColor: '#E5E7EB',
            paddingTop: 16,
          }}>
            <View style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              marginBottom: 8,
            }}>
              <Text style={{ fontSize: 14, color: '#6B7280' }}>Member since:</Text>
              <Text style={{ fontSize: 14, color: '#374151', fontWeight: '500' }}>
                {formatDate(user.createdAt)}
              </Text>
            </View>
            <View style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
            }}>
              <Text style={{ fontSize: 14, color: '#6B7280' }}>Last updated:</Text>
              <Text style={{ fontSize: 14, color: '#374151', fontWeight: '500' }}>
                {formatDate(user.updatedAt)}
              </Text>
            </View>
          </View>
        </Card>

        {/* Account Settings */}
        <Card variant="elevated" padding="lg" style={{ marginBottom: 20 }}>
          <Text style={{
            fontSize: 18,
            fontWeight: '600',
            color: '#111827',
            marginBottom: 16,
          }}>
            Account Settings
          </Text>

          <TouchableOpacity
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              paddingVertical: 12,
              borderBottomWidth: 1,
              borderBottomColor: '#F3F4F6',
            }}
            onPress={() => Alert.alert('Coming Soon', 'This feature will be available in a future update.')}
          >
            <Ionicons name="person-outline" size={24} color="#6B7280" />
            <Text style={{
              fontSize: 16,
              color: '#374151',
              marginLeft: 12,
              flex: 1,
            }}>
              Edit Profile
            </Text>
            <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
          </TouchableOpacity>

          <TouchableOpacity
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              paddingVertical: 12,
              borderBottomWidth: 1,
              borderBottomColor: '#F3F4F6',
            }}
            onPress={() => Alert.alert('Coming Soon', 'This feature will be available in a future update.')}
          >
            <Ionicons name="lock-closed-outline" size={24} color="#6B7280" />
            <Text style={{
              fontSize: 16,
              color: '#374151',
              marginLeft: 12,
              flex: 1,
            }}>
              Change Password
            </Text>
            <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
          </TouchableOpacity>

          <TouchableOpacity
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              paddingVertical: 12,
            }}
            onPress={() => Alert.alert('Coming Soon', 'This feature will be available in a future update.')}
          >
            <Ionicons name="notifications-outline" size={24} color="#6B7280" />
            <Text style={{
              fontSize: 16,
              color: '#374151',
              marginLeft: 12,
              flex: 1,
            }}>
              Notifications
            </Text>
            <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
          </TouchableOpacity>
        </Card>

        {/* App Info */}
        <Card variant="elevated" padding="lg" style={{ marginBottom: 20 }}>
          <Text style={{
            fontSize: 18,
            fontWeight: '600',
            color: '#111827',
            marginBottom: 16,
          }}>
            About
          </Text>

          <View style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            marginBottom: 8,
          }}>
            <Text style={{ fontSize: 14, color: '#6B7280' }}>App Version:</Text>
            <Text style={{ fontSize: 14, color: '#374151', fontWeight: '500' }}>
              1.0.0
            </Text>
          </View>

          <TouchableOpacity
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              paddingVertical: 8,
            }}
            onPress={() => Alert.alert('Coming Soon', 'Privacy policy will be available soon.')}
          >
            <Text style={{
              fontSize: 14,
              color: '#3B82F6',
              flex: 1,
            }}>
              Privacy Policy
            </Text>
            <Ionicons name="chevron-forward" size={16} color="#3B82F6" />
          </TouchableOpacity>

          <TouchableOpacity
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              paddingVertical: 8,
            }}
            onPress={() => Alert.alert('Coming Soon', 'Terms of service will be available soon.')}
          >
            <Text style={{
              fontSize: 14,
              color: '#3B82F6',
              flex: 1,
            }}>
              Terms of Service
            </Text>
            <Ionicons name="chevron-forward" size={16} color="#3B82F6" />
          </TouchableOpacity>
        </Card>

        {/* Logout Buttons */}
        <View style={{ gap: 12, marginBottom: 40 }}>
          <Button
            title="Logout from All Devices"
            variant="outline"
            onPress={handleLogoutAll}
            loading={isLogoutPending}
            leftIcon={
              <Ionicons 
                name="log-out-outline" 
                size={20} 
                color="#EF4444" 
                style={{ marginRight: 8 }} 
              />
            }
            style={{
              borderColor: '#EF4444',
            }}
          />
          
          <Button
            title="Logout"
            variant="outline"
            onPress={handleLogout}
            loading={isLogoutPending}
            leftIcon={
              <Ionicons 
                name="log-out-outline" 
                size={20} 
                color="#6B7280" 
                style={{ marginRight: 8 }} 
              />
            }
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};