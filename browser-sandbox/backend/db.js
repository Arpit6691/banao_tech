const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');

const JSON_DB_PATH = path.join(__dirname, 'projects_db.json');

// Memory storage for fallback if file system fails
let memoryDb = { projects: [] };

// Initialize local JSON DB if it doesn't exist
const initLocalDb = () => {
  if (!fs.existsSync(JSON_DB_PATH)) {
    try {
      fs.writeFileSync(JSON_DB_PATH, JSON.stringify({ projects: [] }, null, 2));
      console.log('Created local JSON fallback database at:', JSON_DB_PATH);
    } catch (err) {
      console.error('Failed to create local JSON file database, using in-memory storage.', err);
    }
  } else {
    try {
      const data = fs.readFileSync(JSON_DB_PATH, 'utf8');
      memoryDb = JSON.parse(data);
      console.log('Loaded local JSON fallback database. Total projects:', memoryDb.projects.length);
    } catch (err) {
      console.error('Failed to read local JSON database, using in-memory storage.', err);
    }
  }
};

const getLocalDb = () => {
  try {
    if (fs.existsSync(JSON_DB_PATH)) {
      const data = fs.readFileSync(JSON_DB_PATH, 'utf8');
      memoryDb = JSON.parse(data);
    }
  } catch (err) {
    console.error('Error reading JSON DB file, using memory cache:', err);
  }
  return memoryDb;
};

const saveLocalDb = (data) => {
  memoryDb = data;
  try {
    fs.writeFileSync(JSON_DB_PATH, JSON.stringify(data, null, 2));
  } catch (err) {
    console.error('Error writing to JSON DB file:', err);
  }
};

let isConnectedToMongo = false;

const connectDB = async () => {
  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri) {
    console.log('No MONGODB_URI found in environment. Initializing local JSON fallback database...');
    initLocalDb();
    return false;
  }

  try {
    await mongoose.connect(mongoUri);
    console.log('MongoDB connected successfully!');
    isConnectedToMongo = true;
    return true;
  } catch (err) {
    console.error('MongoDB connection error:', err.message);
    console.log('Falling back to local JSON database...');
    initLocalDb();
    return false;
  }
};

module.exports = {
  connectDB,
  isConnected: () => isConnectedToMongo,
  getLocalDb,
  saveLocalDb
};
