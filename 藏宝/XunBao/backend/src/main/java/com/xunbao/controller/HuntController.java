package com.xunbao.controller;

import com.xunbao.common.Result;
import com.xunbao.dto.VerifyTreasureDTO;
import com.xunbao.security.CustomUserDetails;
import com.xunbao.service.HuntService;
import com.xunbao.vo.HuntVO;
import io.swagger.annotations.Api;
import io.swagger.annotations.ApiOperation;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import javax.annotation.Resource;
import java.math.BigDecimal;
import java.util.List;

@Api(tags = "寻宝管理")
@RestController
@RequestMapping("/hunt")
public class HuntController {

    @Resource
    private HuntService huntService;

    @ApiOperation("开始寻宝")
    @PostMapping("/start")
    @PreAuthorize("isAuthenticated()")
    public Result<HuntVO> startHunt(@RequestParam Long treasureId,
                                      @AuthenticationPrincipal CustomUserDetails userDetails) {
        HuntVO vo = huntService.startHunt(treasureId, userDetails.getId());
        return Result.success("开始寻宝", vo);
    }

    @ApiOperation("获取寻宝详情")
    @GetMapping("/{huntId}")
    @PreAuthorize("isAuthenticated()")
    public Result<HuntVO> getHuntDetail(@PathVariable Long huntId,
                                          @AuthenticationPrincipal CustomUserDetails userDetails) {
        HuntVO vo = huntService.getHuntDetail(huntId, userDetails.getId());
        return Result.success(vo);
    }

    @ApiOperation("根据藏宝ID获取寻宝记录")
    @GetMapping("/treasure/{treasureId}")
    @PreAuthorize("isAuthenticated()")
    public Result<HuntVO> getHuntByTreasureId(@PathVariable Long treasureId,
                                                 @AuthenticationPrincipal CustomUserDetails userDetails) {
        HuntVO vo = huntService.getHuntByTreasureId(treasureId, userDetails.getId());
        return Result.success(vo);
    }

    @ApiOperation("解锁线索")
    @PostMapping("/unlock-clue")
    @PreAuthorize("isAuthenticated()")
    public Result<Void> unlockClue(@RequestParam Long huntId,
                                     @RequestParam Long clueId,
                                     @RequestParam(required = false) BigDecimal latitude,
                                     @RequestParam(required = false) BigDecimal longitude,
                                     @AuthenticationPrincipal CustomUserDetails userDetails) {
        huntService.unlockClue(huntId, clueId, latitude, longitude, userDetails.getId());
        return Result.success("线索解锁成功");
    }

    @ApiOperation("验证找到藏宝")
    @PostMapping("/verify")
    @PreAuthorize("isAuthenticated()")
    public Result<Void> verifyTreasure(@Validated @RequestBody VerifyTreasureDTO dto,
                                         @AuthenticationPrincipal CustomUserDetails userDetails) {
        boolean success = huntService.verifyTreasure(dto, userDetails.getId());
        if (success) {
            return Result.success("恭喜你找到宝藏！积分已发放");
        } else {
            return Result.error("验证失败");
        }
    }

    @ApiOperation("放弃寻宝")
    @PutMapping("/{huntId}/give-up")
    @PreAuthorize("isAuthenticated()")
    public Result<Void> giveUpHunt(@PathVariable Long huntId,
                                     @AuthenticationPrincipal CustomUserDetails userDetails) {
        huntService.giveUpHunt(huntId, userDetails.getId());
        return Result.success("已放弃寻宝");
    }

    @ApiOperation("获取我的寻宝记录")
    @GetMapping("/my-list")
    @PreAuthorize("isAuthenticated()")
    public Result<List<HuntVO>> getMyHunts(
            @RequestParam(required = false) Integer huntStatus,
            @RequestParam(required = false, defaultValue = "1") Integer pageNum,
            @RequestParam(required = false, defaultValue = "10") Integer pageSize,
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        List<HuntVO> result = huntService.getMyHunts(userDetails.getId(), huntStatus, pageNum, pageSize);
        return Result.success(result);
    }
}
