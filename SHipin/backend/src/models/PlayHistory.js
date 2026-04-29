const { DataTypes, Model } = require('sequelize');
const sequelize = require('../config');

class PlayHistory extends Model {}

PlayHistory.init({
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    comment: '用户ID'
  },
  videoId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    comment: '视频ID'
  },
  episode: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 1,
    comment: '看到第几集'
  },
  progress: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    comment: '播放进度（秒）'
  },
  watchedAt: {
    type: DataTypes.DATE,
    allowNull: true,
    comment: '观看时间'
  }
}, {
  sequelize,
  modelName: 'PlayHistory',
  tableName: 'play_histories',
  timestamps: true,
  indexes: [
    { fields: ['userId'] },
    { fields: ['videoId'] },
    { fields: ['userId', 'videoId'], unique: true },
    { fields: ['updatedAt'] }
  ]
});

module.exports = PlayHistory;
