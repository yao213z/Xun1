package com.xunbao.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.xunbao.entity.PointsRecord;
import com.xunbao.entity.SysUser;
import com.xunbao.exception.BusinessException;
import com.xunbao.mapper.PointsRecordMapper;
import com.xunbao.mapper.SysUserMapper;
import com.xunbao.service.PointsService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import javax.annotation.Resource;
import java.util.List;

@Slf4j
@Service
public class PointsServiceImpl implements PointsService {

    @Resource
    private SysUserMapper userMapper;

    @Resource
    private PointsRecordMapper pointsRecordMapper;

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void addPoints(Long userId, Integer recordType, Integer points, String description, 
                           Integer targetType, Long targetId) {
        if (points <= 0) {
            return;
        }

        SysUser user = userMapper.selectById(userId);
        if (user == null) {
            throw new BusinessException("用户不存在");
        }

        int newBalance = user.getPoints() + points;
        user.setPoints(newBalance);
        user.setExperience(user.getExperience() + points);
        userMapper.updateById(user);

        PointsRecord record = new PointsRecord();
        record.setUserId(userId);
        record.setPoints(points);
        record.setBalance(newBalance);
        record.setRecordType(recordType);
        record.setDescription(description);
        record.setTargetType(targetType);
        record.setTargetId(targetId);
        pointsRecordMapper.insert(record);

        checkAndUpgradeLevel(userId);

        log.info("用户 {} 获得积分: +{}, 原因: {}", userId, points, description);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void deductPoints(Long userId, Integer recordType, Integer points, String description,
                             Integer targetType, Long targetId) {
        if (points <= 0) {
            return;
        }

        SysUser user = userMapper.selectById(userId);
        if (user == null) {
            throw new BusinessException("用户不存在");
        }

        if (user.getPoints() < points) {
            throw new BusinessException("积分不足");
        }

        int newBalance = user.getPoints() - points;
        user.setPoints(newBalance);
        userMapper.updateById(user);

        PointsRecord record = new PointsRecord();
        record.setUserId(userId);
        record.setPoints(-points);
        record.setBalance(newBalance);
        record.setRecordType(recordType);
        record.setDescription(description);
        record.setTargetType(targetType);
        record.setTargetId(targetId);
        pointsRecordMapper.insert(record);

        log.info("用户 {} 扣除积分: -{}, 原因: {}", userId, points, description);
    }

    @Override
    public List<PointsRecord> getUserPointsHistory(Long userId, Integer pageNum, Integer pageSize) {
        LambdaQueryWrapper<PointsRecord> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(PointsRecord::getUserId, userId)
                .orderByDesc(PointsRecord::getCreatedTime);

        Page<PointsRecord> page = new Page<>(pageNum, pageSize);
        return pointsRecordMapper.selectPage(page, wrapper).getRecords();
    }

    @Override
    public int getUserPoints(Long userId) {
        SysUser user = userMapper.selectById(userId);
        return user != null ? user.getPoints() : 0;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void checkAndUpgradeLevel(Long userId) {
        SysUser user = userMapper.selectById(userId);
        if (user == null) {
            return;
        }

        int currentLevel = user.getLevel();
        int currentExp = user.getExperience();
        int nextLevelExp = currentLevel * 100;

        while (currentExp >= nextLevelExp && currentLevel < 99) {
            currentExp -= nextLevelExp;
            currentLevel++;
            nextLevelExp = currentLevel * 100;

            log.info("用户 {} 升级: {} -> {}", userId, currentLevel - 1, currentLevel);
        }

        if (currentLevel != user.getLevel() || currentExp != user.getExperience()) {
            user.setLevel(currentLevel);
            user.setExperience(currentExp);
            userMapper.updateById(user);
        }
    }
}
