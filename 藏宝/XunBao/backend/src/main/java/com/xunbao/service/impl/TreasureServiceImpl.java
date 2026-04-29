package com.xunbao.service.impl;

import cn.hutool.core.util.IdUtil;
import cn.hutool.core.util.StrUtil;
import com.alibaba.fastjson.JSON;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.xunbao.common.Constant;
import com.xunbao.common.PageResult;
import com.xunbao.dto.ClueDTO;
import com.xunbao.dto.TreasureCreateDTO;
import com.xunbao.dto.TreasureQueryDTO;
import com.xunbao.entity.*;
import com.xunbao.exception.BusinessException;
import com.xunbao.mapper.*;
import com.xunbao.service.PointsService;
import com.xunbao.service.TreasureService;
import com.xunbao.vo.*;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.BeanUtils;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import javax.annotation.Resource;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Slf4j
@Service
public class TreasureServiceImpl implements TreasureService {

    @Resource
    private TreasureMapper treasureMapper;

    @Resource
    private TreasureClueMapper treasureClueMapper;

    @Resource
    private TreasureImageMapper treasureImageMapper;

    @Resource
    private SysUserMapper userMapper;

    @Resource
    private TreasureHuntMapper treasureHuntMapper;

    @Resource
    private FavoriteMapper favoriteMapper;

    @Resource
    private SysUserRoleMapper userRoleMapper;

    @Resource
    private PointsService pointsService;

    @Resource
    private TimelineMapper timelineMapper;

    @Override
    public PageResult<TreasureVO> getTreasureList(TreasureQueryDTO queryDTO, Long currentUserId) {
        LambdaQueryWrapper<Treasure> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Treasure::getIsPublished, 1)
                .eq(Treasure::getAuditStatus, Constant.AuditStatus.APPROVED)
                .eq(Treasure::getStatus, 1)
                .eq(Treasure::getDeleted, 0);

        if (StrUtil.isNotBlank(queryDTO.getKeyword())) {
            wrapper.and(w -> w.like(Treasure::getTitle, queryDTO.getKeyword())
                    .or().like(Treasure::getDescription, queryDTO.getKeyword())
                    .or().like(Treasure::getAddress, queryDTO.getKeyword()));
        }
        if (queryDTO.getTreasureType() != null) {
            wrapper.eq(Treasure::getTreasureType, queryDTO.getTreasureType());
        }
        if (queryDTO.getDifficulty() != null) {
            wrapper.eq(Treasure::getDifficulty, queryDTO.getDifficulty());
        }
        if (queryDTO.getSizeType() != null) {
            wrapper.eq(Treasure::getSizeType, queryDTO.getSizeType());
        }
        if (queryDTO.getUserId() != null) {
            wrapper.eq(Treasure::getUserId, queryDTO.getUserId());
        }

        wrapper.orderByDesc(Treasure::getPublishTime);

        Page<Treasure> page = new Page<>(queryDTO.getPageNum(), queryDTO.getPageSize());
        Page<Treasure> resultPage = treasureMapper.selectPage(page, wrapper);

        List<TreasureVO> voList = resultPage.getRecords().stream()
                .map(treasure -> convertToVO(treasure, currentUserId))
                .collect(Collectors.toList());

