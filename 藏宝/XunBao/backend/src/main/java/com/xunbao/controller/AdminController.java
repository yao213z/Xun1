package com.xunbao.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.xunbao.common.Constant;
import com.xunbao.common.PageResult;
import com.xunbao.common.Result;
import com.xunbao.entity.*;
import com.xunbao.mapper.*;
import com.xunbao.security.CustomUserDetails;
import com.xunbao.service.TreasureService;
import io.swagger.annotations.Api;
import io.swagger.annotations.ApiOperation;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import javax.annotation.Resource;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

@Api(tags = "后台管理")
@RestController
@RequestMapping("/admin")
@PreAuthorize("hasAnyRole('SUPER_ADMIN','ADMIN','AUDITOR')")
public class AdminController {

    @Resource
    private TreasureMapper treasureMapper;

    @Resource
    private HuntLogMapper huntLogMapper;

    @Resource
    private ReportMapper reportMapper;

    @Resource
    private SysUserMapper userMapper;

    @Resource
    private AuditRecordMapper auditRecordMapper;

    @Resource
    private TreasureService treasureService;

    @ApiOperation("获取待审核藏宝列表")
    @GetMapping("/treasure-audit/list")
    public Result<PageResult<Treasure>> getPendingTreasures(
            @RequestParam(required = false, defaultValue = "0") Integer auditStatus,
            @RequestParam(required = false, defaultValue = "1") Integer pageNum,
            @RequestParam(required = false, defaultValue = "10") Integer pageSize) {
        
        LambdaQueryWrapper<Treasure> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Treasure::getIsPublished, 1)
                .eq(Treasure::getDeleted, 0);
        
        if (auditStatus != null) {
            wrapper.eq(Treasure::getAuditStatus, auditStatus);
        }
        
        wrapper.orderByDesc(Treasure::getPublishTime);

        Page<Treasure> page = new Page<>(pageNum, pageSize);
        Page<Treasure> resultPage = treasureMapper.selectPage(page, wrapper);

