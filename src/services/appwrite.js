import { Client, Account, Databases, Storage, TablesDB } from 'react-native-appwrite';

const client = new Client()
  .setEndpoint('https://sgp.cloud.appwrite.io/v1')
  .setProject('6b0782ef002a1f6c40e9')
  .setPlatform('com.chamnab.khmerfarm');

export const account = new Account(client);
export const databases = new Databases(client);
export const storage = new Storage(client);
export const tablesDB = new TablesDB(client);

export const DATABASE_ID = '6b079f0d001fdff39d04';
export const PRODUCTS_TABLE_ID = '6b079f910018ddc57057';
export const PHOTOS_BUCKET_ID = '6b0d4959000a30e50248';
export const ENDPOINT = 'https://sgp.cloud.appwrite.io/v1';
export const PROJECT_ID = '6b0782ef002a1f6c40e9';
export const HARVESTS_TABLE_ID = '6b0e46620004f78e65cc';
export const SALES_TABLE_ID = '6b0e4cc10007206abd61';