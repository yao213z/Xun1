package com.xunbao.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.io.Serializable;
import java.time.LocalDateTime;
import java.util.List;

@Data
@TableName("hunt_log")
public class HuntLog implements Serializable {
    private static final long serialVersionUID = 1L;

    @TableId(type = IdType.AUTO)
    private Long id;

    private Long userId;

    private Long treasureId;

    private Long huntId;

    private Integer logType;

    private String title;

    private String content;

    private Integer isSpoiler;

    private Integer favoriteCount;

    private Integer commentCount;

    private Integer viewCount;

    private Integer status;

    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createdTime;

    @TableField(fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedTime;

    @TableLogic
    private Integer deleted;

    @TableField(exist = false)
    private List<HuntLogImage> images;

    @TableField(exist = false)
    private SysUser author;

    @TableField(exist = false)
    private Treasure treasure;

    @TableField(exist = false)
    private Boolean isLiked;

    @TableField(exist = false)
    private Boolean isFavorited;
}
