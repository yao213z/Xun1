package com.xunbao.service.impl;

import cn.hutool.core.util.StrUtil;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.xunbao.common.Constant;
import com.xunbao.dto.VerifyTreasureDTO;
import com.xunbao.entity.*;
import com.xunbao.exception.BusinessException;
import com.xunbao.mapper.*;
import com.xunbao.service.HuntService;
import com.xunbao.service.PointsService;
import com.xunbao.vo.*;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.BeanUtils;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import javax.annotation.Resource;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Slf4j
@Service
public class HuntServiceImpl implements HuntService {

    @Resource
    private TreasureHuntMapper treasureHuntMapper;

    @Resource
    private ClueUnlockMapper clueUnlockMapper;

    @Resource
    private TreasureMapper treasureMapper;

    @Resource
    private TreasureClueMapper treasureClueMapper;

    @Resource
    private TreasureImageMapper treasureImageMapper;

    @Resource
    private SysUserMapper userMapper;

    @Resource
    private PointsService pointsService;

    @Resource
    private TimelineMapper timelineMapper;

    private static final double EARTH_RADIUS = 6371000.0;

    @Override
    @Transactional(rollbackFor = Exception.class)
    public HuntVO startHunt(Long treasureId, Long userId) {
        Treasure treasure = treasureMapper.selectById(treasureId);
        if (treasure == null) {
            throw new BusinessException("藏宝不存在");
        }
        if (treasure.getIsPublished() != 1 || treasure.getAuditStatus() != Constant.AuditStatus.APPROVED) {
            throw new BusinessException("藏宝未发布或未审核通过");
        }
        if (treasure.getStatus() != 1) {
            throw new BusinessException("藏宝已被找到或已归档");
        }

        LambdaQueryWrapper<TreasureHunt> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(TreasureHunt::getTreasureId, treasureId)
                .eq(TreasureHunt::getUserId, userId)
                .eq(TreasureHunt::getDeleted, 0);
        TreasureHunt existingHunt = treasureHuntMapper.selectOne(wrapper);
        if (existingHunt != null) {
            if (existingHunt.getHuntStatus() == Constant.HuntStatus.IN_PROGRESS) {
                return convertToVO(existingHunt, userId);
            } else if (existingHunt.getHuntStatus() == Constant.HuntStatus.FOUND) {
                throw new BusinessException("您已找到此藏宝");
            }
        }

        TreasureHunt hunt = new TreasureHunt();
        hunt.setUserId(userId);
        hunt.setTreasureId(treasureId);
        hunt.setHuntStatus(Constant.HuntStatus.IN_PROGRESS);
        hunt.setStartTime(LocalDateTime.now());
        hunt.setCurrentClueLevel(0);
        hunt.setProgressPercent(0);
        hunt.setIsRewarded(0);
        treasureHuntMapper.insert(hunt);

        log.info("用户 {} 开始寻宝: treasureId={}, huntId={}", userId, treasureId, hunt.getId());
        return convertToVO(hunt, userId);
    }

    @Override
    public HuntVO getHuntDetail(Long huntId, Long userId) {
        TreasureHunt hunt = treasureHuntMapper.selectById(huntId);
        if (hunt == null) {
            throw new BusinessException("寻宝记录不存在");
        }
        if (!hunt.getUserId().equals(userId)) {
            throw new BusinessException("无权查看此寻宝记录");
        }

        return convertToVO(hunt, userId);
    }

