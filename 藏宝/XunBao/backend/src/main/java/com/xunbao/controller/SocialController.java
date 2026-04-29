package com.xunbao.controller;

import com.xunbao.common.PageResult;
import com.xunbao.common.Result;
import com.xunbao.dto.CommentCreateDTO;
import com.xunbao.dto.PostCreateDTO;
import com.xunbao.dto.ReportCreateDTO;
import com.xunbao.security.CustomUserDetails;
import com.xunbao.service.SocialService;
import com.xunbao.vo.CommentVO;
import com.xunbao.vo.PostVO;
import io.swagger.annotations.Api;
import io.swagger.annotations.ApiOperation;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import javax.annotation.Resource;
import java.util.List;

@Api(tags = "社交管理")
@RestController
@RequestMapping("/social")
public class SocialController {

    @Resource
    private SocialService socialService;

    @ApiOperation("发布社交贴")
    @PostMapping("/post")
    @PreAuthorize("isAuthenticated()")
    public Result<Long> createPost(@Validated @RequestBody PostCreateDTO dto,
                                     @AuthenticationPrincipal CustomUserDetails userDetails) {
        Long postId = socialService.createPost(dto, userDetails.getId());
        return Result.success("发布成功", postId);
    }

    @ApiOperation("获取社交贴列表")
    @GetMapping("/post/list")
    public Result<PageResult<PostVO>> getPostList(
            @RequestParam(required = false, defaultValue = "1") Integer pageNum,
            @RequestParam(required = false, defaultValue = "10") Integer pageSize,
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        Long currentUserId = userDetails != null ? userDetails.getId() : null;
        PageResult<PostVO> result = socialService.getPostList(pageNum, pageSize, currentUserId);
        return Result.success(result);
    }

    @ApiOperation("获取社交贴详情")
    @GetMapping("/post/{postId}")
    public Result<PostVO> getPostDetail(@PathVariable Long postId,
                                          @AuthenticationPrincipal CustomUserDetails userDetails) {
        Long currentUserId = userDetails != null ? userDetails.getId() : null;
        PostVO vo = socialService.getPostDetail(postId, currentUserId);
        return Result.success(vo);
    }

    @ApiOperation("删除社交贴")
    @DeleteMapping("/post/{postId}")
    @PreAuthorize("isAuthenticated()")
    public Result<Void> deletePost(@PathVariable Long postId,
                                     @AuthenticationPrincipal CustomUserDetails userDetails) {
        socialService.deletePost(postId, userDetails.getId());
        return Result.success("删除成功");
    }

    @ApiOperation("发表评论")
    @PostMapping("/comment")
    @PreAuthorize("isAuthenticated()")
    public Result<Long> createComment(@Validated @RequestBody CommentCreateDTO dto,
                                        @AuthenticationPrincipal CustomUserDetails userDetails) {
        Long commentId = socialService.createComment(dto, userDetails.getId());
        return Result.success("评论成功", commentId);
    }

    @ApiOperation("获取评论列表")
    @GetMapping("/comment/list")
    public Result<List<CommentVO>> getComments(
            @RequestParam Integer targetType,
            @RequestParam Long targetId,
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        Long currentUserId = userDetails != null ? userDetails.getId() : null;
        List<CommentVO> result = socialService.getComments(targetType, targetId, currentUserId);
        return Result.success(result);
    }

    @ApiOperation("删除评论")
    @DeleteMapping("/comment/{commentId}")
    @PreAuthorize("isAuthenticated()")
    public Result<Void> deleteComment(@PathVariable Long commentId,
                                        @AuthenticationPrincipal CustomUserDetails userDetails) {
        socialService.deleteComment(commentId, userDetails.getId());
        return Result.success("删除成功");
    }

    @ApiOperation("点赞/取消点赞")
    @PostMapping("/like")
    @PreAuthorize("isAuthenticated()")
    public Result<Void> toggleLike(
            @RequestParam Integer targetType,
            @RequestParam Long targetId,
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        socialService.toggleLike(targetType, targetId, userDetails.getId());
        return Result.success("操作成功");
    }

    @ApiOperation("举报")
    @PostMapping("/report")
    @PreAuthorize("isAuthenticated()")
    public Result<Void> createReport(@Validated @RequestBody ReportCreateDTO dto,
                                       @AuthenticationPrincipal CustomUserDetails userDetails) {
        socialService.createReport(dto, userDetails.getId());
        return Result.success("举报已提交");
    }

    @ApiOperation("获取我的社交贴")
    @GetMapping("/post/my")
    @PreAuthorize("isAuthenticated()")
    public Result<PageResult<PostVO>> getMyPosts(
            @RequestParam(required = false, defaultValue = "1") Integer pageNum,
            @RequestParam(required = false, defaultValue = "10") Integer pageSize,
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        PageResult<PostVO> result = socialService.getMyPosts(
                userDetails.getId(), pageNum, pageSize, userDetails.getId());
        return Result.success(result);
    }

    @ApiOperation("获取用户的社交贴")
    @GetMapping("/post/user/{userId}")
    public Result<List<PostVO>> getPostsByUserId(
            @PathVariable Long userId,
            @RequestParam(required = false, defaultValue = "1") Integer pageNum,
            @RequestParam(required = false, defaultValue = "10") Integer pageSize,
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        Long currentUserId = userDetails != null ? userDetails.getId() : null;
        List<PostVO> result = socialService.getPostsByUserId(userId, pageNum, pageSize, currentUserId);
        return Result.success(result);
    }
}
