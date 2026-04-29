package com.xunbao.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@TableName("clue_unlock")
public class ClueUnlock implements Serializable {
    private static final long serialVersionUID = 1L;

    @TableId(type = IdType.AUTO)
    private Long id;

    private Long huntId;

    private Long userId;

    private Long clueId;

    private Integer clueLevel;

    private LocalDateTime unlockTime;

    private Integer unlockMethod;

    private BigDecimal unlockLatitude;

    private BigDecimal unlockLongitude;

    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createdTime;
}
