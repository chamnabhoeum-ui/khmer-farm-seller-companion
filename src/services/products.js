import { ID, Permission, Query, Role } from 'react-native-appwrite';
import { tablesDB, storage, DATABASE_ID, PRODUCTS_TABLE_ID, HARVESTS_TABLE_ID, SALES_TABLE_ID, ENDPOINT, PROJECT_ID, PHOTOS_BUCKET_ID } from './appwrite';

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
export async function uploadPhoto(userId, asset) {
  let size = asset.fileSize;
  if (!size) {
    const blob = await (await fetch(asset.uri)).blob();
    size = blob.size;
  }
  const file = await storage.createFile({
    bucketId: PHOTOS_BUCKET_ID,
    fileId: ID.unique(),
    file: {
      name: asset.fileName || `photo-${Date.now()}.jpg`,
      type: asset.mimeType || 'image/jpeg',
      size,
      uri: asset.uri,
    },
    permissions: [
      Permission.read(Role.any()),
      Permission.update(Role.user(userId)),
      Permission.delete(Role.user(userId)),
    ],
  });
  return file.$id;
}

export function photoUrl(fileId) {
  return `${ENDPOINT}/storage/buckets/${PHOTOS_BUCKET_ID}/files/${fileId}/view?project=${PROJECT_ID}`;
}

export async function deleteProduct(product) {
  await tablesDB.deleteRow({
    databaseId: DATABASE_ID,
    tableId: PRODUCTS_TABLE_ID,
    rowId: product.$id,
  });
  if (product.photoId) {
    try {
      await storage.deleteFile({ bucketId: PHOTOS_BUCKET_ID, fileId: product.photoId });
    } catch (e) {}
  }
}

export async function getProduct(productId) {
  return tablesDB.getRow({ databaseId: DATABASE_ID, tableId: PRODUCTS_TABLE_ID, rowId: productId });
}

export async function addHarvest(userId, product, quantity, note) {
  const data = { userId, productId: product.$id, quantity };
  if (note) data.note = note;
  await tablesDB.createRow({
    databaseId: DATABASE_ID,
    tableId: HARVESTS_TABLE_ID,
    rowId: ID.unique(),
    data,
    permissions: [
      Permission.read(Role.user(userId)),
      Permission.update(Role.user(userId)),
      Permission.delete(Role.user(userId)),
    ],
  });
  return tablesDB.updateRow({
    databaseId: DATABASE_ID,
    tableId: PRODUCTS_TABLE_ID,
    rowId: product.$id,
    data: { stock: (product.stock || 0) + quantity },
  });
}

export async function listHarvests(productId) {
  const res = await tablesDB.listRows({
    databaseId: DATABASE_ID,
    tableId: HARVESTS_TABLE_ID,
    queries: [Query.equal('productId', productId), Query.orderDesc('$createdAt'), Query.limit(30)],
  });
  return res.rows;
}

export async function recordSale(userId, product, { buyer, quantity, price }) {
  const stock = product.stock || 0;
  if (quantity > stock) throw new Error('NOT_ENOUGH_STOCK');
  const data = {
    userId,
    productId: product.$id,
    productName: product.name,
    unit: product.unit,
    quantity,
    price,
    total: Math.round(quantity * price * 100) / 100,
  };
  if (buyer) data.buyer = buyer;
  await tablesDB.createRow({
    databaseId: DATABASE_ID,
    tableId: SALES_TABLE_ID,
    rowId: ID.unique(),
    data,
    permissions: [
      Permission.read(Role.user(userId)),
      Permission.update(Role.user(userId)),
      Permission.delete(Role.user(userId)),
    ],
  });
  return tablesDB.updateRow({
    databaseId: DATABASE_ID,
    tableId: PRODUCTS_TABLE_ID,
    rowId: product.$id,
    data: { stock: stock - quantity },
  });
}

export async function listSales(userId) {
  const res = await tablesDB.listRows({
    databaseId: DATABASE_ID,
    tableId: SALES_TABLE_ID,
    queries: [Query.equal('userId', userId), Query.orderDesc('$createdAt'), Query.limit(100)],
  });
  return res.rows;
}

export async function deleteSale(sale) {
  await tablesDB.deleteRow({ databaseId: DATABASE_ID, tableId: SALES_TABLE_ID, rowId: sale.$id });
  try {
    const p = await getProduct(sale.productId);
    await tablesDB.updateRow({
      databaseId: DATABASE_ID,
      tableId: PRODUCTS_TABLE_ID,
      rowId: p.$id,
      data: { stock: (p.stock || 0) + sale.quantity },
    });
  } catch (e) {}
}

export async function updateSale(sale, { buyer, quantity, price }) {
  let product = null;
  try {
    product = await getProduct(sale.productId);
  } catch (e) {}
  const delta = quantity - sale.quantity;
  if (product && delta > (product.stock || 0)) {
    throw new Error('NOT_ENOUGH_STOCK:' + (product.stock || 0));
  }
  await tablesDB.updateRow({
    databaseId: DATABASE_ID,
    tableId: SALES_TABLE_ID,
    rowId: sale.$id,
    data: { buyer, quantity, price, total: Math.round(quantity * price * 100) / 100 },
  });
  if (product && delta !== 0) {
    await tablesDB.updateRow({
      databaseId: DATABASE_ID,
      tableId: PRODUCTS_TABLE_ID,
      rowId: product.$id,
      data: { stock: (product.stock || 0) - delta },
    });
  }
}