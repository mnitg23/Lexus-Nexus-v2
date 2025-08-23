import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Alert,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import { TaskStatus } from '@monorepo/types';
import { TaskApiService } from '../services/task';
import { useTasks } from '../hooks/useTasks';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { RootStackParamList } from '../navigation/AppNavigator';

type TaskDetailScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'TaskDetail'>;
type TaskDetailScreenRouteProp = RouteProp<RootStackParamList, 'TaskDetail'>;

export const TaskDetailScreen: React.FC = () => {
  const navigation = useNavigation<TaskDetailScreenNavigationProp>();
  const route = useRoute<TaskDetailScreenRouteProp>();
  const { taskId } = route.params;
  
  const { updateTask, deleteTask, isUpdating, isDeleting } = useTasks();
  
  const { data: task, isLoading, error, refetch } = useQuery({
    queryKey: ['task', taskId],
    queryFn: () => TaskApiService.getTask(taskId),
  });

  const getStatusColor = (status: TaskStatus): string => {
    switch (status) {
      case 'pending':
        return '#F59E0B';
      case 'in_progress':
        return '#3B82F6';
      case 'completed':
        return '#10B981';
      default:
        return '#6B7280';
    }
  };

  const getStatusText = (status: TaskStatus): string => {
    switch (status) {
      case 'pending':
        return 'Pending';
      case 'in_progress':
        return 'In Progress';
      case 'completed':
        return 'Completed';
      default:
        return status;
    }
  };

  const getNextStatus = (status: TaskStatus): TaskStatus => {
    switch (status) {
      case 'pending':
        return 'in_progress';
      case 'in_progress':
        return 'completed';
      case 'completed':
        return 'pending';
      default:
        return 'pending';
    }
  };

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const handleStatusChange = async () => {
    if (!task) return;
    
    const nextStatus = getNextStatus(task.status);
    try {
      await updateTask(taskId, { status: nextStatus });
      refetch();
      Alert.alert('Success', `Task status updated to ${getStatusText(nextStatus)}`);
    } catch (error) {
      Alert.alert('Error', 'Failed to update task status');
    }
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Task',
      'Are you sure you want to delete this task? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteTask(taskId);
              Alert.alert('Success', 'Task deleted successfully', [
                { text: 'OK', onPress: () => navigation.goBack() },
              ]);
            } catch (error) {
              Alert.alert('Error', 'Failed to delete task');
            }
          },
        },
      ]
    );
  };

  if (isLoading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: '#F9FAFB' }}>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <Text style={{ fontSize: 16, color: '#6B7280' }}>Loading task...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error || !task) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: '#F9FAFB' }}>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 }}>
          <Ionicons name="alert-circle-outline" size={64} color="#EF4444" />
          <Text style={{
            fontSize: 18,
            fontWeight: '600',
            color: '#EF4444',
            marginTop: 16,
            marginBottom: 8,
          }}>
            Task Not Found
          </Text>
          <Text style={{
            fontSize: 14,
            color: '#6B7280',
            textAlign: 'center',
            marginBottom: 20,
          }}>
            The task you're looking for doesn't exist or has been deleted.
          </Text>
          <Button
            title="Go Back"
            onPress={() => navigation.goBack()}
            variant="outline"
          />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#F9FAFB' }}>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 20 }}>
        <Card variant="elevated" padding="lg">
          {/* Status Badge */}
          <View style={{
            alignSelf: 'flex-start',
            backgroundColor: getStatusColor(task.status) + '20',
            paddingHorizontal: 12,
            paddingVertical: 6,
            borderRadius: 16,
            marginBottom: 16,
          }}>
            <Text style={{
              fontSize: 12,
              fontWeight: '600',
              color: getStatusColor(task.status),
            }}>
              {getStatusText(task.status)}
            </Text>
          </View>

          {/* Title */}
          <Text style={{
            fontSize: 24,
            fontWeight: '700',
            color: '#111827',
            marginBottom: 16,
            lineHeight: 32,
          }}>
            {task.title}
          </Text>

          {/* Description */}
          {task.description && (
            <View style={{ marginBottom: 24 }}>
              <Text style={{
                fontSize: 16,
                fontWeight: '500',
                color: '#374151',
                marginBottom: 8,
              }}>
                Description
              </Text>
              <Text style={{
                fontSize: 16,
                color: '#6B7280',
                lineHeight: 24,
              }}>
                {task.description}
              </Text>
            </View>
          )}

          {/* Timestamps */}
          <View style={{ marginBottom: 24 }}>
            <View style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              marginBottom: 8,
            }}>
              <Text style={{ fontSize: 14, color: '#6B7280' }}>Created:</Text>
              <Text style={{ fontSize: 14, color: '#374151', fontWeight: '500' }}>
                {formatDate(task.createdAt)}
              </Text>
            </View>
            <View style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
            }}>
              <Text style={{ fontSize: 14, color: '#6B7280' }}>Updated:</Text>
              <Text style={{ fontSize: 14, color: '#374151', fontWeight: '500' }}>
                {formatDate(task.updatedAt)}
              </Text>
            </View>
          </View>

          {/* Action Buttons */}
          <View style={{ gap: 12 }}>
            <Button
              title={`Mark as ${getStatusText(getNextStatus(task.status))}`}
              onPress={handleStatusChange}
              loading={isUpdating}
              leftIcon={
                <Ionicons 
                  name="checkmark-circle-outline" 
                  size={20} 
                  color="#FFFFFF" 
                  style={{ marginRight: 8 }} 
                />
              }
            />
            
            <Button
              title="Delete Task"
              variant="outline"
              onPress={handleDelete}
              loading={isDeleting}
              leftIcon={
                <Ionicons 
                  name="trash-outline" 
                  size={20} 
                  color="#EF4444" 
                  style={{ marginRight: 8 }} 
                />
              }
              style={{
                borderColor: '#EF4444',
              }}
            />
          </View>
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
};