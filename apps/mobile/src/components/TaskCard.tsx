import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Task, TaskStatus } from '@monorepo/types';
import { Card } from './ui/Card';

interface TaskCardProps {
  task: Task;
  onPress?: () => void;
  onStatusChange?: (status: TaskStatus) => void;
  onDelete?: () => void;
}

export const TaskCard: React.FC<TaskCardProps> = ({
  task,
  onPress,
  onStatusChange,
  onDelete,
}) => {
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

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <Card variant="elevated" padding="md" style={{ marginBottom: 12 }}>
      <TouchableOpacity onPress={onPress} activeOpacity={0.7}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
          <View style={{ flex: 1, marginRight: 12 }}>
            <Text style={{
              fontSize: 16,
              fontWeight: '600',
              color: '#111827',
              marginBottom: 4,
            }}>
              {task.title}
            </Text>
            
            {task.description && (
              <Text style={{
                fontSize: 14,
                color: '#6B7280',
                lineHeight: 20,
                marginBottom: 8,
              }}>
                {task.description}
              </Text>
            )}
          </View>
          
          <View style={{
            backgroundColor: getStatusColor(task.status) + '20',
            paddingHorizontal: 8,
            paddingVertical: 4,
            borderRadius: 12,
          }}>
            <Text style={{
              fontSize: 12,
              fontWeight: '500',
              color: getStatusColor(task.status),
            }}>
              {getStatusText(task.status)}
            </Text>
          </View>
        </View>
        
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text style={{
            fontSize: 12,
            color: '#9CA3AF',
          }}>
            Created {formatDate(task.createdAt)}
          </Text>
          
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {onStatusChange && (
              <TouchableOpacity
                onPress={() => {
                  const nextStatus: TaskStatus = 
                    task.status === 'pending' ? 'in_progress' :
                    task.status === 'in_progress' ? 'completed' :
                    'pending';
                  onStatusChange(nextStatus);
                }}
                style={{
                  paddingHorizontal: 12,
                  paddingVertical: 6,
                  backgroundColor: '#3B82F6',
                  borderRadius: 6,
                }}
              >
                <Text style={{
                  fontSize: 12,
                  color: '#FFFFFF',
                  fontWeight: '500',
                }}>
                  Next
                </Text>
              </TouchableOpacity>
            )}
            
            {onDelete && (
              <TouchableOpacity
                onPress={onDelete}
                style={{
                  paddingHorizontal: 12,
                  paddingVertical: 6,
                  backgroundColor: '#EF4444',
                  borderRadius: 6,
                }}
              >
                <Text style={{
                  fontSize: 12,
                  color: '#FFFFFF',
                  fontWeight: '500',
                }}>
                  Delete
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </TouchableOpacity>
    </Card>
  );
};