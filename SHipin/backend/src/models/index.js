const sequelize = require('../config');
const Video = require('./Video');
const Category = require('./Category');
const User = require('./User');
const PlayHistory = require('./PlayHistory');

const models = {
  Video,
  Category,
  User,
  PlayHistory,
  sequelize
};

Video.hasMany(PlayHistory, { foreignKey: 'videoId' });
PlayHistory.belongsTo(Video, { foreignKey: 'videoId' });

User.hasMany(PlayHistory, { foreignKey: 'userId' });
PlayHistory.belongsTo(User, { foreignKey: 'userId' });

module.exports = models;
