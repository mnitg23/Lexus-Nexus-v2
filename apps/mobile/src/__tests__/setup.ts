import '@testing-library/jest-dom';
import { vi } from 'vitest';

// Mock AsyncStorage
const mockAsyncStorage = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  multiGet: vi.fn(),
  multiSet: vi.fn(),
  multiRemove: vi.fn(),
  clear: vi.fn(),
  getAllKeys: vi.fn(),
};

vi.mock('@react-native-async-storage/async-storage', () => ({
  default: mockAsyncStorage,
}));

// Mock React Navigation
vi.mock('@react-navigation/native', () => ({
  useNavigation: () => ({
    navigate: vi.fn(),
    goBack: vi.fn(),
    reset: vi.fn(),
  }),
  useRoute: () => ({
    params: {},
  }),
  NavigationContainer: vi.fn().mockImplementation(({ children }: { children: any }) => ({ children })),
}));

// Mock Expo modules
vi.mock('expo-constants', () => ({
  default: {
    expoConfig: {
      extra: {
        apiUrl: 'http://localhost:3001/api',
      },
    },
  },
}));

vi.mock('@expo/vector-icons', () => ({
  Ionicons: vi.fn().mockImplementation(({ name, size, color, ...props }: any) => ({
    props: { ...props, 'data-testid': `icon-${name}` }
  })),
}));

// Mock React Native components
vi.mock('react-native', () => ({
  Platform: { OS: 'ios' },
  StyleSheet: { create: (styles: any) => styles },
  View: vi.fn().mockImplementation(({ children, ...props }: any) => ({ children, props })),
  Text: vi.fn().mockImplementation(({ children, ...props }: any) => ({ children, props })),
  TouchableOpacity: vi.fn().mockImplementation(({ children, onPress, ...props }: any) => ({ 
    children, 
    props: { ...props, onPress } 
  })),
  TextInput: vi.fn().mockImplementation((props: any) => ({ props })),
  ScrollView: vi.fn().mockImplementation(({ children, ...props }: any) => ({ children, props })),
  FlatList: vi.fn().mockImplementation(({ data, renderItem, keyExtractor, ...props }: any) => ({
    props: { ...props, data, renderItem, keyExtractor }
  })),
  Alert: {
    alert: vi.fn(),
  },
  KeyboardAvoidingView: vi.fn().mockImplementation(({ children, ...props }: any) => ({ children, props })),
  RefreshControl: vi.fn().mockImplementation((props: any) => ({ props })),
  ActivityIndicator: vi.fn().mockImplementation((props: any) => ({ props: { ...props, 'data-testid': 'loading' } })),
}));

vi.mock('react-native-safe-area-context', () => ({
  SafeAreaView: vi.fn().mockImplementation(({ children, ...props }: any) => ({ children, props })),
  SafeAreaProvider: vi.fn().mockImplementation(({ children }: any) => ({ children })),
}));