        return Result.success(PageResult.of(
                resultPage.getRecords(),
                resultPage.getTotal(),
                resultPage.getCurrent(),
                resultPage.getSize()
        ));
    }

    @ApiOperation("审核藏宝")
    @PostMapping("/treasure-audit/{treasureId}")
    public Result<Void> auditTreasure(@PathVariable Long treasureId,
                                        @RequestParam Integer auditStatus,
                                        @RequestParam(required = false) String auditRemark,
                                        @AuthenticationPrincipal CustomUserDetails userDetails) {
        
        if (auditStatus != Constant.AuditStatus.APPROVED && auditStatus != Constant.AuditStatus.REJECTED) {
            return Result.error("无效的审核状态");
        }

        treasureService.auditTreasure(treasureId, auditStatus, auditRemark, userDetails.getId());

        return Result.success("审核成功");
    }

    @ApiOperation("获取待审核日志列表")
    @GetMapping("/log-audit/list")
    public Result<PageResult<HuntLog>> getPendingLogs(
            @RequestParam(required = false, defaultValue = "2") Integer status,
            @RequestParam(required = false, defaultValue = "1") Integer pageNum,
            @RequestParam(required = false, defaultValue = "10") Integer pageSize) {
        
        LambdaQueryWrapper<HuntLog> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(HuntLog::getDeleted, 0);
        
        if (status != null) {
            wrapper.eq(HuntLog::getStatus, status);
        }
        
        wrapper.orderByDesc(HuntLog::getCreatedTime);

        Page<HuntLog> page = new Page<>(pageNum, pageSize);
        Page<HuntLog> resultPage = huntLogMapper.selectPage(page, wrapper);

        return Result.success(PageResult.of(
                resultPage.getRecords(),
                resultPage.getTotal(),
                resultPage.getCurrent(),
                resultPage.getSize()
        ));
    }

    @ApiOperation("审核日志")
    @PostMapping("/log-audit/{logId}")
    public Result<Void> auditLog(@PathVariable Long logId,
                                  @RequestParam Integer status,
                                  @RequestParam(required = false) String remark,
                                  @AuthenticationPrincipal CustomUserDetails userDetails) {
        
        HuntLog log = huntLogMapper.selectById(logId);
        if (log == null) {
            return Result.error("日志不存在");
        }

        log.setStatus(status);
        huntLogMapper.updateById(log);

        AuditRecord auditRecord = new AuditRecord();
        auditRecord.setTargetType(Constant.TargetType.LOG);
        auditRecord.setTargetId(logId);
        auditRecord.setAuditUserId(userDetails.getId());
        auditRecord.setAuditStatus(status == 1 ? Constant.AuditStatus.APPROVED : Constant.AuditStatus.REJECTED);
        auditRecord.setAuditRemark(remark);
        auditRecord.setAuditTime(LocalDateTime.now());
        auditRecordMapper.insert(auditRecord);

        return Result.success("审核成功");
    }

    @ApiOperation("获取举报列表")
    @GetMapping("/report/list")
    public Result<PageResult<Report>> getReports(
            @RequestParam(required = false) Integer processStatus,
            @RequestParam(required = false, defaultValue = "1") Integer pageNum,
            @RequestParam(required = false, defaultValue = "10") Integer pageSize) {
        
        LambdaQueryWrapper<Report> wrapper = new LambdaQueryWrapper<>();
        
        if (processStatus != null) {
            wrapper.eq(Report::getProcessStatus, processStatus);
        }
        
        wrapper.orderByDesc(Report::getCreatedTime);

        Page<Report> page = new Page<>(pageNum, pageSize);
        Page<Report> resultPage = reportMapper.selectPage(page, wrapper);

        return Result.success(PageResult.of(
                resultPage.getRecords(),
                resultPage.getTotal(),
                resultPage.getCurrent(),
                resultPage.getSize()
        ));
    }

    @ApiOperation("处理举报")
    @PostMapping("/report/{reportId}/process")
    public Result<Void> processReport(@PathVariable Long reportId,
                                        @RequestParam Integer processStatus,
                                        @RequestParam(required = false) String processRemark,
                                        @AuthenticationPrincipal CustomUserDetails userDetails) {
        
        Report report = reportMapper.selectById(reportId);
        if (report == null) {
            return Result.error("举报记录不存在");
        }

        report.setProcessStatus(processStatus);
        report.setProcessRemark(processRemark);
        report.setProcessUserId(userDetails.getId());
        report.setProcessTime(LocalDateTime.now());
        reportMapper.updateById(report);

        if (report.getTargetType() == Constant.TargetType.LOG && processStatus == 1) {
            HuntLog log = huntLogMapper.selectById(report.getTargetId());
            if (log != null) {
                log.setStatus(0);
                huntLogMapper.updateById(log);
            }
        } else if (report.getTargetType() == Constant.TargetType.USER && processStatus == 1) {
            SysUser user = userMapper.selectById(report.getTargetId());
            if (user != null) {
                user.setStatus(Constant.UserStatus.DISABLED);
                userMapper.updateById(user);
            }
        }

        return Result.success("处理成功");
    }

    @ApiOperation("获取用户列表")
    @GetMapping("/user/list")
    public Result<PageResult<SysUser>> getUserList(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) Integer status,
            @RequestParam(required = false, defaultValue = "1") Integer pageNum,
            @RequestParam(required = false, defaultValue = "10") Integer pageSize) {
        
        LambdaQueryWrapper<SysUser> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(SysUser::getDeleted, 0);
        
        if (keyword != null && !keyword.isEmpty()) {
            wrapper.and(w -> w.like(SysUser::getUsername, keyword)
                    .or().like(SysUser::getNickname, keyword)
                    .or().like(SysUser::getEmail, keyword));
        }
        
        if (status != null) {
            wrapper.eq(SysUser::getStatus, status);
        }
        
        wrapper.orderByDesc(SysUser::getCreatedTime);

        Page<SysUser> page = new Page<>(pageNum, pageSize);
        Page<SysUser> resultPage = userMapper.selectPage(page, wrapper);

        return Result.success(PageResult.of(
                resultPage.getRecords(),
                resultPage.getTotal(),
                resultPage.getCurrent(),
                resultPage.getSize()
        ));
    }

    @ApiOperation("启用/禁用用户")
    @PutMapping("/user/{userId}/status")
    public Result<Void> updateUserStatus(@PathVariable Long userId,
                                           @RequestParam Integer status,
                                           @AuthenticationPrincipal CustomUserDetails userDetails) {
        
        if (userId.equals(userDetails.getId())) {
            return Result.error("不能修改自己的状态");
        }

        SysUser user = userMapper.selectById(userId);
        if (user == null) {
            return Result.error("用户不存在");
        }

        user.setStatus(status);
        userMapper.updateById(user);

        return Result.success("操作成功");
    }

    @ApiOperation("获取统计数据")
    @GetMapping("/dashboard")
    public Result<Map<String, Object>> getDashboard() {
        Map<String, Object> result = new HashMap<>();

        LambdaQueryWrapper<Treasure> treasureWrapper = new LambdaQueryWrapper<>();
        treasureWrapper.eq(Treasure::getDeleted, 0);
        result.put("totalTreasures", treasureMapper.selectCount(treasureWrapper));

        LambdaQueryWrapper<Treasure> pendingTreasureWrapper = new LambdaQueryWrapper<>();
        pendingTreasureWrapper.eq(Treasure::getAuditStatus, Constant.AuditStatus.PENDING)
                .eq(Treasure::getIsPublished, 1)
                .eq(Treasure::getDeleted, 0);
        result.put("pendingTreasures", treasureMapper.selectCount(pendingTreasureWrapper));

        LambdaQueryWrapper<SysUser> userWrapper = new LambdaQueryWrapper<>();
        userWrapper.eq(SysUser::getDeleted, 0);
        result.put("totalUsers", userMapper.selectCount(userWrapper));

        LambdaQueryWrapper<Report> reportWrapper = new LambdaQueryWrapper<>();
        reportWrapper.eq(Report::getProcessStatus, 0);
        result.put("pendingReports", reportMapper.selectCount(reportWrapper));

        return Result.success(result);
    }
}
