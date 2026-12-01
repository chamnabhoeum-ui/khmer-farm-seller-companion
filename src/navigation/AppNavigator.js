import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import ProductsStack from './ProductsStack';
import SalesScreen from '../screens/sales/SalesScreen';
import ProfileScreen from '../screens/profile/ProfileScreen';
import { useLanguage } from '../hooks/LanguageContext';

const Tab = createBottomTabNavigator();

export default function AppNavigator() {
const { t } = useLanguage();
  return (
    <NavigationContainer>
      <Tab.Navigator screenOptions={{ tabBarActiveTintColor: '#2F7D4F' }}>
        <Tab.Screen name="Products" component={ProductsStack} options={{ headerShown: false, title: t('MyProducts') }} />
        <Tab.Screen name="Sales" component={SalesScreen} options={{ title: t('sales') }} />
        <Tab.Screen name="Settings" component={ProfileScreen} options={{ title: t('settings') }} />
      </Tab.Navigator>
    </NavigationContainer>
  );
}