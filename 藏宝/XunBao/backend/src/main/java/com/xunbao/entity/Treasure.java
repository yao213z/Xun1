package com.xunbao.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
@TableName("treasure")
public class Treasure implements Serializable {
    private static final long serialVersionUID = 1L;

    @TableId(type = IdType.AUTO)
    private Long id;

    private Long userId;

    private String title;

    private String description;

    private Integer treasureType;

    private Integer difficulty;

    private Integer terrain;

    private Integer sizeType;

    private BigDecimal latitude;

    private BigDecimal longitude;

    private String address;

    private String province;

    private String city;

    private String district;

    private Integer geofenceRadius;

    private String qrCodeContent;

    private String hints;

    private Integer isPublished;

    private LocalDateTime publishTime;

    private Integer auditStatus;

    private String auditRemark;

    private LocalDateTime auditTime;

    private Long auditUserId;

    private Integer viewCount;

    private Integer foundCount;

    private Integer dnfCount;

    private Integer favoriteCount;

    private Integer status;

    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createdTime;

    @TableField(fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedTime;

    @TableLogic
    private Integer deleted;

    @TableField(exist = false)
    private List<TreasureImage> images;

    @TableField(exist = false)
    private List<TreasureClue> clues;

    @TableField(exist = false)
    private SysUser publisher;

    @TableField(exist = false)
    private Double distance;
}
