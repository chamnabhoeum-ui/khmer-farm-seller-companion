# Khmer Farm Seller Companion

A mobile app for Cambodian farmers and small sellers to list produce, track harvests and stock, record sales, and share a product card with buyers on Telegram or Facebook. Works in Khmer and English, with dark mode.

Individual final project for ICT 304 by Hoeum Chamnab (ID 2023513).

## Features

- Sign up, log in, log out; profile photo, phone and Telegram username
- Products: add with category, unit, price, description, photo (camera or gallery) and GPS place; list, detail, swipe-left to delete
- Harvest log: adding a harvest raises stock
- Sales: record, edit and delete sales; stock is corrected automatically; income this month and all time
- Low-stock local notification (5 units or fewer)
- Share card: up to 4 photos, preview, share picture plus map link
- Settings: Khmer/English, dark mode, notifications on/off

## Tech stack

Expo SDK 58, React Native (JavaScript), React Navigation, Context API, AsyncStorage, Appwrite Cloud (Auth, TablesDB, Storage), expo-image-picker, expo-location, expo-notifications, expo-sharing, react-native-view-shot.

## Setup

Requirements: Node.js 20+, npm, the **Expo Go** app on your phone (same Wi-Fi as your computer).

```bash
git clone https://github.com/chamnabhoeum-ui/khmer-farm-seller-companion.git
cd khmer-farm-seller-companion
npm install
npx expo start
```

Scan the QR code with Expo Go (iPhone: Camera app; Android: inside Expo Go).

## Appwrite configuration

Create a project on Appwrite Cloud (Singapore) and add a Web/React Native platform. Put your values in `src/services/appwrite.js`:

- `ENDPOINT` (e.g. `https://sgp.cloud.appwrite.io/v1`), `PROJECT_ID`
- `DATABASE_ID`, `PRODUCTS_TABLE_ID`, `HARVESTS_TABLE_ID`, `SALES_TABLE_ID`, `PHOTOS_BUCKET_ID`

**Tables** (each table: Row security ON, Users role with **Create** permission):

| Table | Columns |
| --- | --- |
| products | userId, name, category, unit, price, photoId, latitude, longitude, description (varchar 300), place (varchar 120), stock (float, default 0) |
| harvests | userId, productId, quantity, note |
| sales | userId, productId, productName, unit, buyer, quantity, price, total |

**Storage:** bucket `product-photos` with Users role Create/Read; file security on.

Each row is created with read/update/delete permission for its owner only.

## Project structure

```
App.js
src/
  components/   reusable UI (cards, buttons, swipe-to-delete)
  constants/    theme colors
  hooks/        Auth, Language and Theme contexts
  i18n/         English and Khmer translations
  navigation/   tabs and stacks
  screens/      auth, products, sales, profile
  services/     appwrite, products, notifications
```

## Demo flow

Sign up → add product (camera + GPS) → add harvest → record sale → low-stock notification → share card preview and share → edit/delete a sale → switch language and dark mode.
