package com.xunbao.vo;

import lombok.Builder;
import lombok.Data;

import java.io.Serializable;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
public class CommentVO implements Serializable {
    private static final long serialVersionUID = 1L;

    private Long id;
    private Long userId;
    private Integer targetType;
    private Long targetId;
    private Long parentId;
    private Long replyUserId;
    private String content;
    private Integer likeCount;
    private Integer status;
    private LocalDateTime createdTime;

    private UserSimpleVO user;
    private UserSimpleVO replyUser;
    private List<CommentVO> children;

    private Boolean isLiked;
}
