require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const { initDatabase } = require('./config');

const videosRouter = require('./routes/videos');
const categoriesRouter = require('./routes/categories');
const authRouter = require('./routes/auth');
const historyRouter = require('./routes/history');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(helmet({
  contentSecurityPolicy: false,
  crossOriginEmbedderPolicy: false
}));

app.use(cors({
  origin: process.env.NODE_ENV === 'production' 
    ? process.env.FRONTEND_URL 
    : ['http://localhost:5173', 'http://127.0.0.1:5173'],
  credentials: true
}));

app.use(morgan('combined'));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

app.use('/api/videos', videosRouter);
app.use('/api/categories', categoriesRouter);
app.use('/api/auth', authRouter);
app.use('/api/history', historyRouter);

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    database: 'lowdb (JSON file)'
  });
});

app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(err.status || 500).json({
    code: err.status || 500,
    message: err.message || 'Internal Server Error'
  });
});

async function startServer() {
  try {
    await initDatabase();
    
    app.listen(PORT, () => {
      console.log(`
╔════════════════════════════════════════════════════════════╗
║           二次元动漫影视站 - 后端服务已启动                   ║
╠════════════════════════════════════════════════════════════╣
║  服务地址: http://localhost:${PORT}                          ║
║  数据库: LowDB (JSON File)                                   ║
║  环境: ${process.env.NODE_ENV || 'development'}             ║
╠════════════════════════════════════════════════════════════╣
║  API 接口:                                                    ║
║  - GET  /api/health            健康检查                       ║
║  - GET  /api/videos            视频列表                       ║
║  - GET  /api/videos/:id        视频详情                       ║
║  - GET  /api/categories        分类列表                       ║
║  - POST /api/auth/register     用户注册                       ║
║  - POST /api/auth/login        用户登录                       ║
╚════════════════════════════════════════════════════════════╝
      `);
    });
  } catch (error) {
    console.error('✗ Failed to start server:', error);
    process.exit(1);
  }
}

startServer();

module.exports = app;
