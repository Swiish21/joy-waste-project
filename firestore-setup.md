# Firestore Database Setup Guide for EcoCycle

## 🗄️ Database Structure

### Collections Overview

```
ecocycle-e07d2/
├── users/
├── collections/
├── recyclers/
├── notifications/
├── analytics/
└── system/
```

## 📋 Collection Schemas

### 1. Users Collection (`users/{userId}`)

```javascript
{
  name: string,
  email: string,
  userType: "household" | "company" | "collector" | "recycler",
  points: number,
  totalRecycled: number,
  totalCollections: number,
  profile: {
    phone: string,
    address: string,
    bio: string,
    avatar: string,
    preferences: {
      notifications: boolean,
      emailUpdates: boolean,
      smsUpdates: boolean
    }
  },
  achievements: array,
  badges: array,
  createdAt: timestamp,
  lastLogin: timestamp,
  isActive: boolean,
  updatedAt: timestamp
}
```

### 2. Collections Collection (`collections/{collectionId}`)

```javascript
{
  userId: string,
  wasteType: "general" | "recyclable" | "organic" | "hazardous",
  collectionDate: string,
  collectionTime: string,
  address: string,
  estimatedWeight: number,
  status: "pending" | "confirmed" | "in-progress" | "completed" | "cancelled",
  assignedCollector: string | null,
  collectorNotes: string,
  actualWeight: number | null,
  collectionImages: array,
  paymentStatus: "pending" | "paid" | "failed",
  paymentAmount: number,
  createdAt: timestamp,
  updatedAt: timestamp
}
```

### 3. Recyclers Collection (`recyclers/{recyclerId}`)

```javascript
{
  name: string,
  email: string,
  phone: string,
  address: string,
  wasteTypes: array, // ["plastics", "paper", "metal", "electronics", "glass"]
  location: {
    latitude: number,
    longitude: number
  },
  rating: number,
  totalCollections: number,
  isActive: boolean,
  createdAt: timestamp,
  updatedAt: timestamp
}
```

### 4. Notifications Collection (`notifications/{notificationId}`)

```javascript
{
  userId: string,
  title: string,
  message: string,
  type: "info" | "success" | "warning" | "error",
  isRead: boolean,
  createdAt: timestamp,
  expiresAt: timestamp | null
}
```

### 5. Analytics Collection (`analytics/{date}`)

```javascript
{
  date: string, // YYYY-MM-DD format
  totalCollections: number,
  totalWeight: number,
  wasteTypeBreakdown: {
    general: number,
    recyclable: number,
    organic: number,
    hazardous: number
  },
  userActivity: {
    newUsers: number,
    activeUsers: number,
    collectionsPerUser: number
  },
  environmentalImpact: {
    carbonSaved: number,
    treesSaved: number,
    waterSaved: number
  }
}
```

## 🔧 Firestore Security Rules

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users can read/write their own data
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Collections are readable by authenticated users, writable by owners
    match /collections/{collectionId} {
      allow read: if request.auth != null;
      allow create: if request.auth != null && request.auth.uid == resource.data.userId;
      allow update: if request.auth != null && 
        (request.auth.uid == resource.data.userId || 
         request.auth.uid == resource.data.assignedCollector);
    }
    
    // Recyclers are readable by all authenticated users
    match /recyclers/{recyclerId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && 
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.userType == 'recycler';
    }
    
    // Notifications are readable by the user they belong to
    match /notifications/{notificationId} {
      allow read, write: if request.auth != null && 
        request.auth.uid == resource.data.userId;
    }
    
    // Analytics are readable by all authenticated users
    match /analytics/{date} {
      allow read: if request.auth != null;
      allow write: if false; // Only server-side updates
    }
  }
}
```

## 📊 Required Indexes

### Composite Indexes for Collections

1. **Status and Date Query**
   - Collection: `collections`
   - Fields: `status` (Ascending), `createdAt` (Descending)

2. **User and Status Query**
   - Collection: `collections`
   - Fields: `userId` (Ascending), `status` (Ascending)

3. **Waste Type and Date Query**
   - Collection: `collections`
   - Fields: `wasteType` (Ascending), `createdAt` (Descending)

### Composite Indexes for Users

1. **User Type and Activity**
   - Collection: `users`
   - Fields: `userType` (Ascending), `isActive` (Ascending)

2. **Points Leaderboard**
   - Collection: `users`
   - Fields: `points` (Descending), `isActive` (Ascending)

## 🚀 Database Initialization Script

```javascript
// Initialize sample data
async function initializeDatabase() {
  // Create sample recyclers
  const sampleRecyclers = [
    {
      name: "GreenCycle Kenya",
      email: "info@greencycle.co.ke",
      phone: "+254 700 123 456",
      address: "Industrial Area, Nairobi",
      wasteTypes: ["plastics", "paper", "metal"],
      location: { latitude: -1.2921, longitude: 36.8219 },
      rating: 4.5,
      totalCollections: 150,
      isActive: true
    },
    {
      name: "EcoRecycle Hub",
      email: "contact@ecorecycle.co.ke",
      phone: "+254 700 789 012",
      address: "Westlands, Nairobi",
      wasteTypes: ["electronics", "glass"],
      location: { latitude: -1.2656, longitude: 36.8027 },
      rating: 4.2,
      totalCollections: 89,
      isActive: true
    }
  ];
  
  for (const recycler of sampleRecyclers) {
    await db.collection('recyclers').add({
      ...recycler,
      createdAt: firebase.firestore.FieldValue.serverTimestamp()
    });
  }
  
  console.log('Sample recyclers created successfully!');
}
```

## 📈 Performance Optimization

### 1. Pagination
```javascript
// Load collections with pagination
async function loadCollectionsPaginated(userId, lastDoc = null, limit = 10) {
  let query = db.collection('collections')
    .where('userId', '==', userId)
    .orderBy('createdAt', 'desc')
    .limit(limit);
  
  if (lastDoc) {
    query = query.startAfter(lastDoc);
  }
  
  const snapshot = await query.get();
  return {
    docs: snapshot.docs,
    lastDoc: snapshot.docs[snapshot.docs.length - 1]
  };
}
```

### 2. Caching Strategy
```javascript
// Cache frequently accessed data
const cache = new Map();

