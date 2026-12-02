import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import ProductsScreen from '../screens/products/ProductsScreen';
import AddProductScreen from '../screens/products/AddProductScreen';
import ProductDetailScreen from '../screens/products/ProductDetailScreen';
import { useLanguage } from '../hooks/LanguageContext';
import ShareProductScreen from '../screens/products/ShareProductScreen'; 
import AddHarvestScreen from '../screens/products/AddHarvestScreen'; 
import RecordSaleScreen from '../screens/products/RecordSaleScreen';
import { useTheme } from '../hooks/ThemeContext';

const Stack = createNativeStackNavigator();

function HeaderTitle({ icon, text, color }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, alignSelf: 'flex-start' }}>
      <Ionicons name={icon} size={20} color={color} />
      <Text style={{ fontSize: 17, fontWeight: '600', color }}>{text}</Text>
    </View>
  );
}

export default function ProductsStack() {
  const { t } = useLanguage();
  const { colors } = useTheme();
  return (
    <Stack.Navigator screenOptions={{ headerTitleAlign: 'left' }}>
      <Stack.Screen
        name="ProductsList"
        component={ProductsScreen}
        options={{
          headerTitleAlign: 'left',
          headerTitle: () => <HeaderTitle icon="basket-outline" text={t('myProducts')} color={colors.text} />,
        }}
      />
      <Stack.Screen name="AddProduct" component={AddProductScreen} options={{ title: t('addProduct') }} />
      <Stack.Screen name="ProductDetail" component={ProductDetailScreen} options={{ title: t('productDetail') }} />
      <Stack.Screen name="ShareProduct" component={ShareProductScreen} options={{ title: t('shareCard') }} />
      <Stack.Screen name="AddHarvest" component={AddHarvestScreen} options={{ title: t('addHarvest') }} />
      <Stack.Screen name="RecordSale" component={RecordSaleScreen} options={{ title: t('recordSale') }} />
    </Stack.Navigator>
  );
}