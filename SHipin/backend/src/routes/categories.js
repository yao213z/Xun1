const router = require('express').Router();
const { db, saveDatabase, getNextId } = require('../config');

router.get('/', async (req, res) => {
  try {
    const { type } = req.query;
    
    await db.read();
    let categories = [...db.data.categories];

    if (type) {
      categories = categories.filter(c => c.type === type);
    }

    categories.sort((a, b) => a.sort - b.sort);

    const groupedCategories = {};
    categories.forEach(cat => {
      if (!groupedCategories[cat.type]) {
        groupedCategories[cat.type] = [];
      }
      groupedCategories[cat.type].push(cat);
    });

    res.json({
      code: 200,
      data: { 
        categories,
        grouped: groupedCategories
      }
    });
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message });
  }
});

router.get('/types', async (req, res) => {
  try {
    await db.read();
    const categories = db.data.categories
      .filter(c => c.type === 'type')
      .sort((a, b) => a.sort - b.sort);

    res.json({
      code: 200,
      data: { categories }
    });
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message });
  }
});

router.get('/years', async (req, res) => {
  try {
    const currentYear = new Date().getFullYear();
    const years = [];
    
    for (let year = currentYear; year >= 1990; year--) {
      years.push({
        id: currentYear - year + 1,
        name: year.toString(),
        type: 'year',
        sort: currentYear - year
      });
    }

    res.json({
      code: 200,
      data: { categories: years }
    });
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const { name, type, sort } = req.body;

    await db.read();
    
    const existing = db.data.categories.find(c => c.name === name && c.type === type);
    if (existing) {
      return res.json({
        code: 200,
        data: { category: existing, created: false }
      });
    }

    const newCategory = {
      id: getNextId('categories'),
      name,
      type,
      sort: sort || 0,
      isActive: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    db.data.categories.push(newCategory);
    await saveDatabase();

    res.json({
      code: 200,
      data: { category: newCategory, created: true }
    });
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const categoryId = parseInt(id);
    const { name, type, sort, isActive } = req.body;

    await db.read();
    const category = db.data.categories.find(c => c.id === categoryId);
    
    if (!category) {
      return res.status(404).json({ code: 404, message: '分类不存在' });
    }

    Object.assign(category, {
      name: name !== undefined ? name : category.name,
      type: type !== undefined ? type : category.type,
      sort: sort !== undefined ? sort : category.sort,
      isActive: isActive !== undefined ? isActive : category.isActive,
      updatedAt: new Date().toISOString()
    });
    
    await saveDatabase();

    res.json({
      code: 200,
      data: { category }
    });
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const categoryId = parseInt(id);

    await db.read();
    const index = db.data.categories.findIndex(c => c.id === categoryId);
    
    if (index === -1) {
      return res.status(404).json({ code: 404, message: '分类不存在' });
    }

    db.data.categories.splice(index, 1);
    await saveDatabase();

    res.json({
      code: 200,
      message: '删除成功'
    });
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message });
  }
});

module.exports = router;
