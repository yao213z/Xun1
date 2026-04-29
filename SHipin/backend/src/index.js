const router = require('express').Router();
const { verifyToken } = require('../middleware/auth');
const PlayHistory = require('../models/PlayHistory');
const Video = require('../models/Video');

router.get('/', verifyToken, async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const options = {
      page: parseInt(page),
      limit: parseInt(limit),
      sort: { updatedAt: -1 },
      populate: {
        path: 'videoId',
        select: 'title cover status currentEpisode totalEpisodes'
      }
    };

    const histories = await PlayHistory.paginate({ userId: req.userId }, options);
    
    res.json({
      code: 200,
      data: {
        histories: histories.docs,
        pagination: {
          page: histories.page,
          totalPages: histories.totalPages,
          total: histories.totalDocs
        }
      }
    });
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message });
  }
});

router.post('/', verifyToken, async (req, res) => {
  try {
    const { videoId, episode, progress = 0 } = req.body;

    const video = await Video.findById(videoId);
    if (!video) {
      return res.status(404).json({ code: 404, message: '视频不存在' });
    }

    let history = await PlayHistory.findOne({
      userId: req.userId,
      videoId
    });

    if (history) {
      history.episode = episode;
      history.progress = progress;
    } else {
      history = new PlayHistory({
        userId: req.userId,
        videoId,
        episode,
        progress
      });
    }

    await history.save();

    res.json({
      code: 200,
      data: { history }
    });
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message });
  }
});

router.get('/:videoId', verifyToken, async (req, res) => {
  try {
    const { videoId } = req.params;

    const history = await PlayHistory.findOne({
      userId: req.userId,
      videoId
    });

    res.json({
      code: 200,
      data: { history }
    });
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message });
  }
});

router.delete('/:videoId', verifyToken, async (req, res) => {
  try {
    const { videoId } = req.params;

    await PlayHistory.findOneAndDelete({
      userId: req.userId,
      videoId
    });

    res.json({
      code: 200,
      message: '删除成功'
    });
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message });
  }
});

module.exports = router;
