const router = require('express').Router();
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { db, saveDatabase, getNextId } = require('../config');
const { verifyToken } = require('../middleware/auth');

const JWT_SECRET = process.env.JWT_SECRET || 'default-secret-key-change-in-production';
const JWT_EXPIRES_IN = '7d';

router.post('/register', async (req, res) => {
  try {
    const { username, email, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({
        code: 400,
        message: '用户名和密码不能为空'
      });
    }

    await db.read();
    
    const existingUser = db.data.users.find(u => u.username === username);
    if (existingUser) {
      return res.status(400).json({
        code: 400,
        message: '用户名已存在'
      });
    }

    if (email) {
      const existingEmail = db.data.users.find(u => u.email === email);
      if (existingEmail) {
        return res.status(400).json({
          code: 400,
          message: '邮箱已被使用'
        });
      }
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = {
      id: getNextId('users'),
      username,
      email: email || null,
      password: hashedPassword,
      avatar: null,
      role: 'user',
      isActive: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    db.data.users.push(newUser);
    await saveDatabase();

    const token = jwt.sign(
      { userId: newUser.id, username: newUser.username },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );

    const { password: _, ...userWithoutPassword } = newUser;

    res.json({
      code: 200,
      data: {
        user: userWithoutPassword,
        token
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({
      code: 500,
      message: error.message || '注册失败'
    });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({
        code: 400,
        message: '用户名和密码不能为空'
      });
    }

    await db.read();
    const user = db.data.users.find(u => u.username === username);

    if (!user) {
      return res.status(401).json({
        code: 401,
        message: '用户名或密码错误'
      });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return res.status(401).json({
        code: 401,
        message: '用户名或密码错误'
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        code: 403,
        message: '账户已被禁用'
      });
    }

    const token = jwt.sign(
      { userId: user.id, username: user.username },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );

    const { password: _, ...userWithoutPassword } = user;

    res.json({
      code: 200,
      data: {
        user: userWithoutPassword,
        token
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      code: 500,
      message: error.message || '登录失败'
    });
  }
});

router.get('/profile', verifyToken, async (req, res) => {
  try {
    await db.read();
    const user = db.data.users.find(u => u.id === req.userId);

    if (!user) {
      return res.status(404).json({
        code: 404,
        message: '用户不存在'
      });
    }

    const { password: _, ...userWithoutPassword } = user;

    res.json({
      code: 200,
      data: { user: userWithoutPassword }
    });
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: error.message
    });
  }
});

router.put('/profile', verifyToken, async (req, res) => {
  try {
    const { email, avatar, password } = req.body;
    
    await db.read();
    const user = db.data.users.find(u => u.id === req.userId);
    
    if (!user) {
      return res.status(404).json({
        code: 404,
        message: '用户不存在'
      });
    }

    if (email !== undefined) user.email = email;
    if (avatar !== undefined) user.avatar = avatar;
    if (password) {
      user.password = await bcrypt.hash(password, 10);
    }
    user.updatedAt = new Date().toISOString();

    await saveDatabase();

    const { password: _, ...userWithoutPassword } = user;

    res.json({
      code: 200,
      data: { user: userWithoutPassword }
    });
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: error.message
    });
  }
});

router.post('/refresh', verifyToken, async (req, res) => {
  try {
    await db.read();
    const user = db.data.users.find(u => u.id === req.userId);
    
    if (!user) {
      return res.status(404).json({
        code: 404,
        message: '用户不存在'
      });
    }

    const token = jwt.sign(
      { userId: user.id, username: user.username },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );

    res.json({
      code: 200,
      data: { token }
    });
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: error.message
    });
  }
});

module.exports = router;
