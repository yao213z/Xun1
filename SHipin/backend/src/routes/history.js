const router = require('express').Router();
const { verifyToken } = require('../middleware/auth');
const { db, saveDatabase, getNextId } = require('../config');

router.get('/', verifyToken, async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    
    await db.read();
    
    let histories = db.data.playHistories
      .filter(h => h.userId === req.userId)
      .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const total = histories.length;
    const totalPages = Math.ceil(total / limitNum);
    const offset = (pageNum - 1) * limitNum;
    const paginatedHistories = histories.slice(offset, offset + limitNum);

    const historiesWithVideos = paginatedHistories.map(h => {
      const video = db.data.videos.find(v => v.id === h.videoId);
      return {
        ...h,
        Video: video ? {
          id: video.id,
          title: video.title,
          cover: video.cover,
          status: video.status,
          currentEpisode: video.currentEpisode,
          totalEpisodes: video.totalEpisodes
        } : null
      };
    });

    res.json({
      code: 200,
      data: {
        histories: historiesWithVideos,
        pagination: {
          page: pageNum,
          totalPages,
          total
        }
      }
    });
  } catch (error) {
    console.error('Error fetching history:', error);
    res.status(500).json({ code: 500, message: error.message });
  }
});

router.post('/', verifyToken, async (req, res) => {
  try {
    const { videoId, episode, progress = 0 } = req.body;

    await db.read();
    
    const video = db.data.videos.find(v => v.id === videoId);
    if (!video) {
      return res.status(404).json({ code: 404, message: '视频不存在' });
    }

    let history = db.data.playHistories.find(h => 
      h.userId === req.userId && h.videoId === videoId
    );

    if (history) {
      history.episode = episode;
      history.progress = progress;
      history.watchedAt = new Date().toISOString();
      history.updatedAt = new Date().toISOString();
    } else {
      history = {
        id: getNextId('playHistories'),
        userId: req.userId,
        videoId,
        episode,
        progress,
        watchedAt: new Date().toISOString(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      db.data.playHistories.push(history);
    }

    await saveDatabase();

    res.json({
      code: 200,
      data: { history }
    });
  } catch (error) {
    console.error('Error updating history:', error);
    res.status(500).json({ code: 500, message: error.message });
  }
});

router.get('/:videoId', verifyToken, async (req, res) => {
  try {
    const { videoId } = req.params;
    const videoIdNum = parseInt(videoId);

    await db.read();
    const history = db.data.playHistories.find(h => 
      h.userId === req.userId && h.videoId === videoIdNum
    );

    res.json({
      code: 200,
      data: { history: history || null }
    });
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message });
  }
});

router.delete('/:videoId', verifyToken, async (req, res) => {
  try {
    const { videoId } = req.params;
    const videoIdNum = parseInt(videoId);

    await db.read();
    const index = db.data.playHistories.findIndex(h => 
      h.userId === req.userId && h.videoId === videoIdNum
    );

    if (index !== -1) {
      db.data.playHistories.splice(index, 1);
      await saveDatabase();
    }

    res.json({
      code: 200,
      message: '删除成功'
    });
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message });
  }
});

router.delete('/', verifyToken, async (req, res) => {
  try {
    await db.read();
    db.data.playHistories = db.data.playHistories.filter(h => h.userId !== req.userId);
    await saveDatabase();

    res.json({
      code: 200,
      message: '已清空所有历史记录'
    });
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message });
  }
});

module.exports = router;
