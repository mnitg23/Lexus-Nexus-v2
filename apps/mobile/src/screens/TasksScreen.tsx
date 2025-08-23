import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { TaskStatus } from '@monorepo/types';
import { useTasks } from '../hooks/useTasks';
import { TaskCard } from '../components/TaskCard';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { RootStackParamList } from '../navigation/AppNavigator';

type TasksScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'Tasks'>;

const statusFilters: { label: string; value: TaskStatus | 'all' }[] = [
  { label: 'All', value: 'all' },
  { label: 'Pending', value: 'pending' },
  { label: 'In Progress', value: 'in_progress' },
  { label: 'Completed', value: 'completed' },
];

export const TasksScreen: React.FC = () => {
  const navigation = useNavigation<TasksScreenNavigationProp>();
  const [statusFilter, setStatusFilter] = useState<TaskStatus | 'all'>('all');
  
  const { 
    tasks, 
    stats, 
    isLoading, 
    isRefreshing, 
    updateTask, 
    deleteTask, 
    refetch,
    isDeleting 
  } = useTasks({
    status: statusFilter === 'all' ? undefined : statusFilter,
  });

  const handleStatusChange = useCallback(async (taskId: string, status: TaskStatus) => {
    try {
      await updateTask(taskId, { status });
    } catch (error) {
      Alert.alert('Error', 'Failed to update task status');
    }
  }, [updateTask]);

  const handleDeleteTask = useCallback(async (taskId: string) => {
    Alert.alert(
      'Delete Task',
      'Are you sure you want to delete this task?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteTask(taskId);
            } catch (error) {
              Alert.alert('Error', 'Failed to delete task');
            }
          },
        },
      ]
    );
  }, [deleteTask]);

  const renderHeader = () => (
    <View style={{ padding: 20, paddingBottom: 0 }}>
      {/* Stats Card */}
      {stats && (
        <Card variant="elevated" padding="md" style={{ marginBottom: 20 }}>
          <Text style={{
            fontSize: 18,
            fontWeight: '600',
            color: '#111827',
            marginBottom: 12,
          }}>
            Task Overview
          </Text>
          <View style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
          }}>
            <View style={{ alignItems: 'center' }}>
              <Text style={{ fontSize: 24, fontWeight: '700', color: '#F59E0B' }}>
                {stats.pending}
              </Text>
              <Text style={{ fontSize: 12, color: '#6B7280' }}>Pending</Text>
            </View>
            <View style={{ alignItems: 'center' }}>
              <Text style={{ fontSize: 24, fontWeight: '700', color: '#3B82F6' }}>
                {stats.in_progress}
              </Text>
              <Text style={{ fontSize: 12, color: '#6B7280' }}>In Progress</Text>
            </View>
            <View style={{ alignItems: 'center' }}>
              <Text style={{ fontSize: 24, fontWeight: '700', color: '#10B981' }}>
                {stats.completed}
              </Text>
              <Text style={{ fontSize: 12, color: '#6B7280' }}>Completed</Text>
            </View>
            <View style={{ alignItems: 'center' }}>
              <Text style={{ fontSize: 24, fontWeight: '700', color: '#111827' }}>
                {stats.total}
              </Text>
              <Text style={{ fontSize: 12, color: '#6B7280' }}>Total</Text>
            </View>
          </View>
        </Card>
      )}

      {/* Filter Buttons */}
      <View style={{
        flexDirection: 'row',
        marginBottom: 20,
        flexWrap: 'wrap',
        gap: 8,
      }}>
        {statusFilters.map((filter) => (
          <TouchableOpacity
            key={filter.value}
            onPress={() => setStatusFilter(filter.value)}
            style={{
              paddingHorizontal: 16,
              paddingVertical: 8,
              borderRadius: 20,
              backgroundColor: statusFilter === filter.value ? '#3B82F6' : '#F3F4F6',
              borderWidth: 1,
              borderColor: statusFilter === filter.value ? '#3B82F6' : '#E5E7EB',
            }}
          >
            <Text style={{
              fontSize: 14,
              fontWeight: '500',
              color: statusFilter === filter.value ? '#FFFFFF' : '#6B7280',
            }}>
              {filter.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Create Task Button */}
      <Button
        title="Create New Task"
        onPress={() => navigation.navigate('CreateTask')}
        leftIcon={<Ionicons name="add" size={20} color="#FFFFFF" style={{ marginRight: 8 }} />}
        style={{ marginBottom: 20 }}
      />
    </View>
  );

  const renderEmptyState = () => (
    <View style={{
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      padding: 40,
    }}>
      <Ionicons name="clipboard-outline" size={64} color="#D1D5DB" />
      <Text style={{
        fontSize: 18,
        fontWeight: '600',
        color: '#9CA3AF',
        marginTop: 16,
        marginBottom: 8,
      }}>
        No tasks found
      </Text>
      <Text style={{
        fontSize: 14,
        color: '#6B7280',
        textAlign: 'center',
        marginBottom: 20,
      }}>
        Create your first task to get started with organizing your work.
      </Text>
      <Button
        title="Create Task"
        onPress={() => navigation.navigate('CreateTask')}
        variant="outline"
      />
    </View>
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#F9FAFB' }}>
      <FlatList
        data={tasks}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={{ paddingHorizontal: 20 }}>
            <TaskCard
              task={item}
              onPress={() => navigation.navigate('TaskDetail', { taskId: item.id })}
              onStatusChange={(status) => handleStatusChange(item.id, status)}
              onDelete={() => handleDeleteTask(item.id)}
            />
          </View>
        )}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={!isLoading ? renderEmptyState : null}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={refetch}
            tintColor="#3B82F6"
          />
        }
        contentContainerStyle={{
          flexGrow: 1,
          paddingBottom: 20,
        }}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
};