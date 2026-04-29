const router = require('express').Router();
const { db, saveDatabase, getNextId } = require('../config');

router.get('/', async (req, res) => {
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

    await db.read();
    let videos = [...db.data.videos];

    if (keyword) {
      const keywordLower = keyword.toLowerCase();
      videos = videos.filter(v => 
        v.title.toLowerCase().includes(keywordLower) ||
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
        videos.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        break;
      case 'update':
        videos.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
        break;
      case 'hot':
        videos.sort((a, b) => b.viewCount - a.viewCount);
        break;
      case 'rating':
        videos.sort((a, b) => b.rating - a.rating);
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

router.get('/latest', async (req, res) => {
  try {
    const { limit = 10 } = req.query;
    
    await db.read();
    let videos = db.data.videos
      .filter(v => v.status === 'ongoing')
      .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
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

router.get('/completed', async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    
    await db.read();
    let videos = db.data.videos.filter(v => v.status === 'completed');
    
    videos.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));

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

router.get('/popular', async (req, res) => {
  try {
    const { limit = 10 } = req.query;
    
    await db.read();
    const videos = db.data.videos
      .sort((a, b) => b.viewCount - a.viewCount)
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

router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const videoId = parseInt(id);

    await db.read();
    const video = db.data.videos.find(v => v.id === videoId);
    
    if (!video) {
      return res.status(404).json({ code: 404, message: '视频不存在' });
    }

    video.viewCount = (video.viewCount || 0) + 1;
    video.updatedAt = new Date().toISOString();
    await saveDatabase();

    res.json({
      code: 200,
      data: { video }
    });
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message });
  }
});

router.get('/:id/episodes', async (req, res) => {
  try {
    const { id } = req.params;
    const videoId = parseInt(id);

    await db.read();
    const video = db.data.videos.find(v => v.id === videoId);
    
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

router.post('/', async (req, res) => {
  try {
    const videoData = req.body;
    
    await db.read();
    
    let existingVideo = null;
    if (videoData.sourceId) {
      existingVideo = db.data.videos.find(v => v.sourceId === videoData.sourceId);
    }

    if (existingVideo) {
      Object.assign(existingVideo, videoData, {
        updatedAt: new Date().toISOString()
      });
      await saveDatabase();
      
      res.json({
        code: 200,
        data: { 
          video: existingVideo, 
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

      db.data.videos.push(newVideo);
      await saveDatabase();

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

router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const videoId = parseInt(id);
    const videoData = req.body;

    await db.read();
    const video = db.data.videos.find(v => v.id === videoId);
    
    if (!video) {
      return res.status(404).json({ code: 404, message: '视频不存在' });
    }

    Object.assign(video, videoData, {
      updatedAt: new Date().toISOString()
    });
    
    await saveDatabase();

    res.json({
      code: 200,
      data: { video }
    });
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const videoId = parseInt(id);

    await db.read();
    const index = db.data.videos.findIndex(v => v.id === videoId);
    
    if (index === -1) {
      return res.status(404).json({ code: 404, message: '视频不存在' });
    }

    db.data.videos.splice(index, 1);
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
