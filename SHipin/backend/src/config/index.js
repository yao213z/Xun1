const { Low, JSONFile } = require('lowdb');
const path = require('path');
const fs = require('fs');

const dataDir = path.join(__dirname, '../../data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbFile = path.join(dataDir, 'database.json');
const adapter = new JSONFile(dbFile);
const db = new Low(adapter);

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

async function initDatabase() {
  await db.read();
  
  if (!db.data) {
    db.data = defaultData;
    await db.write();
    console.log('✓ Database initialized with default data');
  } else {
    if (!db.data.videos) db.data.videos = [];
    if (!db.data.categories) db.data.categories = defaultData.categories;
    if (!db.data.users) db.data.users = [];
    if (!db.data.playHistories) db.data.playHistories = [];
    if (!db.data.nextIds) db.data.nextIds = defaultData.nextIds;
    await db.write();
    console.log('✓ Database loaded');
  }
}

async function saveDatabase() {
  await db.write();
}

function getNextId(collection) {
  const id = db.data.nextIds[collection];
  db.data.nextIds[collection]++;
  return id;
}

module.exports = {
  db,
  initDatabase,
  saveDatabase,
  getNextId
};
