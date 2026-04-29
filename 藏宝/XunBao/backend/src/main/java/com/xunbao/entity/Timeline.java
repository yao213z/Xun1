package com.xunbao.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
@TableName("timeline")
public class Timeline implements Serializable {
    private static final long serialVersionUID = 1L;

    @TableId(type = IdType.AUTO)
    private Long id;

    private Long userId;

    private Integer timelineType;

    private Integer targetType;

    private Long targetId;

    private String title;

    private String content;

    private String imageUrls;

    private String locationName;

    private BigDecimal latitude;

    private BigDecimal longitude;

    private Integer viewCount;

    private Integer likeCount;

    private Integer commentCount;

    private Integer status;

    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createdTime;

    @TableField(fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedTime;

    @TableLogic
    private Integer deleted;

    @TableField(exist = false)
    private List<String> imageList;

    @TableField(exist = false)
    private SysUser user;

    @TableField(exist = false)
    private Boolean isLiked;
}
