const router = require('express').Router();
const { db, getNextId } = require('../config');

router.get('/', (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 20, 
      keyword, 
      type, 
      category, 
      year, 
      area, 
      status,
      sort = 'new',
      includeEpisodes = false
    } = req.query;

    let videos = db.get('videos').value() || [];

    if (keyword) {
      const keywordLower = keyword.toLowerCase();
      videos = videos.filter(v => 
        (v.title && v.title.toLowerCase().includes(keywordLower)) ||
        (v.description && v.description.toLowerCase().includes(keywordLower)) ||
        (v.tags && v.tags.toLowerCase().includes(keywordLower))
      );
    }

    if (type) videos = videos.filter(v => v.type === type);
    if (category) videos = videos.filter(v => v.category === category);
    if (year) videos = videos.filter(v => v.year === parseInt(year));
    if (area) videos = videos.filter(v => v.area === area);
    if (status) videos = videos.filter(v => v.status === status);

    switch (sort) {
      case 'new':
        videos.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
        break;
      case 'update':
        videos.sort((a, b) => new Date(b.updatedAt || 0) - new Date(a.updatedAt || 0));
        break;
      case 'hot':
        videos.sort((a, b) => (b.viewCount || 0) - (a.viewCount || 0));
        break;
      case 'rating':
        videos.sort((a, b) => (b.rating || 0) - (a.rating || 0));
        break;
    }

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const total = videos.length;
    const totalPages = Math.ceil(total / limitNum);
    const offset = (pageNum - 1) * limitNum;
    const paginatedVideos = videos.slice(offset, offset + limitNum);

    const resultVideos = includeEpisodes 
      ? paginatedVideos 
      : paginatedVideos.map(({ episodes, ...rest }) => rest);

    res.json({
      code: 200,
      data: {
        videos: resultVideos,
        pagination: {
          page: pageNum,
          totalPages,
          total,
          limit: limitNum
        }
      }
    });
  } catch (error) {
    console.error('Error fetching videos:', error);
    res.status(500).json({ code: 500, message: error.message });
  }
});

router.get('/latest', (req, res) => {
  try {
    const { limit = 10 } = req.query;
    
    let videos = db.get('videos').value() || [];
    videos = videos
      .filter(v => v.status === 'ongoing')
      .sort((a, b) => new Date(b.updatedAt || 0) - new Date(a.updatedAt || 0))
      .slice(0, parseInt(limit))
      .map(({ episodes, ...rest }) => rest);

    res.json({
      code: 200,
      data: { videos }
    });
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message });
  }
});

router.get('/completed', (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    
    let videos = db.get('videos').value() || [];
    videos = videos.filter(v => v.status === 'completed');
    
    videos.sort((a, b) => new Date(b.updatedAt || 0) - new Date(a.updatedAt || 0));

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const total = videos.length;
    const totalPages = Math.ceil(total / limitNum);
    const offset = (pageNum - 1) * limitNum;
    const paginatedVideos = videos
      .slice(offset, offset + limitNum)
      .map(({ episodes, ...rest }) => rest);

    res.json({
      code: 200,
      data: {
        videos: paginatedVideos,
        pagination: {
          page: pageNum,
          totalPages,
          total
        }
      }
    });
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message });
  }
});

router.get('/popular', (req, res) => {
  try {
    const { limit = 10 } = req.query;
    
    let videos = db.get('videos').value() || [];
    videos = videos
      .sort((a, b) => (b.viewCount || 0) - (a.viewCount || 0))
      .slice(0, parseInt(limit))
      .map(({ episodes, ...rest }) => rest);

    res.json({
      code: 200,
      data: { videos }
    });
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message });
  }
});

router.get('/:id', (req, res) => {
  try {
    const { id } = req.params;
    const videoId = parseInt(id);

    const video = db.get('videos').find({ id: videoId }).value();
    
    if (!video) {
      return res.status(404).json({ code: 404, message: '视频不存在' });
    }

    db.get('videos')
      .find({ id: videoId })
      .assign({ 
        viewCount: (video.viewCount || 0) + 1,
        updatedAt: new Date().toISOString()
      })
      .write();

    const updatedVideo = db.get('videos').find({ id: videoId }).value();

    res.json({
      code: 200,
      data: { video: updatedVideo }
    });
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message });
  }
});

router.get('/:id/episodes', (req, res) => {
  try {
    const { id } = req.params;
    const videoId = parseInt(id);

    const video = db.get('videos').find({ id: videoId }).value();
    
    if (!video) {
      return res.status(404).json({ code: 404, message: '视频不存在' });
    }

    let episodes = [];
    if (video.episodes) {
      try {
        episodes = typeof video.episodes === 'string' 
          ? JSON.parse(video.episodes) 
          : video.episodes;
      } catch (e) {
        episodes = [];
      }
    }

    res.json({
      code: 200,
      data: { episodes }
    });
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message });
  }
});

router.post('/', (req, res) => {
  try {
    const videoData = req.body;
    
    let existingVideo = null;
    if (videoData.sourceId) {
      existingVideo = db.get('videos').find({ sourceId: videoData.sourceId }).value();
    }

    if (existingVideo) {
      db.get('videos')
        .find({ id: existingVideo.id })
        .assign({
          ...videoData,
          updatedAt: new Date().toISOString()
        })
        .write();
      
      const updatedVideo = db.get('videos').find({ id: existingVideo.id }).value();
      
      res.json({
        code: 200,
        data: { 
          video: updatedVideo, 
          created: false 
        }
      });
    } else {
      const newVideo = {
        id: getNextId('videos'),
        title: videoData.title || '',
        cover: videoData.cover || null,
        description: videoData.description || null,
        type: videoData.type || null,
        category: videoData.category || null,
        year: videoData.year || null,
        area: videoData.area || null,
        status: videoData.status || 'ongoing',
        currentEpisode: videoData.currentEpisode || 1,
        totalEpisodes: videoData.totalEpisodes || null,
        episodes: videoData.episodes || null,
        tags: videoData.tags || null,
        rating: videoData.rating || 0,
        viewCount: videoData.viewCount || 0,
        sourceUrl: videoData.sourceUrl || null,
        sourceId: videoData.sourceId || null,
        isActive: true,
        lastCheckedAt: null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      db.get('videos').push(newVideo).write();

      res.json({
        code: 200,
        data: { 
          video: newVideo, 
          created: true 
        }
      });
    }
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message });
  }
});

router.put('/:id', (req, res) => {
  try {
    const { id } = req.params;
    const videoId = parseInt(id);
    const videoData = req.body;

    const video = db.get('videos').find({ id: videoId }).value();
    
    if (!video) {
      return res.status(404).json({ code: 404, message: '视频不存在' });
    }

    db.get('videos')
      .find({ id: videoId })
      .assign({
        ...videoData,
        updatedAt: new Date().toISOString()
      })
      .write();

    const updatedVideo = db.get('videos').find({ id: videoId }).value();

    res.json({
      code: 200,
      data: { video: updatedVideo }
    });
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message });
  }
});

router.delete('/:id', (req, res) => {
  try {
    const { id } = req.params;
    const videoId = parseInt(id);

    const video = db.get('videos').find({ id: videoId }).value();
    
    if (!video) {
      return res.status(404).json({ code: 404, message: '视频不存在' });
    }

    db.get('videos').remove({ id: videoId }).write();

    res.json({
      code: 200,
      message: '删除成功'
    });
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message });
  }
});

module.exports = router;
