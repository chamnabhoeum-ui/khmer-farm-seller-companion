import { createNativeStackNavigator } from '@react-navigation/native-stack';
import ProductsScreen from '../screens/products/ProductsScreen';
import AddProductScreen from '../screens/products/AddProductScreen';
import ProductDetailScreen from '../screens/products/ProductDetailScreen';
import { useLanguage } from '../hooks/LanguageContext';
import ShareProductScreen from '../screens/products/ShareProductScreen'; 
import AddHarvestScreen from '../screens/products/AddHarvestScreen'; 
import RecordSaleScreen from '../screens/products/RecordSaleScreen';

const Stack = createNativeStackNavigator();

export default function ProductsStack() {
  const { t } = useLanguage();
  return (
    <Stack.Navigator>
      <Stack.Screen name="ProductsList" component={ProductsScreen} options={{ title: t('myProducts') }} />
      <Stack.Screen name="AddProduct" component={AddProductScreen} options={{ title: t('addProduct') }} />
      <Stack.Screen name="ProductDetail" component={ProductDetailScreen} options={{ title: t('productDetail') }} />
      <Stack.Screen name="ShareProduct" component={ShareProductScreen} options={{ title: t('shareCard') }} />
      <Stack.Screen name="AddHarvest" component={AddHarvestScreen} options={{ title: t('addHarvest') }} />
      <Stack.Screen name="RecordSale" component={RecordSaleScreen} options={{ title: t('recordSale') }} />
    </Stack.Navigator>
  );
}