import '@testing-library/jest-dom';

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
  NavigationContainer: ({ children }: { children: React.ReactNode }) => children,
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
  Ionicons: ({ name, size, color, ...props }: any) => 
    <div data-testid={`icon-${name}`} {...props} />,
}));

// Mock React Native components
vi.mock('react-native', () => ({
  Platform: { OS: 'ios' },
  StyleSheet: { create: (styles: any) => styles },
  View: ({ children, ...props }: any) => <div {...props}>{children}</div>,
  Text: ({ children, ...props }: any) => <span {...props}>{children}</span>,
  TouchableOpacity: ({ children, onPress, ...props }: any) => 
    <button onClick={onPress} {...props}>{children}</button>,
  TextInput: (props: any) => <input {...props} />,
  ScrollView: ({ children, ...props }: any) => <div {...props}>{children}</div>,
  FlatList: ({ data, renderItem, keyExtractor, ...props }: any) => (
    <div {...props}>
      {data?.map((item: any, index: number) => 
        renderItem({ item, index, key: keyExtractor(item) })
      )}
    </div>
  ),
  Alert: {
    alert: vi.fn(),
  },
  KeyboardAvoidingView: ({ children, ...props }: any) => <div {...props}>{children}</div>,
  RefreshControl: (props: any) => <div {...props} />,
  ActivityIndicator: (props: any) => <div data-testid="loading" {...props} />,
}));

vi.mock('react-native-safe-area-context', () => ({
  SafeAreaView: ({ children, ...props }: any) => <div {...props}>{children}</div>,
  SafeAreaProvider: ({ children }: any) => children,
}));