async function getCachedData(key, fetchFunction, ttl = 300000) { // 5 minutes
  if (cache.has(key)) {
    const { data, timestamp } = cache.get(key);
    if (Date.now() - timestamp < ttl) {
      return data;
    }
  }
  
  const data = await fetchFunction();
  cache.set(key, { data, timestamp: Date.now() });
  return data;
}
```

## 🔔 Real-time Updates

### 1. Collection Status Updates
```javascript
// Listen for collection updates
function listenToCollectionUpdates(userId) {
  return db.collection('collections')
    .where('userId', '==', userId)
    .onSnapshot((snapshot) => {
      snapshot.docChanges().forEach((change) => {
        if (change.type === 'modified') {
          const collection = change.doc.data();
          showToast(`Collection status updated: ${collection.status}`, 'info');
        }
      });
    });
}
```

### 2. Notification System
```javascript
// Send notification
async function sendNotification(userId, title, message, type = 'info') {
  await db.collection('notifications').add({
    userId,
    title,
    message,
    type,
    isRead: false,
    createdAt: firebase.firestore.FieldValue.serverTimestamp(),
    expiresAt: firebase.firestore.Timestamp.fromDate(
      new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days
    )
  });
}
```

## 📱 Mobile Optimization

### 1. Offline Support
```javascript
// Enable offline persistence
firebase.firestore().enablePersistence()
  .catch((err) => {
    if (err.code == 'failed-precondition') {
      console.log('Multiple tabs open, persistence can only be enabled in one tab at a time.');
    } else if (err.code == 'unimplemented') {
      console.log('The current browser does not support offline persistence.');
    }
  });
```

### 2. Data Compression
```javascript
// Compress large data before storing
function compressData(data) {
  return JSON.stringify(data);
}

function decompressData(compressedData) {
  return JSON.parse(compressedData);
}
```

## 🛡️ Data Validation

### 1. Input Validation
```javascript
function validateCollectionData(data) {
  const errors = [];
  
  if (!data.wasteType || !['general', 'recyclable', 'organic', 'hazardous'].includes(data.wasteType)) {
    errors.push('Invalid waste type');
  }
  
  if (!data.estimatedWeight || data.estimatedWeight < 1) {
    errors.push('Weight must be at least 1kg');
  }
  
  if (!data.collectionDate || new Date(data.collectionDate) < new Date()) {
    errors.push('Collection date must be in the future');
  }
  
  return errors;
}
```

## 📊 Analytics Queries

### 1. User Statistics
```javascript
async function getUserStats(userId) {
  const userDoc = await db.collection('users').doc(userId).get();
  const collectionsSnapshot = await db.collection('collections')
    .where('userId', '==', userId)
    .get();
  
  return {
    totalCollections: collectionsSnapshot.size,
    totalWeight: collectionsSnapshot.docs.reduce((sum, doc) => 
      sum + (doc.data().actualWeight || doc.data().estimatedWeight), 0),
    averageWeight: collectionsSnapshot.docs.reduce((sum, doc) => 
      sum + (doc.data().actualWeight || doc.data().estimatedWeight), 0) / collectionsSnapshot.size
  };
}
```

### 2. Platform Analytics
```javascript
async function getPlatformAnalytics() {
  const usersSnapshot = await db.collection('users').get();
  const collectionsSnapshot = await db.collection('collections').get();
  
  const userTypes = {};
  const wasteTypes = {};
  
  usersSnapshot.forEach(doc => {
    const userType = doc.data().userType;
    userTypes[userType] = (userTypes[userType] || 0) + 1;
  });
  
  collectionsSnapshot.forEach(doc => {
    const wasteType = doc.data().wasteType;
    wasteTypes[wasteType] = (wasteTypes[wasteType] || 0) + 1;
  });
  
  return {
    totalUsers: usersSnapshot.size,
    totalCollections: collectionsSnapshot.size,
    userTypeDistribution: userTypes,
    wasteTypeDistribution: wasteTypes
  };
}
```

## 🎯 Next Steps

1. **Deploy Security Rules**: Update your Firestore rules with the provided configuration
2. **Create Indexes**: Set up the required composite indexes for optimal performance
3. **Initialize Sample Data**: Run the initialization script to populate sample recyclers
4. **Test Real-time Features**: Implement and test the real-time update listeners
5. **Monitor Performance**: Use Firebase Console to monitor query performance and costs

Your EcoCycle platform now has a robust, scalable database structure ready for production! 🌱✨

