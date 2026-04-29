const router = require('express').Router();
const { verifyToken } = require('../middleware/auth');
const { db, getNextId } = require('../config');

router.get('/', verifyToken, (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    
    let histories = db.get('playHistories').value() || [];
    histories = histories
      .filter(h => h.userId === req.userId)
      .sort((a, b) => new Date(b.updatedAt || 0) - new Date(a.updatedAt || 0));

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const total = histories.length;
    const totalPages = Math.ceil(total / limitNum);
    const offset = (pageNum - 1) * limitNum;
    const paginatedHistories = histories.slice(offset, offset + limitNum);

    const videos = db.get('videos').value() || [];
    const historiesWithVideos = paginatedHistories.map(h => {
      const video = videos.find(v => v.id === h.videoId);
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

router.post('/', verifyToken, (req, res) => {
  try {
    const { videoId, episode, progress = 0 } = req.body;
    const videoIdNum = parseInt(videoId);

    const video = db.get('videos').find({ id: videoIdNum }).value();
    if (!video) {
      return res.status(404).json({ code: 404, message: '视频不存在' });
    }

    let history = db.get('playHistories').find({ 
      userId: req.userId, 
      videoId: videoIdNum 
    }).value();

    if (history) {
      db.get('playHistories')
        .find({ userId: req.userId, videoId: videoIdNum })
        .assign({
          episode,
          progress,
          watchedAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        })
        .write();
      
      history = db.get('playHistories').find({ userId: req.userId, videoId: videoIdNum }).value();
    } else {
      history = {
        id: getNextId('playHistories'),
        userId: req.userId,
        videoId: videoIdNum,
        episode,
        progress,
        watchedAt: new Date().toISOString(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      db.get('playHistories').push(history).write();
    }

    res.json({
      code: 200,
      data: { history }
    });
  } catch (error) {
    console.error('Error updating history:', error);
    res.status(500).json({ code: 500, message: error.message });
  }
});

router.get('/:videoId', verifyToken, (req, res) => {
  try {
    const { videoId } = req.params;
    const videoIdNum = parseInt(videoId);

    const history = db.get('playHistories').find({ 
      userId: req.userId, 
      videoId: videoIdNum 
    }).value();

    res.json({
      code: 200,
      data: { history: history || null }
    });
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message });
  }
});

router.delete('/:videoId', verifyToken, (req, res) => {
  try {
    const { videoId } = req.params;
    const videoIdNum = parseInt(videoId);

    const history = db.get('playHistories').find({ 
      userId: req.userId, 
      videoId: videoIdNum 
    }).value();

    if (history) {
      db.get('playHistories').remove({ userId: req.userId, videoId: videoIdNum }).write();
    }

    res.json({
      code: 200,
      message: '删除成功'
    });
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message });
  }
});

router.delete('/', verifyToken, (req, res) => {
  try {
    const histories = db.get('playHistories').value() || [];
    const filteredHistories = histories.filter(h => h.userId !== req.userId);
    db.set('playHistories', filteredHistories).write();

    res.json({
      code: 200,
      message: '已清空所有历史记录'
    });
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message });
  }
});

module.exports = router;
