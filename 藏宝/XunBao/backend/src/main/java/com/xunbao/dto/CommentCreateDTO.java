package com.xunbao.dto;

import lombok.Data;

import javax.validation.constraints.NotBlank;
import javax.validation.constraints.NotNull;
import javax.validation.constraints.Size;
import java.io.Serializable;

@Data
public class CommentCreateDTO implements Serializable {
    private static final long serialVersionUID = 1L;

    @NotNull(message = "目标类型不能为空")
    private Integer targetType;

    @NotNull(message = "目标ID不能为空")
    private Long targetId;

    private Long parentId;

    private Long replyUserId;

    @NotBlank(message = "评论内容不能为空")
    @Size(min = 1, max = 500, message = "评论长度必须在1-500之间")
    private String content;
}
