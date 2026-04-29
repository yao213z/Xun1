package com.xunbao.controller;

import com.xunbao.common.PageResult;
import com.xunbao.common.Result;
import com.xunbao.dto.TreasureCreateDTO;
import com.xunbao.dto.TreasureQueryDTO;
import com.xunbao.security.CustomUserDetails;
import com.xunbao.service.TreasureService;
import com.xunbao.vo.ClueVO;
import com.xunbao.vo.TreasureVO;
import io.swagger.annotations.Api;
import io.swagger.annotations.ApiOperation;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import javax.annotation.Resource;
import java.math.BigDecimal;
import java.util.List;

@Api(tags = "藏宝管理")
@RestController
@RequestMapping("/treasure")
public class TreasureController {

    @Resource
    private TreasureService treasureService;

    @ApiOperation("获取藏宝列表")
    @GetMapping("/list")
    public Result<PageResult<TreasureVO>> getTreasureList(TreasureQueryDTO queryDTO,
                                                              @AuthenticationPrincipal CustomUserDetails userDetails) {
        Long currentUserId = userDetails != null ? userDetails.getId() : null;
        PageResult<TreasureVO> result = treasureService.getTreasureList(queryDTO, currentUserId);
        return Result.success(result);
    }

    @ApiOperation("获取藏宝详情")
    @GetMapping("/{id}")
    public Result<TreasureVO> getTreasureDetail(@PathVariable Long id,
                                                  @AuthenticationPrincipal CustomUserDetails userDetails) {
        Long currentUserId = userDetails != null ? userDetails.getId() : null;
        TreasureVO vo = treasureService.getTreasureDetail(id, currentUserId);
        return Result.success(vo);
    }

    @ApiOperation("创建藏宝")
    @PostMapping
    @PreAuthorize("isAuthenticated()")
    public Result<Long> createTreasure(@Validated @RequestBody TreasureCreateDTO dto,
                                         @AuthenticationPrincipal CustomUserDetails userDetails) {
        Long treasureId = treasureService.createTreasure(dto, userDetails.getId());
        return Result.success("创建成功", treasureId);
    }

    @ApiOperation("更新藏宝")
    @PutMapping("/{id}")
    @PreAuthorize("isAuthenticated()")
    public Result<Void> updateTreasure(@PathVariable Long id,
                                         @Validated @RequestBody TreasureCreateDTO dto,
                                         @AuthenticationPrincipal CustomUserDetails userDetails) {
        treasureService.updateTreasure(id, dto, userDetails.getId());
        return Result.success("更新成功");
    }

    @ApiOperation("发布藏宝")
    @PutMapping("/{id}/publish")
    @PreAuthorize("isAuthenticated()")
    public Result<Void> publishTreasure(@PathVariable Long id,
                                          @AuthenticationPrincipal CustomUserDetails userDetails) {
        treasureService.publishTreasure(id, userDetails.getId());
        return Result.success("发布成功，等待审核");
    }

    @ApiOperation("删除藏宝")
    @DeleteMapping("/{id}")
    @PreAuthorize("isAuthenticated()")
    public Result<Void> deleteTreasure(@PathVariable Long id,
                                         @AuthenticationPrincipal CustomUserDetails userDetails) {
        treasureService.deleteTreasure(id, userDetails.getId());
        return Result.success("删除成功");
    }

    @ApiOperation("获取附近的藏宝")
    @GetMapping("/nearby")
    public Result<List<TreasureVO>> getNearbyTreasures(@RequestParam BigDecimal latitude,
                                                          @RequestParam BigDecimal longitude,
                                                          @RequestParam(required = false, defaultValue = "5000") Integer radius,
                                                          @RequestParam(required = false, defaultValue = "20") Integer pageSize,
                                                          @AuthenticationPrincipal CustomUserDetails userDetails) {
        Long currentUserId = userDetails != null ? userDetails.getId() : null;
        List<TreasureVO> result = treasureService.getNearbyTreasures(latitude, longitude, radius, pageSize, currentUserId);
        return Result.success(result);
    }

    @ApiOperation("获取我发布的藏宝")
    @GetMapping("/my-created")
    @PreAuthorize("isAuthenticated()")
    public Result<List<TreasureVO>> getMyCreatedTreasures(
            @RequestParam(required = false, defaultValue = "1") Integer pageNum,
            @RequestParam(required = false, defaultValue = "10") Integer pageSize,
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        List<TreasureVO> result = treasureService.getMyCreatedTreasures(userDetails.getId(), pageNum, pageSize);
        return Result.success(result);
    }

    @ApiOperation("获取藏宝线索")
    @GetMapping("/{id}/clues")
    public Result<List<ClueVO>> getTreasureClues(@PathVariable Long id,
                                                    @AuthenticationPrincipal CustomUserDetails userDetails) {
        Long currentUserId = userDetails != null ? userDetails.getId() : null;
        List<ClueVO> result = treasureService.getTreasureClues(id, currentUserId);
        return Result.success(result);
    }

    @ApiOperation("收藏/取消收藏")
    @PostMapping("/{id}/favorite")
    @PreAuthorize("isAuthenticated()")
    public Result<Void> toggleFavorite(@PathVariable Long id,
                                         @AuthenticationPrincipal CustomUserDetails userDetails) {
        treasureService.toggleFavorite(id, userDetails.getId());
        return Result.success("操作成功");
    }

    @ApiOperation("获取我的收藏")
    @GetMapping("/my-favorites")
    @PreAuthorize("isAuthenticated()")
    public Result<List<TreasureVO>> getMyFavorites(
            @RequestParam(required = false, defaultValue = "1") Integer pageNum,
            @RequestParam(required = false, defaultValue = "10") Integer pageSize,
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        List<TreasureVO> result = treasureService.getMyFavorites(userDetails.getId(), pageNum, pageSize);
        return Result.success(result);
    }
}
