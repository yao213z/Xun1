package com.xunbao.service;

import com.xunbao.common.PageResult;
import com.xunbao.vo.*;

import java.util.List;

public interface UserService {

    UserInfoVO getUserProfile(Long userId, Long currentUserId);

    List<UserBadgeVO> getUserBadges(Long userId);

    PageResult<TimelineVO> getTimeline(Long userId, Integer pageNum, Integer pageSize, Long currentUserId);

    List<PointsRecordVO> getPointsHistory(Long userId, Integer pageNum, Integer pageSize);

    CheckinStatusVO getCheckinStatus(Long userId);

    CheckinResultVO checkin(Long userId);

    void updateDisplayBadge(Long badgeId, Long userId, Boolean isDisplayed);

    List<BadgeVO> getAllBadges(Long userId);
}
