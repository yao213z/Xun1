package com.xunbao.service.impl;

import cn.hutool.core.util.StrUtil;
import com.alibaba.fastjson.JSON;
import com.alibaba.fastjson.JSONArray;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.xunbao.common.Constant;
import com.xunbao.common.PageResult;
import com.xunbao.entity.*;
import com.xunbao.exception.BusinessException;
import com.xunbao.mapper.*;
import com.xunbao.service.PointsService;
import com.xunbao.service.UserService;
import com.xunbao.vo.*;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.BeanUtils;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import javax.annotation.Resource;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.YearMonth;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.stream.Collectors;

@Slf4j
@Service
public class UserServiceImpl implements UserService {

    @Resource
    private SysUserMapper userMapper;

    @Resource
    private TreasureMapper treasureMapper;

    @Resource
    private TreasureHuntMapper treasureHuntMapper;

    @Resource
    private UserBadgeMapper userBadgeMapper;

    @Resource
    private BadgeMapper badgeMapper;

    @Resource
    private HuntLogMapper huntLogMapper;

    @Resource
    private FavoriteMapper favoriteMapper;

    @Resource
    private TimelineMapper timelineMapper;

    @Resource
    private PointsRecordMapper pointsRecordMapper;

    @Resource
    private CheckinRecordMapper checkinRecordMapper;

    @Resource
    private LikeRecordMapper likeRecordMapper;

    @Resource
    private PointsService pointsService;

    @Override
    public UserInfoVO getUserProfile(Long userId, Long currentUserId) {
        SysUser user = userMapper.selectById(userId);
        if (user == null) {
            throw new BusinessException("用户不存在");
        }

        List<SysUserRole> userRoles = userRoleMapper.selectList(
                new LambdaQueryWrapper<SysUserRole>().eq(SysUserRole::getUserId, userId)
        );
        List<Long> roleIds = userRoles.stream()
                .map(SysUserRole::getRoleId)
                .collect(Collectors.toList());

        List<SysRole> roles = roleMapper.selectList(
                new LambdaQueryWrapper<SysRole>().in(SysRole::getId, roleIds)
        );
        List<String> roleCodes = roles.stream()
                .map(SysRole::getRoleCode)
                .collect(Collectors.toList());

        int createdCount = treasureMapper.selectCount(
                new LambdaQueryWrapper<Treasure>()
                        .eq(Treasure::getUserId, userId)
                        .eq(Treasure::getIsPublished, 1)
                        .eq(Treasure::getAuditStatus, Constant.AuditStatus.APPROVED)
                        .eq(Treasure::getDeleted, 0)
        );

        int foundCount = treasureHuntMapper.selectCount(
                new LambdaQueryWrapper<TreasureHunt>()
                        .eq(TreasureHunt::getUserId, userId)
                        .eq(TreasureHunt::getHuntStatus, Constant.HuntStatus.FOUND)
                        .eq(TreasureHunt::getDeleted, 0)
        );

        int badgeCount = userBadgeMapper.selectCount(
                new LambdaQueryWrapper<UserBadge>()
                        .eq(UserBadge::getUserId, userId)
        );

        int logCount = huntLogMapper.selectCount(
                new LambdaQueryWrapper<HuntLog>()
                        .eq(HuntLog::getUserId, userId)
                        .eq(HuntLog::getLogType, 4)
                        .eq(HuntLog::getStatus, 1)
                        .eq(HuntLog::getDeleted, 0)
        );

        int favoriteCount = favoriteMapper.selectCount(
                new LambdaQueryWrapper<Favorite>()
                        .eq(Favorite::getUserId, userId)
        );

        int nextLevelExp = user.getLevel() * 100;

        return UserInfoVO.builder()
                .id(user.getId())
                .username(user.getUsername())
                .nickname(user.getNickname())
                .avatar(user.getAvatar())
                .email(user.getEmail())
                .phone(user.getPhone())
                .gender(user.getGender())
                .birthday(user.getBirthday())
                .signature(user.getSignature())
                .points(user.getPoints())
                .level(user.getLevel())
                .experience(user.getExperience())
                .nextLevelExperience(nextLevelExp)
                .createdTreasureCount(createdCount)
                .foundTreasureCount(foundCount)
                .badgeCount(badgeCount)
                .logCount(logCount)
                .favoriteCount(favoriteCount)
                .roles(roleCodes)
                .createdTime(user.getCreatedTime())
                .build();
    }