        return PageResult.of(voList, resultPage.getTotal(), resultPage.getCurrent(), resultPage.getSize());
    }

    @Override
    public TreasureVO getTreasureDetail(Long treasureId, Long currentUserId) {
        Treasure treasure = treasureMapper.selectById(treasureId);
        if (treasure == null || treasure.getDeleted() == 1) {
            throw new BusinessException("藏宝不存在");
        }

        if (treasure.getIsPublished() != 1 || treasure.getAuditStatus() != Constant.AuditStatus.APPROVED) {
            if (currentUserId == null || !currentUserId.equals(treasure.getUserId())) {
                throw new BusinessException("藏宝不存在或未发布");
            }
        }

        treasure.setViewCount(treasure.getViewCount() + 1);
        treasureMapper.updateById(treasure);

        return convertToVO(treasure, currentUserId);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public Long createTreasure(TreasureCreateDTO dto, Long userId) {
        Treasure treasure = new Treasure();
        BeanUtils.copyProperties(dto, treasure);
        treasure.setUserId(userId);
        treasure.setIsPublished(0);
        treasure.setAuditStatus(Constant.AuditStatus.PENDING);
        treasure.setStatus(1);
        treasure.setViewCount(0);
        treasure.setFoundCount(0);
        treasure.setDnfCount(0);
        treasure.setFavoriteCount(0);
        treasure.setQrCodeContent(IdUtil.getSnowflakeNextIdStr());

        if (treasure.getGeofenceRadius() == null) {
            treasure.setGeofenceRadius(50);
        }

        treasureMapper.insert(treasure);

        if (dto.getClues() != null && !dto.getClues().isEmpty()) {
            for (int i = 0; i < dto.getClues().size(); i++) {
                ClueDTO clueDTO = dto.getClues().get(i);
                TreasureClue clue = new TreasureClue();
                BeanUtils.copyProperties(clueDTO, clue);
                clue.setTreasureId(treasure.getId());
                clue.setClueLevel(clueDTO.getClueLevel() != null ? clueDTO.getClueLevel() : (i + 1));
                clue.setSortOrder(clueDTO.getSortOrder() != null ? clueDTO.getSortOrder() : i);
                clue.setIsRequired(clueDTO.getIsRequired() != null ? clueDTO.getIsRequired() : 1);
                if (clue.getGeofenceRadius() == null) {
                    clue.setGeofenceRadius(50);
                }
                treasureClueMapper.insert(clue);
            }
        }

        if (dto.getImages() != null && !dto.getImages().isEmpty()) {
            for (int i = 0; i < dto.getImages().size(); i++) {
                TreasureImage image = new TreasureImage();
                image.setTreasureId(treasure.getId());
                image.setImageType(i == 0 ? Constant.ImageType.COVER : Constant.ImageType.DETAIL);
                image.setImageUrl(dto.getImages().get(i));
                image.setSortOrder(i);
                treasureImageMapper.insert(image);
            }
        }

        log.info("用户 {} 创建藏宝: {}", userId, treasure.getId());
        return treasure.getId();
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void updateTreasure(Long treasureId, TreasureCreateDTO dto, Long userId) {
        Treasure treasure = treasureMapper.selectById(treasureId);
        if (treasure == null) {
            throw new BusinessException("藏宝不存在");
        }
        if (!treasure.getUserId().equals(userId)) {
            throw new BusinessException("无权修改此藏宝");
        }
        if (treasure.getIsPublished() == 1) {
            throw new BusinessException("已发布的藏宝不可修改");
        }

        BeanUtils.copyProperties(dto, treasure);
        treasure.setAuditStatus(Constant.AuditStatus.PENDING);
        treasureMapper.updateById(treasure);

        treasureClueMapper.delete(new LambdaQueryWrapper<TreasureClue>()
                .eq(TreasureClue::getTreasureId, treasureId));
        if (dto.getClues() != null && !dto.getClues().isEmpty()) {
            for (int i = 0; i < dto.getClues().size(); i++) {
                ClueDTO clueDTO = dto.getClues().get(i);
                TreasureClue clue = new TreasureClue();
                BeanUtils.copyProperties(clueDTO, clue);
                clue.setId(null);
                clue.setTreasureId(treasureId);
                clue.setClueLevel(clueDTO.getClueLevel() != null ? clueDTO.getClueLevel() : (i + 1));
                clue.setSortOrder(clueDTO.getSortOrder() != null ? clueDTO.getSortOrder() : i);
                if (clue.getGeofenceRadius() == null) {
                    clue.setGeofenceRadius(50);
                }
                treasureClueMapper.insert(clue);
            }
        }

        treasureImageMapper.delete(new LambdaQueryWrapper<TreasureImage>()
                .eq(TreasureImage::getTreasureId, treasureId));
        if (dto.getImages() != null && !dto.getImages().isEmpty()) {
            for (int i = 0; i < dto.getImages().size(); i++) {
                TreasureImage image = new TreasureImage();
                image.setTreasureId(treasureId);
                image.setImageType(i == 0 ? Constant.ImageType.COVER : Constant.ImageType.DETAIL);
                image.setImageUrl(dto.getImages().get(i));
                image.setSortOrder(i);
                treasureImageMapper.insert(image);
            }
        }

        log.info("用户 {} 更新藏宝: {}", userId, treasureId);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void publishTreasure(Long treasureId, Long userId) {
        Treasure treasure = treasureMapper.selectById(treasureId);
        if (treasure == null) {
            throw new BusinessException("藏宝不存在");
        }
        if (!treasure.getUserId().equals(userId)) {
            throw new BusinessException("无权发布此藏宝");
        }
        if (treasure.getIsPublished() == 1) {
            throw new BusinessException("藏宝已发布");
        }

        treasure.setIsPublished(1);
        treasure.setPublishTime(LocalDateTime.now());
        treasure.setAuditStatus(Constant.AuditStatus.PENDING);
        treasureMapper.updateById(treasure);

        Timeline timeline = new Timeline();
        timeline.setUserId(userId);
        timeline.setTimelineType(Constant.TimelineType.PUBLISH_TREASURE);
        timeline.setTargetType(Constant.TargetType.TREASURE);
        timeline.setTargetId(treasureId);
        timeline.setTitle("发布了新藏宝");
        timeline.setContent(treasure.getTitle());
        timeline.setLocationName(treasure.getAddress());
        timeline.setLatitude(treasure.getLatitude());
        timeline.setLongitude(treasure.getLongitude());
        timeline.setStatus(1);
        timelineMapper.insert(timeline);

        log.info("用户 {} 发布藏宝: {}", userId, treasureId);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void deleteTreasure(Long treasureId, Long userId) {
        Treasure treasure = treasureMapper.selectById(treasureId);
        if (treasure == null) {
            throw new BusinessException("藏宝不存在");
        }
        if (!treasure.getUserId().equals(userId)) {
            throw new BusinessException("无权删除此藏宝");
        }

        treasure.setDeleted(1);
        treasureMapper.updateById(treasure);

        log.info("用户 {} 删除藏宝: {}", userId, treasureId);
    }

    @Override
    public List<TreasureVO> getNearbyTreasures(BigDecimal latitude, BigDecimal longitude, 
                                                   Integer radius, Integer pageSize, Long currentUserId) {
        if (radius == null) {
            radius = 5000;
        }
        if (pageSize == null) {
            pageSize = 20;
        }

        List<Treasure> treasures = treasureMapper.findNearbyTreasures(latitude, longitude, radius, pageSize);

        return treasures.stream()
                .map(treasure -> convertToVO(treasure, currentUserId))
                .collect(Collectors.toList());
    }

    @Override
    public List<TreasureVO> getMyCreatedTreasures(Long userId, Integer pageNum, Integer pageSize) {
        LambdaQueryWrapper<Treasure> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Treasure::getUserId, userId)
                .eq(Treasure::getDeleted, 0)
                .orderByDesc(Treasure::getCreatedTime);

        Page<Treasure> page = new Page<>(pageNum, pageSize);
        Page<Treasure> resultPage = treasureMapper.selectPage(page, wrapper);

        return resultPage.getRecords().stream()
                .map(treasure -> convertToVO(treasure, userId))
                .collect(Collectors.toList());
    }

    @Override
    public List<ClueVO> getTreasureClues(Long treasureId, Long currentUserId) {
        Treasure treasure = treasureMapper.selectById(treasureId);
        if (treasure == null) {
            throw new BusinessException("藏宝不存在");
        }

        List<TreasureClue> clues = treasureClueMapper.selectList(
                new LambdaQueryWrapper<TreasureClue>()
                        .eq(TreasureClue::getTreasureId, treasureId)
                        .eq(TreasureClue::getDeleted, 0)
                        .orderByAsc(TreasureClue::getClueLevel)
        );

        Map<Long, ClueUnlock> unlockedClues = null;
        if (currentUserId != null) {
            TreasureHunt hunt = treasureHuntMapper.selectOne(
                    new LambdaQueryWrapper<TreasureHunt>()
                            .eq(TreasureHunt::getTreasureId, treasureId)
                            .eq(TreasureHunt::getUserId, currentUserId)
                            .eq(TreasureHunt::getDeleted, 0)
            );

            if (hunt != null) {
                List<ClueUnlock> unlocks = treasureClueMapper.selectList(
                        new LambdaQueryWrapper<ClueUnlock>()
                                .eq(ClueUnlock::getHuntId, hunt.getId())
                );
                unlockedClues = unlocks.stream()
                        .collect(Collectors.toMap(ClueUnlock::getClueId, u -> u));
            }
        }

        boolean isOwner = currentUserId != null && currentUserId.equals(treasure.getUserId());

        List<ClueVO> result = new ArrayList<>();
        for (TreasureClue clue : clues) {
            boolean isUnlocked = isOwner || (unlockedClues != null && unlockedClues.containsKey(clue.getId()));

            ClueVO vo = ClueVO.builder()
                    .id(clue.getId())
                    .treasureId(clue.getTreasureId())
                    .clueLevel(clue.getClueLevel())
                    .clueType(clue.getClueType())
                    .isRequired(clue.getIsRequired())
                    .sortOrder(clue.getSortOrder())
                    .isUnlocked(isUnlocked)
                    .build();

            if (isUnlocked) {
                vo.setContent(clue.getContent());
                vo.setImageUrl(clue.getImageUrl());
                vo.setAudioUrl(clue.getAudioUrl());
                vo.setLatitude(clue.getLatitude());
                vo.setLongitude(clue.getLongitude());
                vo.setGeofenceRadius(clue.getGeofenceRadius());
                vo.setHint(clue.getHint());
            } else {
                vo.setContent("线索未解锁");
            }

            result.add(vo);
        }

        return result;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void auditTreasure(Long treasureId, Integer auditStatus, String auditRemark, Long auditUserId) {
        Treasure treasure = treasureMapper.selectById(treasureId);
        if (treasure == null) {
            throw new BusinessException("藏宝不存在");
        }

        treasure.setAuditStatus(auditStatus);
        treasure.setAuditRemark(auditRemark);
        treasure.setAuditTime(LocalDateTime.now());
        treasure.setAuditUserId(auditUserId);
        treasureMapper.updateById(treasure);

        if (auditStatus == Constant.AuditStatus.APPROVED) {
            pointsService.addPoints(
                    treasure.getUserId(),
                    Constant.PointsType.PUBLISH_TREASURE,
                    30,
                    "发布藏宝审核通过",
                    Constant.TargetType.TREASURE,
                    treasureId
            );
        }

        AuditRecord auditRecord = new AuditRecord();
        auditRecord.setTargetType(Constant.TargetType.TREASURE);
        auditRecord.setTargetId(treasureId);
        auditRecord.setAuditUserId(auditUserId);
        auditRecord.setAuditStatus(auditStatus);
        auditRecord.setAuditRemark(auditRemark);
        auditRecord.setAuditTime(LocalDateTime.now());

        log.info("审核员 {} 审核藏宝: {}, 状态: {}", auditUserId, treasureId, auditStatus);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void toggleFavorite(Long treasureId, Long userId) {
        Treasure treasure = treasureMapper.selectById(treasureId);
        if (treasure == null) {
            throw new BusinessException("藏宝不存在");
        }

        LambdaQueryWrapper<Favorite> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Favorite::getUserId, userId)
                .eq(Favorite::getTargetType, Constant.TargetType.TREASURE)
                .eq(Favorite::getTargetId, treasureId);

        Favorite favorite = favoriteMapper.selectOne(wrapper);
        if (favorite != null) {
            favoriteMapper.deleteById(favorite.getId());
            treasure.setFavoriteCount(Math.max(0, treasure.getFavoriteCount() - 1));
        } else {
            favorite = new Favorite();
            favorite.setUserId(userId);
            favorite.setTargetType(Constant.TargetType.TREASURE);
            favorite.setTargetId(treasureId);
            favoriteMapper.insert(favorite);
            treasure.setFavoriteCount(treasure.getFavoriteCount() + 1);
        }

        treasureMapper.updateById(treasure);
    }

    @Override
    public List<TreasureVO> getMyFavorites(Long userId, Integer pageNum, Integer pageSize) {
        LambdaQueryWrapper<Favorite> favoriteWrapper = new LambdaQueryWrapper<>();
        favoriteWrapper.eq(Favorite::getUserId, userId)
                .eq(Favorite::getTargetType, Constant.TargetType.TREASURE)
                .orderByDesc(Favorite::getCreatedTime);

        Page<Favorite> favoritePage = new Page<>(pageNum, pageSize);
        Page<Favorite> resultPage = favoriteMapper.selectPage(favoritePage, favoriteWrapper);

        if (resultPage.getRecords().isEmpty()) {
            return new ArrayList<>();
        }

        List<Long> treasureIds = resultPage.getRecords().stream()
                .map(Favorite::getTargetId)
                .collect(Collectors.toList());

        List<Treasure> treasures = treasureMapper.selectList(
                new LambdaQueryWrapper<Treasure>().in(Treasure::getId, treasureIds)
        );

        Map<Long, Treasure> treasureMap = treasures.stream()
                .collect(Collectors.toMap(Treasure::getId, t -> t));

        return treasureIds.stream()
                .filter(treasureMap::containsKey)
                .map(id -> convertToVO(treasureMap.get(id), userId))
                .collect(Collectors.toList());
    }

    private TreasureVO convertToVO(Treasure treasure, Long currentUserId) {
        TreasureVO.TreasureVOBuilder builder = TreasureVO.builder();
        BeanUtils.copyProperties(treasure, builder);

        List<TreasureImage> images = treasureImageMapper.selectList(
                new LambdaQueryWrapper<TreasureImage>()
                        .eq(TreasureImage::getTreasureId, treasure.getId())
                        .eq(TreasureImage::getDeleted, 0)
                        .orderByAsc(TreasureImage::getSortOrder)
        );

        List<TreasureImageVO> imageVOs = images.stream()
                .map(img -> TreasureImageVO.builder()
                        .id(img.getId())
                        .imageType(img.getImageType())
                        .imageUrl(img.getImageUrl())
                        .thumbnailUrl(img.getThumbnailUrl())
                        .build())
                .collect(Collectors.toList());
        builder.images(imageVOs);

        SysUser publisher = userMapper.selectById(treasure.getUserId());
        if (publisher != null) {
            builder.publisher(PublisherVO.builder()
                    .id(publisher.getId())
                    .username(publisher.getUsername())
                    .nickname(publisher.getNickname())
                    .avatar(publisher.getAvatar())
                    .level(publisher.getLevel())
                    .build());
        }

        if (currentUserId != null) {
            LambdaQueryWrapper<Favorite> favoriteWrapper = new LambdaQueryWrapper<>();
            favoriteWrapper.eq(Favorite::getUserId, currentUserId)
                    .eq(Favorite::getTargetType, Constant.TargetType.TREASURE)
                    .eq(Favorite::getTargetId, treasure.getId());
            builder.isFavorited(favoriteMapper.selectCount(favoriteWrapper) > 0);

            TreasureHunt hunt = treasureHuntMapper.selectOne(
                    new LambdaQueryWrapper<TreasureHunt>()
                            .eq(TreasureHunt::getTreasureId, treasure.getId())
                            .eq(TreasureHunt::getUserId, currentUserId)
                            .eq(TreasureHunt::getDeleted, 0)
            );
            if (hunt != null) {
                builder.huntStatus(HuntStatusVO.builder()
                        .huntId(hunt.getId())
                        .huntStatus(hunt.getHuntStatus())
                        .currentClueLevel(hunt.getCurrentClueLevel())
                        .progressPercent(hunt.getProgressPercent())
                        .build());
            }
        }

        if (treasure.getDistance() != null) {
            builder.distance(treasure.getDistance());
        }

        return builder.build();
    }
}
