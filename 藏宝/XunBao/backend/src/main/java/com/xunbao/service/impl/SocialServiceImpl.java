package com.xunbao.service.impl;

import cn.hutool.core.util.StrUtil;
import com.alibaba.fastjson.JSON;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.xunbao.common.Constant;
import com.xunbao.common.PageResult;
import com.xunbao.dto.CommentCreateDTO;
import com.xunbao.dto.PostCreateDTO;
import com.xunbao.dto.ReportCreateDTO;
import com.xunbao.entity.*;
import com.xunbao.exception.BusinessException;
import com.xunbao.mapper.*;
import com.xunbao.service.SocialService;
import com.xunbao.vo.*;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.BeanUtils;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import javax.annotation.Resource;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Slf4j
@Service
public class SocialServiceImpl implements SocialService {

    @Resource
    private HuntLogMapper huntLogMapper;

    @Resource
    private HuntLogImageMapper huntLogImageMapper;

    @Resource
    private CommentMapper commentMapper;

    @Resource
    private LikeRecordMapper likeRecordMapper;

    @Resource
    private ReportMapper reportMapper;

    @Resource
    private SysUserMapper userMapper;

    @Resource
    private TreasureMapper treasureMapper;

    @Resource
    private TimelineMapper timelineMapper;

    @Override
    @Transactional(rollbackFor = Exception.class)
    public Long createPost(PostCreateDTO dto, Long userId) {
        HuntLog post = new HuntLog();
        post.setUserId(userId);
        post.setTreasureId(dto.getTreasureId());
        post.setLogType(4);
        post.setTitle(dto.getTitle());
        post.setContent(dto.getContent());
        post.setLocationName(dto.getLocationName());
        post.setIsSpoiler(0);
        post.setViewCount(0);
        post.setLikeCount(0);
        post.setCommentCount(0);
        post.setStatus(1);
        huntLogMapper.insert(post);

        if (dto.getImages() != null && !dto.getImages().isEmpty()) {
            for (int i = 0; i < dto.getImages().size(); i++) {
                HuntLogImage image = new HuntLogImage();
                image.setLogId(post.getId());
                image.setImageUrl(dto.getImages().get(i));
                image.setSortOrder(i);
                huntLogImageMapper.insert(image);
            }
        }

        Timeline timeline = new Timeline();
        timeline.setUserId(userId);
        timeline.setTimelineType(Constant.TimelineType.PUBLISH_LOG);
        timeline.setTargetType(Constant.TargetType.LOG);
        timeline.setTargetId(post.getId());
        timeline.setTitle("发布了新动态");
        timeline.setContent(dto.getContent());
        timeline.setLocationName(dto.getLocationName());
        if (dto.getLatitude() != null && dto.getLongitude() != null) {
            timeline.setLatitude(dto.getLatitude());
            timeline.setLongitude(dto.getLongitude());
        }
        if (dto.getImages() != null && !dto.getImages().isEmpty()) {
            timeline.setImageUrls(JSON.toJSONString(dto.getImages()));
        }
        timeline.setStatus(1);
        timelineMapper.insert(timeline);

        log.info("用户 {} 发布社交贴: postId={}", userId, post.getId());
        return post.getId();
    }

    @Override
    public PageResult<PostVO> getPostList(Integer pageNum, Integer pageSize, Long currentUserId) {
        LambdaQueryWrapper<HuntLog> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(HuntLog::getLogType, 4)
                .eq(HuntLog::getStatus, 1)
                .eq(HuntLog::getDeleted, 0)
                .orderByDesc(HuntLog::getCreatedTime);

        Page<HuntLog> page = new Page<>(pageNum, pageSize);
        Page<HuntLog> resultPage = huntLogMapper.selectPage(page, wrapper);

        List<PostVO> voList = resultPage.getRecords().stream()
                .map(post -> convertToPostVO(post, currentUserId))
                .collect(Collectors.toList());

        return PageResult.of(voList, resultPage.getTotal(), resultPage.getCurrent(), resultPage.getSize());
    }

