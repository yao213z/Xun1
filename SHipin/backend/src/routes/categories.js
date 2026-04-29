const router = require('express').Router();
const { db, getNextId } = require('../config');

router.get('/', (req, res) => {
  try {
    const { type } = req.query;
    
    let categories = db.get('categories').value() || [];

    if (type) {
      categories = categories.filter(c => c.type === type);
    }

    categories.sort((a, b) => (a.sort || 0) - (b.sort || 0));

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

router.get('/types', (req, res) => {
  try {
    let categories = db.get('categories').value() || [];
    categories = categories
      .filter(c => c.type === 'type')
      .sort((a, b) => (a.sort || 0) - (b.sort || 0));

    res.json({
      code: 200,
      data: { categories }
    });
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message });
  }
});

router.get('/years', (req, res) => {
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

router.post('/', (req, res) => {
  try {
    const { name, type, sort } = req.body;

    let existing = db.get('categories').find({ name, type }).value();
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

    db.get('categories').push(newCategory).write();

    res.json({
      code: 200,
      data: { category: newCategory, created: true }
    });
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message });
  }
});

router.put('/:id', (req, res) => {
  try {
    const { id } = req.params;
    const categoryId = parseInt(id);
    const { name, type, sort, isActive } = req.body;

    const category = db.get('categories').find({ id: categoryId }).value();
    
    if (!category) {
      return res.status(404).json({ code: 404, message: '分类不存在' });
    }

    db.get('categories')
      .find({ id: categoryId })
      .assign({
        name: name !== undefined ? name : category.name,
        type: type !== undefined ? type : category.type,
        sort: sort !== undefined ? sort : category.sort,
        isActive: isActive !== undefined ? isActive : category.isActive,
        updatedAt: new Date().toISOString()
      })
      .write();

    const updatedCategory = db.get('categories').find({ id: categoryId }).value();

    res.json({
      code: 200,
      data: { category: updatedCategory }
    });
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message });
  }
});

router.delete('/:id', (req, res) => {
  try {
    const { id } = req.params;
    const categoryId = parseInt(id);

    const category = db.get('categories').find({ id: categoryId }).value();
    
    if (!category) {
      return res.status(404).json({ code: 404, message: '分类不存在' });
    }

    db.get('categories').remove({ id: categoryId }).write();

    res.json({
      code: 200,
      message: '删除成功'
    });
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message });
  }
});

module.exports = router;
