import React from 'react';
import {
  View,
  Text,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useForm, Controller } from 'react-hook-form';
import { CreateTaskRequest, TaskStatus } from '@monorepo/types';
import { useTasks } from '../hooks/useTasks';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Card } from '../components/ui/Card';
import { RootStackParamList } from '../navigation/AppNavigator';

type CreateTaskScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'CreateTask'>;

const statusOptions: { label: string; value: TaskStatus }[] = [
  { label: 'Pending', value: 'pending' },
  { label: 'In Progress', value: 'in_progress' },
  { label: 'Completed', value: 'completed' },
];

export const CreateTaskScreen: React.FC = () => {
  const navigation = useNavigation<CreateTaskScreenNavigationProp>();
  const { createTask, isCreating } = useTasks();
  
  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<CreateTaskRequest>({
    defaultValues: {
      title: '',
      description: '',
      status: 'pending',
    },
  });

  const onSubmit = async (data: CreateTaskRequest) => {
    try {
      await createTask(data);
      Alert.alert('Success', 'Task created successfully!', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (error) {
      Alert.alert('Error', 'Failed to create task. Please try again.');
    }
  };

  const handleCancel = () => {
    Alert.alert(
      'Discard Changes',
      'Are you sure you want to discard your changes?',
      [
        { text: 'Keep Editing', style: 'cancel' },
        { text: 'Discard', style: 'destructive', onPress: () => navigation.goBack() },
      ]
    );
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#F9FAFB' }}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{ padding: 20 }}
          keyboardShouldPersistTaps="handled"
        >
          <Card variant="elevated" padding="lg">
            <Text style={{
              fontSize: 24,
              fontWeight: '700',
              color: '#111827',
              marginBottom: 20,
            }}>
              Create New Task
            </Text>

            <Controller
              control={control}
              name="title"
              rules={{
                required: 'Title is required',
                maxLength: {
                  value: 200,
                  message: 'Title must be less than 200 characters',
                },
              }}
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  label="Task Title *"
                  placeholder="Enter task title"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.title?.message}
                  autoFocus
                />
              )}
            />

            <Controller
              control={control}
              name="description"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  label="Description"
                  placeholder="Enter task description (optional)"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.description?.message}
                  multiline
                  numberOfLines={4}
                  style={{ textAlignVertical: 'top' }}
                />
              )}
            />

            <View style={{ marginBottom: 16 }}>
              <Text style={{
                fontSize: 14,
                fontWeight: '500',
                color: '#374151',
                marginBottom: 8,
              }}>
                Status
              </Text>
              <Controller
                control={control}
                name="status"
                render={({ field: { onChange, value } }) => (
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                    {statusOptions.map((option) => (
                      <Button
                        key={option.value}
                        title={option.label}
                        variant={value === option.value ? 'primary' : 'outline'}
                        size="sm"
                        onPress={() => onChange(option.value)}
                        style={{ minWidth: 80 }}
                      />
                    ))}
                  </View>
                )}
              />
            </View>

            <View style={{
              flexDirection: 'row',
              gap: 12,
              marginTop: 20,
            }}>
              <Button
                title="Cancel"
                variant="outline"
                style={{ flex: 1 }}
                onPress={handleCancel}
                disabled={isCreating}
              />
              <Button
                title="Create Task"
                style={{ flex: 1 }}
                loading={isCreating}
                onPress={handleSubmit(onSubmit)}
              />
            </View>
          </Card>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};