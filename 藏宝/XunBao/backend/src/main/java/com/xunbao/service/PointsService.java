package com.xunbao.service;

import com.xunbao.entity.PointsRecord;

import java.util.List;

public interface PointsService {

    void addPoints(Long userId, Integer recordType, Integer points, String description, 
                    Integer targetType, Long targetId);

    void deductPoints(Long userId, Integer recordType, Integer points, String description,
                      Integer targetType, Long targetId);

    List<PointsRecord> getUserPointsHistory(Long userId, Integer pageNum, Integer pageSize);

    int getUserPoints(Long userId);

    void checkAndUpgradeLevel(Long userId);
}