    @Override
    public List<UserBadgeVO> getUserBadges(Long userId) {
        List<UserBadge> userBadges = userBadgeMapper.selectList(
                new LambdaQueryWrapper<UserBadge>()
                        .eq(UserBadge::getUserId, userId)
                        .orderByDesc(UserBadge::getUnlockTime)
        );

        if (userBadges.isEmpty()) {
            return new ArrayList<>();
        }

        List<Long> badgeIds = userBadges.stream()
                .map(UserBadge::getBadgeId)
                .collect(Collectors.toList());

        List<Badge> badges = badgeMapper.selectList(
                new LambdaQueryWrapper<Badge>().in(Badge::getId, badgeIds)
        );

        Map<Long, Badge> badgeMap = badges.stream()
                .collect(Collectors.toMap(Badge::getId, b -> b));

        return userBadges.stream()
                .map(ub -> {
                    Badge badge = badgeMap.get(ub.getBadgeId());
                    if (badge == null) return null;
                    return UserBadgeVO.builder()
                            .id(ub.getId())
                            .badgeId(badge.getId())
                            .badgeName(badge.getBadgeName())
                            .badgeCode(badge.getBadgeCode())
                            .description(badge.getDescription())
                            .badgeType(badge.getBadgeType())
                            .rarity(badge.getRarity())
                            .iconUrl(badge.getIconUrl())
                            .rewardPoints(badge.getRewardPoints())
                            .unlockTime(ub.getUnlockTime())
                            .isDisplayed(ub.getIsDisplayed())
                            .build();
                })
                .filter(Objects::nonNull)
                .collect(Collectors.toList());
    }

    @Override
    public PageResult<TimelineVO> getTimeline(Long userId, Integer pageNum, Integer pageSize, Long currentUserId) {
        LambdaQueryWrapper<Timeline> wrapper = new LambdaQueryWrapper<>();
        if (userId != null) {
            wrapper.eq(Timeline::getUserId, userId);
        }
        wrapper.eq(Timeline::getStatus, 1)
                .eq(Timeline::getDeleted, 0)
                .orderByDesc(Timeline::getCreatedTime);

        Page<Timeline> page = new Page<>(pageNum, pageSize);
        Page<Timeline> resultPage = timelineMapper.selectPage(page, wrapper);

        if (resultPage.getRecords().isEmpty()) {
            return PageResult.of(new ArrayList<>(), 0L, 1L, 10L);
        }

        List<Long> userIds = resultPage.getRecords().stream()
                .map(Timeline::getUserId)
                .distinct()
                .collect(Collectors.toList());

        List<SysUser> users = userMapper.selectList(
                new LambdaQueryWrapper<SysUser>().in(SysUser::getId, userIds)
        );
        Map<Long, SysUser> userMap = users.stream()
                .collect(Collectors.toMap(SysUser::getId, u -> u));

        Set<Long> likedTimelineIds = new HashSet<>();
        if (currentUserId != null) {
            List<Long> timelineIds = resultPage.getRecords().stream()
                    .map(Timeline::getId)
                    .collect(Collectors.toList());
            List<LikeRecord> likeRecords = likeRecordMapper.selectList(
                    new LambdaQueryWrapper<LikeRecord>()
                            .eq(LikeRecord::getUserId, currentUserId)
                            .eq(LikeRecord::getTargetType, Constant.TargetType.LOG)
                            .in(LikeRecord::getTargetId, timelineIds)
            );
            likedTimelineIds = likeRecords.stream()
                    .map(LikeRecord::getTargetId)
                    .collect(Collectors.toSet());
        }

        Set<Long> finalLikedTimelineIds = likedTimelineIds;
        List<TimelineVO> voList = resultPage.getRecords().stream()
                .map(timeline -> {
                    TimelineVO.TimelineVOBuilder builder = TimelineVO.builder();
                    BeanUtils.copyProperties(timeline, builder);

                    if (StrUtil.isNotBlank(timeline.getImageUrls())) {
                        try {
                            JSONArray jsonArray = JSON.parseArray(timeline.getImageUrls());
                            builder.imageUrls(jsonArray.toJavaList(String.class));
                        } catch (Exception e) {
                            builder.imageUrls(new ArrayList<>());
                        }
                    }

                    SysUser user = userMap.get(timeline.getUserId());
                    if (user != null) {
                        builder.user(UserSimpleVO.builder()
                                .id(user.getId())
                                .username(user.getUsername())
                                .nickname(user.getNickname())
                                .avatar(user.getAvatar())
                                .level(user.getLevel())
                                .build());
                    }

                    builder.isLiked(finalLikedTimelineIds.contains(timeline.getId()));

                    return builder.build();
                })
                .collect(Collectors.toList());

        return PageResult.of(voList, resultPage.getTotal(), resultPage.getCurrent(), resultPage.getSize());
    }

