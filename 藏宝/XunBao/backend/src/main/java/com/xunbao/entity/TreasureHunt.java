package com.xunbao.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@TableName("treasure_hunt")
public class TreasureHunt implements Serializable {
    private static final long serialVersionUID = 1L;

    @TableId(type = IdType.AUTO)
    private Long id;

    private Long userId;

    private Long treasureId;

    private Integer huntStatus;

    private LocalDateTime startTime;

    private LocalDateTime findTime;

    private LocalDateTime giveUpTime;

    private Long currentClueId;

    private Integer currentClueLevel;

    private Integer progressPercent;

    private Integer verifyMethod;

    private BigDecimal verifyLatitude;

    private BigDecimal verifyLongitude;

    private String verifyQrContent;

    private Integer isRewarded;

    private Integer rewardPoints;

    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createdTime;

    @TableField(fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedTime;

    @TableLogic
    private Integer deleted;

    @TableField(exist = false)
    private Treasure treasure;

    @TableField(exist = false)
    private SysUser user;
}
