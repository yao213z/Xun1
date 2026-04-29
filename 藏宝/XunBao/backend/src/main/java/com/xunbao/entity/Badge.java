package com.xunbao.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.io.Serializable;
import java.time.LocalDateTime;

@Data
@TableName("badge")
public class Badge implements Serializable {
    private static final long serialVersionUID = 1L;

    @TableId(type = IdType.AUTO)
    private Long id;

    private String badgeName;

    private String badgeCode;

    private String description;

    private Integer badgeType;

    private Integer rarity;

    private String iconUrl;

    private String unlockCondition;

    private Integer conditionType;

    private Integer conditionValue;

    private Integer rewardPoints;

    private Integer sortOrder;

    private Integer status;

    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createdTime;

    @TableField(fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedTime;

    @TableLogic
    private Integer deleted;

    @TableField(exist = false)
    private Boolean isOwned;
}