    @Override
    public HuntVO getHuntByTreasureId(Long treasureId, Long userId) {
        LambdaQueryWrapper<TreasureHunt> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(TreasureHunt::getTreasureId, treasureId)
                .eq(TreasureHunt::getUserId, userId)
                .eq(TreasureHunt::getDeleted, 0);
        TreasureHunt hunt = treasureHuntMapper.selectOne(wrapper);

        return hunt != null ? convertToVO(hunt, userId) : null;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void unlockClue(Long huntId, Long clueId, BigDecimal latitude, BigDecimal longitude, Long userId) {
        TreasureHunt hunt = treasureHuntMapper.selectById(huntId);
        if (hunt == null) {
            throw new BusinessException("寻宝记录不存在");
        }
        if (!hunt.getUserId().equals(userId)) {
            throw new BusinessException("无权操作此寻宝记录");
        }
        if (hunt.getHuntStatus() != Constant.HuntStatus.IN_PROGRESS) {
            throw new BusinessException("寻宝已结束");
        }

        TreasureClue clue = treasureClueMapper.selectById(clueId);
        if (clue == null) {
            throw new BusinessException("线索不存在");
        }
        if (!clue.getTreasureId().equals(hunt.getTreasureId())) {
            throw new BusinessException("线索不属于此藏宝");
        }

        LambdaQueryWrapper<ClueUnlock> unlockWrapper = new LambdaQueryWrapper<>();
        unlockWrapper.eq(ClueUnlock::getHuntId, huntId)
                .eq(ClueUnlock::getClueId, clueId);
        if (clueUnlockMapper.selectCount(unlockWrapper) > 0) {
            return;
        }

        if (clue.getClueLevel() > hunt.getCurrentClueLevel() + 1) {
            throw new BusinessException("请先解锁上一级线索");
        }

        if (clue.getLatitude() != null && clue.getLongitude() != null && latitude != null && longitude != null) {
            double distance = calculateDistance(
                    clue.getLatitude().doubleValue(),
                    clue.getLongitude().doubleValue(),
                    latitude.doubleValue(),
                    longitude.doubleValue()
            );
            int radius = clue.getGeofenceRadius() != null ? clue.getGeofenceRadius() : 50;
            if (distance > radius) {
                throw new BusinessException("距离线索位置太远，请靠近后再尝试");
            }
        }

        ClueUnlock unlock = new ClueUnlock();
        unlock.setHuntId(huntId);
        unlock.setUserId(userId);
        unlock.setClueId(clueId);
        unlock.setClueLevel(clue.getClueLevel());
        unlock.setUnlockTime(LocalDateTime.now());
        unlock.setUnlockMethod(Constant.VerifyMethod.GPS);
        unlock.setUnlockLatitude(latitude);
        unlock.setUnlockLongitude(longitude);
        clueUnlockMapper.insert(unlock);

        List<TreasureClue> allClues = treasureClueMapper.selectList(
                new LambdaQueryWrapper<TreasureClue>()
                        .eq(TreasureClue::getTreasureId, hunt.getTreasureId())
                        .eq(TreasureClue::getDeleted, 0)
                        .orderByAsc(TreasureClue::getClueLevel)
        );

        long unlockedCount = clueUnlockMapper.selectCount(
                new LambdaQueryWrapper<ClueUnlock>().eq(ClueUnlock::getHuntId, huntId)
        );

        int currentLevel = (int) unlockedCount;
        int progressPercent = allClues.isEmpty() ? 0 : (int) ((unlockedCount * 100.0) / allClues.size());

        hunt.setCurrentClueLevel(currentLevel);
        hunt.setProgressPercent(progressPercent);
        treasureHuntMapper.updateById(hunt);

        log.info("用户 {} 解锁线索: huntId={}, clueId={}, clueLevel={}", userId, huntId, clueId, clue.getClueLevel());
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean verifyTreasure(VerifyTreasureDTO dto, Long userId) {
        TreasureHunt hunt = treasureHuntMapper.selectById(dto.getHuntId());
        if (hunt == null) {
            throw new BusinessException("寻宝记录不存在");
        }
        if (!hunt.getUserId().equals(userId)) {
            throw new BusinessException("无权操作此寻宝记录");
        }
        if (hunt.getHuntStatus() != Constant.HuntStatus.IN_PROGRESS) {
            throw new BusinessException("寻宝已结束");
        }

        Treasure treasure = treasureMapper.selectById(hunt.getTreasureId());
        if (treasure == null) {
            throw new BusinessException("藏宝不存在");
        }

        boolean verified = false;

        if (dto.getVerifyMethod() == Constant.VerifyMethod.GPS) {
            if (dto.getLatitude() == null || dto.getLongitude() == null) {
                throw new BusinessException("请提供GPS坐标");
            }
            double distance = calculateDistance(
                    treasure.getLatitude().doubleValue(),
                    treasure.getLongitude().doubleValue(),
                    dto.getLatitude().doubleValue(),
                    dto.getLongitude().doubleValue()
            );
            int radius = treasure.getGeofenceRadius() != null ? treasure.getGeofenceRadius() : 50;
            verified = distance <= radius;

            hunt.setVerifyLatitude(dto.getLatitude());
            hunt.setVerifyLongitude(dto.getLongitude());

            if (!verified) {
                throw new BusinessException("距离藏宝点太远，无法验证");
            }
        } else if (dto.getVerifyMethod() == Constant.VerifyMethod.QR_CODE) {
            if (StrUtil.isBlank(dto.getQrContent())) {
                throw new BusinessException("请提供二维码内容");
            }
            verified = dto.getQrContent().equals(treasure.getQrCodeContent());
            hunt.setVerifyQrContent(dto.getQrContent());

            if (!verified) {
                throw new BusinessException("二维码验证失败");
            }
        } else if (dto.getVerifyMethod() == Constant.VerifyMethod.MANUAL) {
            throw new BusinessException("暂不支持手动验证");
        }

        if (verified) {
            hunt.setHuntStatus(Constant.HuntStatus.FOUND);
            hunt.setFindTime(LocalDateTime.now());
            hunt.setVerifyMethod(dto.getVerifyMethod());
            hunt.setProgressPercent(100);

            int rewardPoints = calculateRewardPoints(treasure);
            hunt.setRewardPoints(rewardPoints);
            hunt.setIsRewarded(1);

            treasureHuntMapper.updateById(hunt);

            treasure.setFoundCount(treasure.getFoundCount() + 1);
            treasureMapper.updateById(treasure);

            pointsService.addPoints(
                    userId,
                    Constant.PointsType.FIND_TREASURE,
                    rewardPoints,
                    "找到藏宝: " + treasure.getTitle(),
                    Constant.TargetType.TREASURE,
                    treasure.getId()
            );

            Timeline timeline = new Timeline();
            timeline.setUserId(userId);
            timeline.setTimelineType(Constant.TimelineType.FIND_TREASURE);
            timeline.setTargetType(Constant.TargetType.TREASURE);
            timeline.setTargetId(treasure.getId());
            timeline.setTitle("找到了宝藏");
            timeline.setContent(treasure.getTitle());
            timeline.setLocationName(treasure.getAddress());
            timeline.setLatitude(treasure.getLatitude());
            timeline.setLongitude(treasure.getLongitude());
            timeline.setStatus(1);
            timelineMapper.insert(timeline);

            log.info("用户 {} 找到宝藏: treasureId={}, huntId={}, rewardPoints={}", 
                    userId, treasure.getId(), hunt.getId(), rewardPoints);
        }

        return verified;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void giveUpHunt(Long huntId, Long userId) {
        TreasureHunt hunt = treasureHuntMapper.selectById(huntId);
        if (hunt == null) {
            throw new BusinessException("寻宝记录不存在");
        }
        if (!hunt.getUserId().equals(userId)) {
            throw new BusinessException("无权操作此寻宝记录");
        }
        if (hunt.getHuntStatus() != Constant.HuntStatus.IN_PROGRESS) {
            throw new BusinessException("寻宝已结束");
        }

        hunt.setHuntStatus(Constant.HuntStatus.GAVE_UP);
        hunt.setGiveUpTime(LocalDateTime.now());
        treasureHuntMapper.updateById(hunt);

        log.info("用户 {} 放弃寻宝: huntId={}", userId, huntId);
    }

    @Override
    public List<HuntVO> getMyHunts(Long userId, Integer huntStatus, Integer pageNum, Integer pageSize) {
        LambdaQueryWrapper<TreasureHunt> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(TreasureHunt::getUserId, userId)
                .eq(TreasureHunt::getDeleted, 0);

        if (huntStatus != null) {
            wrapper.eq(TreasureHunt::getHuntStatus, huntStatus);
        }

        wrapper.orderByDesc(TreasureHunt::getCreatedTime);

        Page<TreasureHunt> page = new Page<>(pageNum, pageSize);
        Page<TreasureHunt> resultPage = treasureHuntMapper.selectPage(page, wrapper);

        return resultPage.getRecords().stream()
                .map(hunt -> convertToVO(hunt, userId))
                .collect(Collectors.toList());
    }

    @Override
    public int getTreasureHuntCount(Long treasureId) {
        LambdaQueryWrapper<TreasureHunt> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(TreasureHunt::getTreasureId, treasureId)
                .eq(TreasureHunt::getDeleted, 0);
        return treasureHuntMapper.selectCount(wrapper).intValue();
    }

    private HuntVO convertToVO(TreasureHunt hunt, Long userId) {
        HuntVO.HuntVOBuilder builder = HuntVO.builder();
        BeanUtils.copyProperties(hunt, builder);

        Treasure treasure = treasureMapper.selectById(hunt.getTreasureId());
        if (treasure != null) {
            List<TreasureImage> images = treasureImageMapper.selectList(
                    new LambdaQueryWrapper<TreasureImage>()
                            .eq(TreasureImage::getTreasureId, treasure.getId())
                            .eq(TreasureImage::getImageType, Constant.ImageType.COVER)
                            .eq(TreasureImage::getDeleted, 0)
                            .last("LIMIT 1")
            );
            String coverImage = !images.isEmpty() ? images.get(0).getImageUrl() : null;

            SysUser publisher = userMapper.selectById(treasure.getUserId());
            PublisherVO publisherVO = publisher != null ?
                    PublisherVO.builder()
                            .id(publisher.getId())
                            .username(publisher.getUsername())
                            .nickname(publisher.getNickname())
                            .avatar(publisher.getAvatar())
                            .level(publisher.getLevel())
                            .build() : null;

            builder.treasure(TreasureSimpleVO.builder()
                    .id(treasure.getId())
                    .title(treasure.getTitle())
                    .description(treasure.getDescription())
                    .treasureType(treasure.getTreasureType())
                    .difficulty(treasure.getDifficulty())
                    .terrain(treasure.getTerrain())
                    .sizeType(treasure.getSizeType())
                    .latitude(treasure.getLatitude())
                    .longitude(treasure.getLongitude())
                    .address(treasure.getAddress())
                    .geofenceRadius(treasure.getGeofenceRadius())
                    .coverImage(coverImage)
                    .publisher(publisherVO)
                    .build());
        }

        List<ClueUnlock> unlockedClues = clueUnlockMapper.selectList(
                new LambdaQueryWrapper<ClueUnlock>()
                        .eq(ClueUnlock::getHuntId, hunt.getId())
                        .orderByAsc(ClueUnlock::getClueLevel)
        );

        List<ClueUnlockVO> unlockVOs = unlockedClues.stream()
                .map(uc -> ClueUnlockVO.builder()
                        .id(uc.getId())
                        .huntId(uc.getHuntId())
                        .clueId(uc.getClueId())
                        .clueLevel(uc.getClueLevel())
                        .unlockMethod(uc.getUnlockMethod())
                        .unlockTime(uc.getUnlockTime())
                        .build())
                .collect(Collectors.toList());
        builder.unlockedClues(unlockVOs);

        List<TreasureClue> allClues = treasureClueMapper.selectList(
                new LambdaQueryWrapper<TreasureClue>()
                        .eq(TreasureClue::getTreasureId, hunt.getTreasureId())
                        .eq(TreasureClue::getDeleted, 0)
                        .orderByAsc(TreasureClue::getClueLevel)
        );

        Map<Long, ClueUnlock> unlockedMap = unlockedClues.stream()
                .collect(Collectors.toMap(ClueUnlock::getClueId, uc -> uc));

        List<ClueProgressVO> clueProgress = new ArrayList<>();
        for (TreasureClue clue : allClues) {
            boolean isUnlocked = unlockedMap.containsKey(clue.getId());

            ClueProgressVO.ClueProgressVOBuilder pb = ClueProgressVO.builder()
                    .clueId(clue.getId())
                    .clueLevel(clue.getClueLevel())
                    .clueType(clue.getClueType())
                    .isUnlocked(isUnlocked);

            if (isUnlocked) {
                pb.content(clue.getContent());
                pb.hint(clue.getHint());
            } else {
                pb.content("线索未解锁");
            }

            clueProgress.add(pb.build());
        }
        builder.clueProgress(clueProgress);

        return builder.build();
    }

    private int calculateRewardPoints(Treasure treasure) {
        int basePoints = 50;

        int difficultyBonus = (treasure.getDifficulty() - 1) * 10;

        int terrainBonus = (treasure.getTerrain() - 1) * 5;

        return basePoints + difficultyBonus + terrainBonus;
    }

    private double calculateDistance(double lat1, double lon1, double lat2, double lon2) {
        double dLat = Math.toRadians(lat2 - lat1);
        double dLon = Math.toRadians(lon2 - lon1);
        double a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
                Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2)) *
                        Math.sin(dLon / 2) * Math.sin(dLon / 2);
        double c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return EARTH_RADIUS * c;
    }
}
