import { ID, Permission, Query, Role } from 'react-native-appwrite';
import { tablesDB, DATABASE_ID, PRODUCTS_TABLE_ID } from './appwrite';

export async function listProducts(userId) {
  const response = await tablesDB.listRows({
    databaseId: DATABASE_ID,
    tableId: PRODUCTS_TABLE_ID,
    queries: [Query.equal('userId', userId), Query.orderDesc('$createdAt'), Query.limit(100)],
  });
  return response.rows;
}

export async function createProduct(userId, data) {
  return tablesDB.createRow({
    databaseId: DATABASE_ID,
    tableId: PRODUCTS_TABLE_ID,
    rowId: ID.unique(),
    data: { userId, ...data },
    permissions: [
      Permission.read(Role.user(userId)),
      Permission.update(Role.user(userId)),
      Permission.delete(Role.user(userId)),
    ],
  });
}