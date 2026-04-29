const { DataTypes, Model } = require('sequelize');
const sequelize = require('../config');

class Video extends Model {}

Video.init({
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  title: {
    type: DataTypes.STRING(500),
    allowNull: false
  },
  cover: {
    type: DataTypes.STRING(1000),
    allowNull: true
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  type: {
    type: DataTypes.STRING(50),
    allowNull: true,
    comment: '类型：日漫、国漫、番剧、剧场版、OVA、影视杂项'
  },
  category: {
    type: DataTypes.STRING(100),
    allowNull: true,
    comment: '分类：恋爱、战斗、搞笑、科幻等'
  },
  year: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  area: {
    type: DataTypes.STRING(50),
    allowNull: true,
    comment: '地区：日本、中国、欧美等'
  },
  status: {
    type: DataTypes.STRING(20),
    allowNull: false,
    defaultValue: 'ongoing',
    comment: '状态：ongoing(连载中), completed(已完结)'
  },
  currentEpisode: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 1,
    comment: '当前更新到第几集'
  },
  totalEpisodes: {
    type: DataTypes.INTEGER,
    allowNull: true,
    comment: '总集数（完结番剧有）'
  },
  episodes: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: 'JSON格式的剧集列表，包含每集的标题和播放链接'
  },
  tags: {
    type: DataTypes.STRING(500),
    allowNull: true,
    comment: '标签，逗号分隔'
  },
  rating: {
    type: DataTypes.FLOAT,
    allowNull: true,
    defaultValue: 0,
    comment: '评分'
  },
  viewCount: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    comment: '播放次数'
  },
  sourceUrl: {
    type: DataTypes.STRING(1000),
    allowNull: true,
    comment: '来源网站URL'
  },
  sourceId: {
    type: DataTypes.STRING(100),
    allowNull: true,
    comment: '来源网站的唯一标识'
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: true,
    comment: '资源是否有效'
  },
  lastCheckedAt: {
    type: DataTypes.DATE,
    allowNull: true,
    comment: '上次检查资源有效性的时间'
  }
}, {
  sequelize,
  modelName: 'Video',
  tableName: 'videos',
  timestamps: true,
  indexes: [
    { fields: ['title'] },
    { fields: ['type'] },
    { fields: ['category'] },
    { fields: ['year'] },
    { fields: ['area'] },
    { fields: ['status'] },
    { fields: ['rating'] },
    { fields: ['viewCount'] },
    { fields: ['createdAt'] },
    { fields: ['sourceId'] }
  ]
});

module.exports = Video;