    @Override
    public PostVO getPostDetail(Long postId, Long currentUserId) {
        HuntLog post = huntLogMapper.selectById(postId);
        if (post == null || post.getDeleted() == 1) {
            throw new BusinessException("帖子不存在");
        }

        post.setViewCount(post.getViewCount() + 1);
        huntLogMapper.updateById(post);

        return convertToPostVO(post, currentUserId);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void deletePost(Long postId, Long userId) {
        HuntLog post = huntLogMapper.selectById(postId);
        if (post == null) {
            throw new BusinessException("帖子不存在");
        }
        if (!post.getUserId().equals(userId)) {
            throw new BusinessException("无权删除此帖子");
        }

        post.setDeleted(1);
        huntLogMapper.updateById(post);

        log.info("用户 {} 删除帖子: postId={}", userId, postId);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public Long createComment(CommentCreateDTO dto, Long userId) {
        if (dto.getParentId() != null && dto.getParentId() > 0) {
            Comment parentComment = commentMapper.selectById(dto.getParentId());
            if (parentComment == null) {
                throw new BusinessException("父评论不存在");
            }
            dto.setReplyUserId(parentComment.getUserId());
        }

        Comment comment = new Comment();
        BeanUtils.copyProperties(dto, comment);
        comment.setUserId(userId);
        comment.setLikeCount(0);
        comment.setStatus(1);
        commentMapper.insert(comment);

        if (dto.getTargetType() == Constant.TargetType.LOG) {
            HuntLog post = huntLogMapper.selectById(dto.getTargetId());
            if (post != null) {
                post.setCommentCount(post.getCommentCount() + 1);
                huntLogMapper.updateById(post);
            }
        } else if (dto.getTargetType() == Constant.TargetType.TREASURE) {
            Treasure treasure = treasureMapper.selectById(dto.getTargetId());
            if (treasure != null) {
            }
        }

        log.info("用户 {} 发表评论: targetType={}, targetId={}", userId, dto.getTargetType(), dto.getTargetId());
        return comment.getId();
    }

    @Override
    public List<CommentVO> getComments(Integer targetType, Long targetId, Long currentUserId) {
        LambdaQueryWrapper<Comment> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Comment::getTargetType, targetType)
                .eq(Comment::getTargetId, targetId)
                .eq(Comment::getParentId, 0)
                .eq(Comment::getStatus, 1)
                .eq(Comment::getDeleted, 0)
                .orderByDesc(Comment::getCreatedTime);

        List<Comment> parentComments = commentMapper.selectList(wrapper);

        if (parentComments.isEmpty()) {
            return new ArrayList<>();
        }

        List<Long> parentIds = parentComments.stream()
                .map(Comment::getId)
                .collect(Collectors.toList());

        LambdaQueryWrapper<Comment> childWrapper = new LambdaQueryWrapper<>();
        childWrapper.in(Comment::getParentId, parentIds)
                .eq(Comment::getStatus, 1)
                .eq(Comment::getDeleted, 0)
                .orderByAsc(Comment::getCreatedTime);

        List<Comment> allComments = new ArrayList<>(parentComments);
        allComments.addAll(commentMapper.selectList(childWrapper));

        List<Long> allCommentIds = allComments.stream()
                .map(Comment::getId)
                .collect(Collectors.toList());

        Set<Long> likedCommentIds = new HashSet<>();
        if (currentUserId != null) {
            LambdaQueryWrapper<LikeRecord> likeWrapper = new LambdaQueryWrapper<>();
            likeWrapper.eq(LikeRecord::getUserId, currentUserId)
                    .eq(LikeRecord::getTargetType, Constant.TargetType.COMMENT)
                    .in(LikeRecord::getTargetId, allCommentIds);
            List<LikeRecord> likeRecords = likeRecordMapper.selectList(likeWrapper);
            likedCommentIds = likeRecords.stream()
                    .map(LikeRecord::getTargetId)
                    .collect(Collectors.toSet());
        }

        Map<Long, SysUser> userMap = new HashMap<>();
        for (Comment comment : allComments) {
            if (!userMap.containsKey(comment.getUserId())) {
                SysUser user = userMapper.selectById(comment.getUserId());
                if (user != null) {
                    userMap.put(user.getId(), user);
                }
            }
            if (comment.getReplyUserId() != null && !userMap.containsKey(comment.getReplyUserId())) {
                SysUser user = userMapper.selectById(comment.getReplyUserId());
                if (user != null) {
                    userMap.put(user.getId(), user);
                }
            }
        }

        Map<Long, List<Comment>> childrenMap = allComments.stream()
                .filter(c -> c.getParentId() != null && c.getParentId() > 0)
                .collect(Collectors.groupingBy(Comment::getParentId));

        Set<Long> finalLikedCommentIds = likedCommentIds;
        Map<Long, SysUser> finalUserMap = userMap;

        return parentComments.stream()
                .map(parent -> {
                    CommentVO vo = convertToCommentVO(parent, finalLikedCommentIds, finalUserMap);
                    List<Comment> children = childrenMap.getOrDefault(parent.getId(), new ArrayList<>());
                    vo.setChildren(children.stream()
                            .map(child -> convertToCommentVO(child, finalLikedCommentIds, finalUserMap))
                            .collect(Collectors.toList()));
                    return vo;
                })
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void deleteComment(Long commentId, Long userId) {
        Comment comment = commentMapper.selectById(commentId);
        if (comment == null) {
            throw new BusinessException("评论不存在");
        }
        if (!comment.getUserId().equals(userId)) {
            throw new BusinessException("无权删除此评论");
        }

        comment.setDeleted(1);
        commentMapper.updateById(comment);

        if (comment.getTargetType() == Constant.TargetType.LOG && comment.getParentId() == 0) {
            HuntLog post = huntLogMapper.selectById(comment.getTargetId());
            if (post != null && post.getCommentCount() > 0) {
                post.setCommentCount(Math.max(0, post.getCommentCount() - 1));
                huntLogMapper.updateById(post);
            }
        }

        log.info("用户 {} 删除评论: commentId={}", userId, commentId);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void toggleLike(Integer targetType, Long targetId, Long userId) {
        LambdaQueryWrapper<LikeRecord> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(LikeRecord::getUserId, userId)
                .eq(LikeRecord::getTargetType, targetType)
                .eq(LikeRecord::getTargetId, targetId);

        LikeRecord existing = likeRecordMapper.selectOne(wrapper);

        if (existing != null) {
            likeRecordMapper.deleteById(existing.getId());
            updateLikeCount(targetType, targetId, -1);
        } else {
            LikeRecord like = new LikeRecord();
            like.setUserId(userId);
            like.setTargetType(targetType);
            like.setTargetId(targetId);
            likeRecordMapper.insert(like);
            updateLikeCount(targetType, targetId, 1);
        }
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void createReport(ReportCreateDTO dto, Long userId) {
        Report report = new Report();
        BeanUtils.copyProperties(dto, report);
        report.setUserId(userId);
        report.setProcessStatus(0);
        if (dto.getImages() != null && !dto.getImages().isEmpty()) {
            report.setImageUrls(JSON.toJSONString(dto.getImages()));
        }
        reportMapper.insert(report);

        log.info("用户 {} 举报: targetType={}, targetId={}", userId, dto.getTargetType(), dto.getTargetId());
    }

    @Override
    public PageResult<PostVO> getMyPosts(Long userId, Integer pageNum, Integer pageSize, Long currentUserId) {
        LambdaQueryWrapper<HuntLog> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(HuntLog::getUserId, userId)
                .eq(HuntLog::getLogType, 4)
                .eq(HuntLog::getDeleted, 0)
                .orderByDesc(HuntLog::getCreatedTime);

        Page<HuntLog> page = new Page<>(pageNum, pageSize);
        Page<HuntLog> resultPage = huntLogMapper.selectPage(page, wrapper);

        List<PostVO> voList = resultPage.getRecords().stream()
                .map(post -> convertToPostVO(post, currentUserId))
                .collect(Collectors.toList());

        return PageResult.of(voList, resultPage.getTotal(), resultPage.getCurrent(), resultPage.getSize());
    }

    @Override
    public List<PostVO> getPostsByUserId(Long userId, Integer pageNum, Integer pageSize, Long currentUserId) {
        LambdaQueryWrapper<HuntLog> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(HuntLog::getUserId, userId)
                .eq(HuntLog::getLogType, 4)
                .eq(HuntLog::getStatus, 1)
                .eq(HuntLog::getDeleted, 0)
                .orderByDesc(HuntLog::getCreatedTime);

        Page<HuntLog> page = new Page<>(pageNum, pageSize);
        Page<HuntLog> resultPage = huntLogMapper.selectPage(page, wrapper);

        return resultPage.getRecords().stream()
                .map(post -> convertToPostVO(post, currentUserId))
                .collect(Collectors.toList());
    }

    private void updateLikeCount(Integer targetType, Long targetId, int delta) {
        if (targetType == Constant.TargetType.LOG) {
            HuntLog post = huntLogMapper.selectById(targetId);
            if (post != null) {
                int newCount = Math.max(0, post.getLikeCount() + delta);
                post.setLikeCount(newCount);
                huntLogMapper.updateById(post);
            }
        } else if (targetType == Constant.TargetType.COMMENT) {
            Comment comment = commentMapper.selectById(targetId);
            if (comment != null) {
                int newCount = Math.max(0, comment.getLikeCount() + delta);
                comment.setLikeCount(newCount);
                commentMapper.updateById(comment);
            }
        }
    }

    private PostVO convertToPostVO(HuntLog post, Long currentUserId) {
        PostVO.PostVOBuilder builder = PostVO.builder();
        BeanUtils.copyProperties(post, builder);

        List<HuntLogImage> images = huntLogImageMapper.selectList(
                new LambdaQueryWrapper<HuntLogImage>()
                        .eq(HuntLogImage::getLogId, post.getId())
                        .eq(HuntLogImage::getDeleted, 0)
                        .orderByAsc(HuntLogImage::getSortOrder)
        );

        if (images != null && !images.isEmpty()) {
            List<String> imageUrls = images.stream()
                    .map(HuntLogImage::getImageUrl)
                    .collect(Collectors.toList());
            builder.images(imageUrls);
        }

        SysUser author = userMapper.selectById(post.getUserId());
        if (author != null) {
            builder.author(UserSimpleVO.builder()
                    .id(author.getId())
                    .username(author.getUsername())
                    .nickname(author.getNickname())
                    .avatar(author.getAvatar())
                    .level(author.getLevel())
                    .build());
        }

        if (post.getTreasureId() != null) {
            Treasure treasure = treasureMapper.selectById(post.getTreasureId());
            if (treasure != null) {
                builder.treasure(TreasureSimpleVO.builder()
                        .id(treasure.getId())
                        .title(treasure.getTitle())
                        .latitude(treasure.getLatitude())
                        .longitude(treasure.getLongitude())
                        .address(treasure.getAddress())
                        .build());
            }
        }

        if (currentUserId != null) {
            LambdaQueryWrapper<LikeRecord> likeWrapper = new LambdaQueryWrapper<>();
            likeWrapper.eq(LikeRecord::getUserId, currentUserId)
                    .eq(LikeRecord::getTargetType, Constant.TargetType.LOG)
                    .eq(LikeRecord::getTargetId, post.getId());
            builder.isLiked(likeRecordMapper.selectCount(likeWrapper) > 0);
        }

        return builder.build();
    }

    private CommentVO convertToCommentVO(Comment comment, Set<Long> likedIds, Map<Long, SysUser> userMap) {
        CommentVO.CommentVOBuilder builder = CommentVO.builder();
        BeanUtils.copyProperties(comment, builder);

        SysUser user = userMap.get(comment.getUserId());
        if (user != null) {
            builder.user(UserSimpleVO.builder()
                    .id(user.getId())
                    .username(user.getUsername())
                    .nickname(user.getNickname())
                    .avatar(user.getAvatar())
                    .level(user.getLevel())
                    .build());
        }

        if (comment.getReplyUserId() != null) {
            SysUser replyUser = userMap.get(comment.getReplyUserId());
            if (replyUser != null) {
                builder.replyUser(UserSimpleVO.builder()
                        .id(replyUser.getId())
                        .username(replyUser.getUsername())
                        .nickname(replyUser.getNickname())
                        .avatar(replyUser.getAvatar())
                        .level(replyUser.getLevel())
                        .build());
            }
        }

        builder.isLiked(likedIds.contains(comment.getId()));

        return builder.build();
    }
}