    @Override
    public List<PointsRecordVO> getPointsHistory(Long userId, Integer pageNum, Integer pageSize) {
        LambdaQueryWrapper<PointsRecord> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(PointsRecord::getUserId, userId)
                .orderByDesc(PointsRecord::getCreatedTime);

        Page<PointsRecord> page = new Page<>(pageNum, pageSize);
        Page<PointsRecord> resultPage = pointsRecordMapper.selectPage(page, wrapper);

        return resultPage.getRecords().stream()
                .map(record -> PointsRecordVO.builder()
                        .id(record.getId())
                        .points(record.getPoints())
                        .balance(record.getBalance())
                        .recordType(record.getRecordType())
                        .description(record.getDescription())
                        .createdTime(record.getCreatedTime())
                        .build())
                .collect(Collectors.toList());
    }

    @Override
    public CheckinStatusVO getCheckinStatus(Long userId) {
        LocalDate today = LocalDate.now();

        LambdaQueryWrapper<CheckinRecord> todayWrapper = new LambdaQueryWrapper<>();
        todayWrapper.eq(CheckinRecord::getUserId, userId)
                .eq(CheckinRecord::getCheckinDate, today);
        boolean todayChecked = checkinRecordMapper.selectCount(todayWrapper) > 0;

        int continuousDays = 0;
        LocalDate checkDate = today;
        while (true) {
            LambdaQueryWrapper<CheckinRecord> wrapper = new LambdaQueryWrapper<>();
            wrapper.eq(CheckinRecord::getUserId, userId)
                    .eq(CheckinRecord::getCheckinDate, checkDate);
            if (checkinRecordMapper.selectCount(wrapper) > 0) {
                continuousDays++;
                checkDate = checkDate.minusDays(1);
            } else {
                break;
            }
        }

        YearMonth yearMonth = YearMonth.from(today);
        LocalDate monthStart = yearMonth.atDay(1);
        LocalDate monthEnd = yearMonth.atEndOfMonth();

        LambdaQueryWrapper<CheckinRecord> monthWrapper = new LambdaQueryWrapper<>();
        monthWrapper.eq(CheckinRecord::getUserId, userId)
                .ge(CheckinRecord::getCheckinDate, monthStart)
                .le(CheckinRecord::getCheckinDate, monthEnd);
        int thisMonthDays = checkinRecordMapper.selectCount(monthWrapper).intValue();

        return CheckinStatusVO.builder()
                .todayChecked(todayChecked)
                .continuousDays(continuousDays)
                .thisMonthDays(thisMonthDays)
                .build();
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public CheckinResultVO checkin(Long userId) {
        CheckinStatusVO status = getCheckinStatus(userId);
        if (status.getTodayChecked()) {
            return CheckinResultVO.builder()
                    .success(false)
                    .continuousDays(status.getContinuousDays())
                    .rewardPoints(0)
                    .message("今日已签到")
                    .build();
        }

        LocalDate today = LocalDate.now();
        LocalDate yesterday = today.minusDays(1);

        LambdaQueryWrapper<CheckinRecord> yesterdayWrapper = new LambdaQueryWrapper<>();
        yesterdayWrapper.eq(CheckinRecord::getUserId, userId)
                .eq(CheckinRecord::getCheckinDate, yesterday);
        boolean checkedYesterday = checkinRecordMapper.selectCount(yesterdayWrapper) > 0;

        int continuousDays = checkedYesterday ? status.getContinuousDays() + 1 : 1;

        int basePoints = 10;
        int maxPoints = 50;
        int rewardPoints = Math.min(basePoints + (continuousDays - 1) * 2, maxPoints);

        CheckinRecord record = new CheckinRecord();
        record.setUserId(userId);
        record.setCheckinDate(today);
        record.setCheckinTime(LocalDateTime.now());
        record.setContinuousDays(continuousDays);
        record.setRewardPoints(rewardPoints);
        checkinRecordMapper.insert(record);

        pointsService.addPoints(
                userId,
                Constant.PointsType.CONTINUOUS_CHECKIN,
                rewardPoints,
                "连续签到" + continuousDays + "天",
                null,
                null
        );

        Timeline timeline = new Timeline();
        timeline.setUserId(userId);
        timeline.setTimelineType(Constant.TimelineType.CHECKIN);
        timeline.setTitle("每日签到");
        timeline.setContent("连续签到" + continuousDays + "天，获得" + rewardPoints + "积分");
        timeline.setStatus(1);
        timelineMapper.insert(timeline);

        log.info("用户 {} 签到成功: continuousDays={}, rewardPoints={}", userId, continuousDays, rewardPoints);

        return CheckinResultVO.builder()
                .success(true)
                .continuousDays(continuousDays)
                .rewardPoints(rewardPoints)
                .message("签到成功，获得" + rewardPoints + "积分")
                .build();
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void updateDisplayBadge(Long badgeId, Long userId, Boolean isDisplayed) {
        LambdaQueryWrapper<UserBadge> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(UserBadge::getUserId, userId)
                .eq(UserBadge::getBadgeId, badgeId);
        UserBadge userBadge = userBadgeMapper.selectOne(wrapper);

        if (userBadge == null) {
            throw new BusinessException("未拥有此徽章");
        }

        userBadge.setIsDisplayed(isDisplayed ? 1 : 0);
        userBadgeMapper.updateById(userBadge);
    }

    @Override
    public List<BadgeVO> getAllBadges(Long userId) {
        List<Badge> allBadges = badgeMapper.selectList(
                new LambdaQueryWrapper<Badge>()
                        .eq(Badge::getStatus, 1)
                        .eq(Badge::getDeleted, 0)
                        .orderByAsc(Badge::getSortOrder)
        );

        if (userId == null) {
            return allBadges.stream()
                    .map(badge -> BadgeVO.builder()
                            .id(badge.getId())
                            .badgeName(badge.getBadgeName())
                            .badgeCode(badge.getBadgeCode())
                            .description(badge.getDescription())
                            .badgeType(badge.getBadgeType())
                            .rarity(badge.getRarity())
                            .iconUrl(badge.getIconUrl())
                            .unlockCondition(badge.getUnlockCondition())
                            .conditionType(badge.getConditionType())
                            .conditionValue(badge.getConditionValue())
                            .rewardPoints(badge.getRewardPoints())
                            .isOwned(false)
                            .build())
                    .collect(Collectors.toList());
        }

        List<UserBadge> userBadges = userBadgeMapper.selectList(
                new LambdaQueryWrapper<UserBadge>()
                        .eq(UserBadge::getUserId, userId)
        );

        Set<Long> ownedBadgeIds = userBadges.stream()
                .map(UserBadge::getBadgeId)
                .collect(Collectors.toSet());

        int createdCount = treasureMapper.selectCount(
                new LambdaQueryWrapper<Treasure>()
                        .eq(Treasure::getUserId, userId)
                        .eq(Treasure::getIsPublished, 1)
                        .eq(Treasure::getAuditStatus, Constant.AuditStatus.APPROVED)
                        .eq(Treasure::getDeleted, 0)
        ).intValue();

        int foundCount = treasureHuntMapper.selectCount(
                new LambdaQueryWrapper<TreasureHunt>()
                        .eq(TreasureHunt::getUserId, userId)
                        .eq(TreasureHunt::getHuntStatus, Constant.HuntStatus.FOUND)
                        .eq(TreasureHunt::getDeleted, 0)
        ).intValue();

        SysUser user = userMapper.selectById(userId);
        int points = user != null ? user.getPoints() : 0;

        CheckinStatusVO checkinStatus = getCheckinStatus(userId);
        int continuousDays = checkinStatus.getContinuousDays();

        int logCount = huntLogMapper.selectCount(
                new LambdaQueryWrapper<HuntLog>()
                        .eq(HuntLog::getUserId, userId)
                        .eq(HuntLog::getLogType, 4)
                        .eq(HuntLog::getStatus, 1)
                        .eq(HuntLog::getDeleted, 0)
        ).intValue();

        int finalCreatedCount = createdCount;
        int finalFoundCount = foundCount;
        int finalPoints = points;
        int finalContinuousDays = continuousDays;
        int finalLogCount = logCount;

        return allBadges.stream()
                .map(badge -> {
                    BadgeVO.BadgeVOBuilder builder = BadgeVO.builder();
                    BeanUtils.copyProperties(badge, builder);
                    builder.isOwned(ownedBadgeIds.contains(badge.getId()));

                    int currentValue = 0;
                    if (badge.getConditionType() != null) {
                        switch (badge.getConditionType()) {
                            case 1:
                                currentValue = finalCreatedCount;
                                break;
                            case 2:
                                currentValue = finalFoundCount;
                                break;
                            case 3:
                                currentValue = finalPoints;
                                break;
                            case 4:
                                currentValue = finalContinuousDays;
                                break;
                            case 6:
                                currentValue = finalLogCount;
                                break;
                        }
                    }
                    builder.currentValue(currentValue);

                    return builder.build();
                })
                .collect(Collectors.toList());
    }
}
