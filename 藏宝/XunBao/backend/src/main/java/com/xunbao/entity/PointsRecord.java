package com.xunbao.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.io.Serializable;
import java.time.LocalDateTime;

@Data
@TableName("points_record")
public class PointsRecord implements Serializable {
    private static final long serialVersionUID = 1L;

    @TableId(type = IdType.AUTO)
    private Long id;

    private Long userId;

    private Integer points;

    private Integer balance;

    private Integer recordType;

    private Integer targetType;

    private Long targetId;

    private String description;

    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createdTime;
}
