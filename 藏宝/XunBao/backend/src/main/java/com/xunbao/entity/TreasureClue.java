package com.xunbao.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@TableName("treasure_clue")
public class TreasureClue implements Serializable {
    private static final long serialVersionUID = 1L;

    @TableId(type = IdType.AUTO)
    private Long id;

    private Long treasureId;

    private Integer clueLevel;

    private Integer clueType;

    private String content;

    private String imageUrl;

    private String audioUrl;

    private BigDecimal latitude;

    private BigDecimal longitude;

    private Integer geofenceRadius;

    private String hint;

    private String unlockCondition;

    private Integer isRequired;

    private Integer sortOrder;

    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createdTime;

    @TableField(fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedTime;

    @TableLogic
    private Integer deleted;

    @TableField(exist = false)
    private Boolean isUnlocked;
}
