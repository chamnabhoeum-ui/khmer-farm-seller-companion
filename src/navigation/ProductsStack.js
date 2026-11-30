import { createNativeStackNavigator } from '@react-navigation/native-stack';
import ProductsScreen from '../screens/products/ProductsScreen';
import AddProductScreen from '../screens/products/AddProductScreen';

const Stack = createNativeStackNavigator();

export default function ProductsStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="ProductsList" component={ProductsScreen} options={{ title: 'My products' }} />
      <Stack.Screen name="AddProduct" component={AddProductScreen} options={{ title: 'Add product' }} />
    </Stack.Navigator>
  );
}