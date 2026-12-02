import { View, Text } from 'react-native';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import ProductsStack from './ProductsStack';
import SalesScreen from '../screens/sales/SalesScreen';
import ProfileScreen from '../screens/profile/ProfileScreen';
import { useLanguage } from '../hooks/LanguageContext';
import { useTheme } from '../hooks/ThemeContext';

const Tab = createBottomTabNavigator();

const ICONS = {
  Products: ['basket', 'basket-outline'],
  Sales: ['stats-chart', 'stats-chart-outline'],
  Settings: ['person-circle', 'person-circle-outline'],
};

function HeaderTitle({ icon, text, color }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, alignSelf: 'flex-start' }}>
      <Ionicons name={icon} size={20} color={color} />
      <Text style={{ fontSize: 17, fontWeight: '600', color }}>{text}</Text>
    </View>
  );
}

export default function AppNavigator() {
  const { t } = useLanguage();
  const { colors, dark } = useTheme();

  const base = dark ? DarkTheme : DefaultTheme;
  const navTheme = {
    ...base,
    colors: {
      ...base.colors,
      primary: colors.primary,
      background: colors.background,
      card: colors.card,
      text: colors.text,
      border: colors.border,
    },
  };

  return (
    <NavigationContainer theme={navTheme}>
      <StatusBar style={dark ? 'light' : 'dark'} />
      <Tab.Navigator
        screenOptions={({ route }) => ({
          tabBarActiveTintColor: colors.primary,
          tabBarInactiveTintColor: colors.textMuted,
          tabBarLabelStyle: { fontSize: 12, fontWeight: '600' },
          tabBarStyle: { backgroundColor: colors.card, borderTopColor: colors.border },
          tabBarIcon: ({ focused, color, size }) => (
            <Ionicons name={ICONS[route.name][focused ? 0 : 1]} size={size + 2} color={color} />
          ),
        })}
      >
        <Tab.Screen name="Products" component={ProductsStack} options={{ headerShown: false, tabBarLabel: t('products') }} />
        <Tab.Screen
          name="Sales"
          component={SalesScreen}
          options={{
            headerTitleAlign: 'left',
            headerTitle: () => <HeaderTitle icon="stats-chart-outline" text={t('sales')} color={colors.text} />,
            tabBarLabel: t('sales'),
          }}
        />
        <Tab.Screen
          name="Settings"
          component={ProfileScreen}
          options={{
            headerTitleAlign: 'left',
            headerTitle: () => <HeaderTitle icon="settings-outline" text={t('settings')} color={colors.text} />,
            tabBarLabel: t('settings'),
          }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
}