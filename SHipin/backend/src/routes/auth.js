const router = require('express').Router();
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { db, getNextId } = require('../config');
const { verifyToken } = require('../middleware/auth');

const JWT_SECRET = process.env.JWT_SECRET || 'default-secret-key-change-in-production';
const JWT_EXPIRES_IN = '7d';

router.post('/register', (req, res) => {
  try {
    const { username, email, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({
        code: 400,
        message: '用户名和密码不能为空'
      });
    }

    let existingUser = db.get('users').find({ username }).value();
    if (existingUser) {
      return res.status(400).json({
        code: 400,
        message: '用户名已存在'
      });
    }

    if (email) {
      const existingEmail = db.get('users').find({ email }).value();
      if (existingEmail) {
        return res.status(400).json({
          code: 400,
          message: '邮箱已被使用'
        });
      }
    }

    const hashedPassword = bcrypt.hashSync(password, 10);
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

    db.get('users').push(newUser).write();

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

router.post('/login', (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({
        code: 400,
        message: '用户名和密码不能为空'
      });
    }

    const user = db.get('users').find({ username }).value();

    if (!user) {
      return res.status(401).json({
        code: 401,
        message: '用户名或密码错误'
      });
    }

    const isPasswordValid = bcrypt.compareSync(password, user.password);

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

router.get('/profile', verifyToken, (req, res) => {
  try {
    const user = db.get('users').find({ id: req.userId }).value();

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

router.put('/profile', verifyToken, (req, res) => {
  try {
    const { email, avatar, password } = req.body;
    
    const user = db.get('users').find({ id: req.userId }).value();
    
    if (!user) {
      return res.status(404).json({
        code: 404,
        message: '用户不存在'
      });
    }

    const updateData = {};
    if (email !== undefined) updateData.email = email;
    if (avatar !== undefined) updateData.avatar = avatar;
    if (password) {
      updateData.password = bcrypt.hashSync(password, 10);
    }
    updateData.updatedAt = new Date().toISOString();

    db.get('users')
      .find({ id: req.userId })
      .assign(updateData)
      .write();

    const updatedUser = db.get('users').find({ id: req.userId }).value();
    const { password: _, ...userWithoutPassword } = updatedUser;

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

router.post('/refresh', verifyToken, (req, res) => {
  try {
    const user = db.get('users').find({ id: req.userId }).value();
    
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
