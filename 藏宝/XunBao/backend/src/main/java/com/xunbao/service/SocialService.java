package com.xunbao.service;

import com.xunbao.common.PageResult;
import com.xunbao.dto.CommentCreateDTO;
import com.xunbao.dto.PostCreateDTO;
import com.xunbao.dto.ReportCreateDTO;
import com.xunbao.vo.CommentVO;
import com.xunbao.vo.PostVO;

import java.util.List;

public interface SocialService {

    Long createPost(PostCreateDTO dto, Long userId);

    PageResult<PostVO> getPostList(Integer pageNum, Integer pageSize, Long currentUserId);

    PostVO getPostDetail(Long postId, Long currentUserId);

    void deletePost(Long postId, Long userId);

    Long createComment(CommentCreateDTO dto, Long userId);

    List<CommentVO> getComments(Integer targetType, Long targetId, Long currentUserId);

    void deleteComment(Long commentId, Long userId);

    void toggleLike(Integer targetType, Long targetId, Long userId);

    void createReport(ReportCreateDTO dto, Long userId);

    PageResult<PostVO> getMyPosts(Long userId, Integer pageNum, Integer pageSize, Long currentUserId);

    List<PostVO> getPostsByUserId(Long userId, Integer pageNum, Integer pageSize, Long currentUserId);
}
