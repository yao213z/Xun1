const fs = require('fs');
const path = require('path');

const dataDir = path.join(__dirname, '../../data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbFile = path.join(dataDir, 'database.json');

const defaultData = {
  videos: [],
  categories: [
    { id: 1, name: '日漫', type: 'type', sort: 1, isActive: true, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
    { id: 2, name: '国漫', type: 'type', sort: 2, isActive: true, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
    { id: 3, name: '番剧', type: 'type', sort: 3, isActive: true, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
    { id: 4, name: '剧场版', type: 'type', sort: 4, isActive: true, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
    { id: 5, name: 'OVA', type: 'type', sort: 5, isActive: true, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
    { id: 6, name: '影视杂项', type: 'type', sort: 6, isActive: true, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
    { id: 7, name: '恋爱', type: 'category', sort: 1, isActive: true, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
    { id: 8, name: '战斗', type: 'category', sort: 2, isActive: true, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
    { id: 9, name: '搞笑', type: 'category', sort: 3, isActive: true, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
    { id: 10, name: '科幻', type: 'category', sort: 4, isActive: true, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
    { id: 11, name: '奇幻', type: 'category', sort: 5, isActive: true, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
    { id: 12, name: '校园', type: 'category', sort: 6, isActive: true, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
    { id: 13, name: '热血', type: 'category', sort: 7, isActive: true, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
    { id: 14, name: '悬疑', type: 'category', sort: 8, isActive: true, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
    { id: 15, name: '恐怖', type: 'category', sort: 9, isActive: true, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
    { id: 16, name: '治愈', type: 'category', sort: 10, isActive: true, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
    { id: 17, name: '日本', type: 'area', sort: 1, isActive: true, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
    { id: 18, name: '中国', type: 'area', sort: 2, isActive: true, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
    { id: 19, name: '欧美', type: 'area', sort: 3, isActive: true, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
    { id: 20, name: '韩国', type: 'area', sort: 4, isActive: true, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
    { id: 21, name: '连载中', type: 'status', sort: 1, isActive: true, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
    { id: 22, name: '已完结', type: 'status', sort: 2, isActive: true, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }
  ],
  users: [],
  playHistories: [],
  nextIds: {
    videos: 1,
    categories: 23,
    users: 1,
    playHistories: 1
  }
};

let dbData = null;

function loadDatabase() {
  try {
    if (fs.existsSync(dbFile)) {
      const data = fs.readFileSync(dbFile, 'utf8');
      dbData = JSON.parse(data);
    } else {
      dbData = JSON.parse(JSON.stringify(defaultData));
      saveDatabase();
    }
  } catch (error) {
    console.error('Error loading database:', error);
    dbData = JSON.parse(JSON.stringify(defaultData));
  }
}

function saveDatabase() {
  try {
    fs.writeFileSync(dbFile, JSON.stringify(dbData, null, 2), 'utf8');
  } catch (error) {
    console.error('Error saving database:', error);
  }
}

function initDatabase() {
  loadDatabase();
  
  if (!dbData.videos) dbData.videos = [];
  if (!dbData.categories || dbData.categories.length === 0) {
    dbData.categories = defaultData.categories;
  }
  if (!dbData.users) dbData.users = [];
  if (!dbData.playHistories) dbData.playHistories = [];
  if (!dbData.nextIds) dbData.nextIds = defaultData.nextIds;
  
  saveDatabase();
  console.log('✓ Database initialized/loaded');
}

function getNextId(collection) {
  const id = dbData.nextIds[collection];
  dbData.nextIds[collection]++;
  saveDatabase();
  return id;
}

function get(collection) {
  return {
    value: () => dbData[collection] || [],
    find: (query) => ({
      value: () => {
        const items = dbData[collection] || [];
        return items.find(item => {
          for (const key in query) {
            if (item[key] !== query[key]) return false;
          }
          return true;
        });
      },
      assign: (updates) => {
        const items = dbData[collection] || [];
        const index = items.findIndex(item => {
          for (const key in query) {
            if (item[key] !== query[key]) return false;
          }
          return true;
        });
        if (index !== -1) {
          dbData[collection][index] = { ...items[index], ...updates };
        }
        return { write: saveDatabase };
      }
    }),
    push: (item) => {
      if (!dbData[collection]) dbData[collection] = [];
      dbData[collection].push(item);
      return { write: saveDatabase };
    },
    remove: (query) => {
      if (!dbData[collection]) return { write: () => {} };
      dbData[collection] = dbData[collection].filter(item => {
        for (const key in query) {
          if (item[key] === query[key]) return false;
        }
        return true;
      });
      return { write: saveDatabase };
    }
  };
}

function set(collection, value) {
  dbData[collection] = value;
  return { write: saveDatabase };
}

const db = {
  get,
  set
};

module.exports = {
  db,
  initDatabase,
  saveDatabase,
  getNextId
};
