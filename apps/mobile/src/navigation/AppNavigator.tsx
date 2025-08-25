import React, { useEffect } from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../hooks/useAuth';

import { LoginScreen } from '../screens/LoginScreen';
import { RegisterScreen } from '../screens/RegisterScreen';
import { HomeScreen } from '../screens/HomeScreen';
import { TasksScreen } from '../screens/TasksScreen';
import { CreateTaskScreen } from '../screens/CreateTaskScreen';
import { TaskDetailScreen } from '../screens/TaskDetailScreen';
import { ProfileScreen } from '../screens/ProfileScreen';
import { WizardModal } from '../screens/WizardModal';

export type RootStackParamList = {
  Auth: undefined;
  Main: undefined;
  WizardModal: undefined;
};

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

export type MainStackParamList = {
  Tabs: undefined;
  Tasks: undefined;
  CreateTask: undefined;
  TaskDetail: { taskId: string };
  Profile: undefined;
};

export type TabParamList = {
  HomeTab: undefined;
  RegisterTab: undefined;
  TasksTab: undefined;
  CatalogTab: undefined;
  ProfileTab: undefined;
};

const RootStack = createNativeStackNavigator<RootStackParamList>();
const AuthStack = createNativeStackNavigator<AuthStackParamList>();
const MainStack = createNativeStackNavigator<MainStackParamList>();
const Tab = createBottomTabNavigator<TabParamList>();

const AuthNavigator = () => (
  <AuthStack.Navigator
    screenOptions={{
      headerShown: false,
    }}
  >
    <AuthStack.Screen name="Login" component={LoginScreen} />
    <AuthStack.Screen name="Register" component={RegisterScreen} />
  </AuthStack.Navigator>
);

const TasksStack = () => (
  <MainStack.Navigator
    screenOptions={{
      headerStyle: {
        backgroundColor: '#3B82F6',
      },
      headerTintColor: '#FFFFFF',
      headerTitleStyle: {
        fontWeight: '600',
      },
    }}
  >
    <MainStack.Screen 
      name="Tasks" 
      component={TasksScreen}
      options={{ title: 'My Tasks' }} 
    />
    <MainStack.Screen 
      name="CreateTask" 
      component={CreateTaskScreen}
      options={{ title: 'Create Task' }} 
    />
    <MainStack.Screen 
      name="TaskDetail" 
      component={TaskDetailScreen}
      options={{ title: 'Task Details' }} 
    />
  </MainStack.Navigator>
);

const ProfileStack = () => (
  <MainStack.Navigator
    screenOptions={{
      headerStyle: {
        backgroundColor: '#3B82F6',
      },
      headerTintColor: '#FFFFFF',
      headerTitleStyle: {
        fontWeight: '600',
      },
    }}
  >
    <MainStack.Screen 
      name="Profile" 
      component={ProfileScreen}
      options={{ title: 'Profile' }} 
    />
  </MainStack.Navigator>
);

// Placeholder for Catalog tab
const CatalogScreen = () => {
  const React = require('react');
  const { View, Text } = require('react-native');
  
  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F9FAFB' }}>
      <Text style={{ fontSize: 18, fontWeight: '600', color: '#374151' }}>Song Catalog</Text>
      <Text style={{ fontSize: 14, color: '#6B7280', marginTop: 8 }}>Coming soon...</Text>
    </View>
  );
};

const MainTabs = () => (
  <Tab.Navigator
    initialRouteName="HomeTab"
    screenOptions={({ route }) => ({
      headerShown: false,
      tabBarIcon: ({ focused, color, size }) => {
        let iconName: keyof typeof Ionicons.glyphMap;

        if (route.name === 'HomeTab') {
          iconName = focused ? 'home' : 'home-outline';
        } else if (route.name === 'RegisterTab') {
          iconName = focused ? 'add-circle' : 'add-circle-outline';
        } else if (route.name === 'TasksTab') {
          iconName = focused ? 'checkbox' : 'checkbox-outline';
        } else if (route.name === 'CatalogTab') {
          iconName = focused ? 'library' : 'library-outline';
        } else if (route.name === 'ProfileTab') {
          iconName = focused ? 'person' : 'person-outline';
        } else {
          iconName = 'help-outline';
        }

        return <Ionicons name={iconName} size={size} color={color} />;
      },
      tabBarActiveTintColor: '#3B82F6',
      tabBarInactiveTintColor: '#9CA3AF',
      tabBarStyle: {
        backgroundColor: '#FFFFFF',
        borderTopColor: '#E5E7EB',
        borderTopWidth: 1,
        paddingBottom: 8,
        paddingTop: 8,
        height: 68,
      },
    })}
  >
    <Tab.Screen 
      name="HomeTab" 
      component={HomeScreen}
      options={{ title: 'Home' }} 
    />
    <Tab.Screen 
      name="RegisterTab" 
      component={RegisterScreen}
      options={{ title: 'Register' }} 
    />
    <Tab.Screen 
      name="TasksTab" 
      component={TasksStack}
      options={{ title: 'Tasks' }} 
    />
    <Tab.Screen 
      name="CatalogTab" 
      component={CatalogScreen}
      options={{ title: 'Catalog' }} 
    />
    <Tab.Screen 
      name="ProfileTab" 
      component={ProfileStack}
      options={{ title: 'Profile' }} 
    />
  </Tab.Navigator>
);

export const AppNavigator = () => {
  const { isAuthenticated, user } = useAuth();

  return (
    <RootStack.Navigator screenOptions={{ headerShown: false }}>
      {isAuthenticated && user ? (
        <>
          <RootStack.Screen name="Main" component={MainTabs} />
          <RootStack.Screen 
            name="WizardModal" 
            component={WizardModal}
            options={{ 
              presentation: 'fullScreenModal',
              headerShown: false 
            }}
          />
        </>
      ) : (
        <RootStack.Screen name="Auth" component={AuthNavigator} />
      )}
    </RootStack.Navigator>
  );
};