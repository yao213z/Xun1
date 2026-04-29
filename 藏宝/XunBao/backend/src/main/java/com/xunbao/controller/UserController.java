package com.xunbao.controller;

import com.xunbao.common.PageResult;
import com.xunbao.common.Result;
import com.xunbao.security.CustomUserDetails;
import com.xunbao.service.UserService;
import com.xunbao.vo.*;
import io.swagger.annotations.Api;
import io.swagger.annotations.ApiOperation;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import javax.annotation.Resource;
import java.util.List;

@Api(tags = "用户管理")
@RestController
@RequestMapping("/user")
public class UserController {

    @Resource
    private UserService userService;

    @ApiOperation("获取用户信息")
    @GetMapping("/profile")
    @PreAuthorize("isAuthenticated()")
    public Result<UserInfoVO> getMyProfile(@AuthenticationPrincipal CustomUserDetails userDetails) {
        UserInfoVO vo = userService.getUserProfile(userDetails.getId(), userDetails.getId());
        return Result.success(vo);
    }

    @ApiOperation("获取其他用户信息")
    @GetMapping("/profile/{userId}")
    public Result<UserInfoVO> getUserProfile(@PathVariable Long userId,
                                               @AuthenticationPrincipal CustomUserDetails userDetails) {
        Long currentUserId = userDetails != null ? userDetails.getId() : null;
        UserInfoVO vo = userService.getUserProfile(userId, currentUserId);
        return Result.success(vo);
    }

    @ApiOperation("获取我的徽章")
    @GetMapping("/badges")
    @PreAuthorize("isAuthenticated()")
    public Result<List<UserBadgeVO>> getMyBadges(@AuthenticationPrincipal CustomUserDetails userDetails) {
        List<UserBadgeVO> result = userService.getUserBadges(userDetails.getId());
        return Result.success(result);
    }

    @ApiOperation("获取用户徽章")
    @GetMapping("/{userId}/badges")
    public Result<List<UserBadgeVO>> getUserBadges(@PathVariable Long userId) {
        List<UserBadgeVO> result = userService.getUserBadges(userId);
        return Result.success(result);
    }

    @ApiOperation("获取所有徽章")
    @GetMapping("/badges/all")
    public Result<List<BadgeVO>> getAllBadges(@AuthenticationPrincipal CustomUserDetails userDetails) {
        Long currentUserId = userDetails != null ? userDetails.getId() : null;
        List<BadgeVO> result = userService.getAllBadges(currentUserId);
        return Result.success(result);
    }

    @ApiOperation("设置徽章展示")
    @PutMapping("/badge/{badgeId}/display")
    @PreAuthorize("isAuthenticated()")
    public Result<Void> updateDisplayBadge(@PathVariable Long badgeId,
                                             @RequestParam Boolean isDisplayed,
                                             @AuthenticationPrincipal CustomUserDetails userDetails) {
        userService.updateDisplayBadge(badgeId, userDetails.getId(), isDisplayed);
        return Result.success("设置成功");
    }

    @ApiOperation("获取动态时间轴")
    @GetMapping("/timeline")
    public Result<PageResult<TimelineVO>> getTimeline(
            @RequestParam(required = false) Long userId,
            @RequestParam(required = false, defaultValue = "1") Integer pageNum,
            @RequestParam(required = false, defaultValue = "10") Integer pageSize,
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        Long currentUserId = userDetails != null ? userDetails.getId() : null;
        PageResult<TimelineVO> result = userService.getTimeline(userId, pageNum, pageSize, currentUserId);
        return Result.success(result);
    }

    @ApiOperation("获取积分历史")
    @GetMapping("/points-history")
    @PreAuthorize("isAuthenticated()")
    public Result<List<PointsRecordVO>> getPointsHistory(
            @RequestParam(required = false, defaultValue = "1") Integer pageNum,
            @RequestParam(required = false, defaultValue = "10") Integer pageSize,
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        List<PointsRecordVO> result = userService.getPointsHistory(userDetails.getId(), pageNum, pageSize);
        return Result.success(result);
    }

    @ApiOperation("获取签到状态")
    @GetMapping("/checkin-status")
    @PreAuthorize("isAuthenticated()")
    public Result<CheckinStatusVO> getCheckinStatus(@AuthenticationPrincipal CustomUserDetails userDetails) {
        CheckinStatusVO vo = userService.getCheckinStatus(userDetails.getId());
        return Result.success(vo);
    }

    @ApiOperation("签到")
    @PostMapping("/checkin")
    @PreAuthorize("isAuthenticated()")
    public Result<CheckinResultVO> checkin(@AuthenticationPrincipal CustomUserDetails userDetails) {
        CheckinResultVO vo = userService.checkin(userDetails.getId());
        if (vo.getSuccess()) {
            return Result.success(vo.getMessage(), vo);
        } else {
            return Result.error(vo.getMessage());
        }
    }
}
