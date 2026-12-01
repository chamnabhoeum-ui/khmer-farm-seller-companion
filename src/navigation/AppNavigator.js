import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import ProductsStack from './ProductsStack';
import SalesScreen from '../screens/sales/SalesScreen';
import ProfileScreen from '../screens/profile/ProfileScreen';
import { colors } from '../constants/theme';
import { useLanguage } from '../hooks/LanguageContext';

const Tab = createBottomTabNavigator();

// [icon when active, icon when not active]
const ICONS = {
  Products: ['basket', 'basket-outline'],
  Sales: ['stats-chart', 'stats-chart-outline'],
  Settings: ['person-circle', 'person-circle-outline'],
};

export default function AppNavigator() {
  const { t } = useLanguage();

  return (
    <NavigationContainer>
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
        <Tab.Screen
          name="Products"
          component={ProductsStack}
          options={{ headerShown: false, tabBarLabel: t('products') }}
        />
        <Tab.Screen
          name="Sales"
          component={SalesScreen}
          options={{ title: t('sales'), tabBarLabel: t('sales') }}
        />
        <Tab.Screen
          name="Settings"
          component={ProfileScreen}
          options={{ title: t('settings'), tabBarLabel: t('settings') }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
}