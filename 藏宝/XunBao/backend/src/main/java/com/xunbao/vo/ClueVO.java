package com.xunbao.vo;

import lombok.Builder;
import lombok.Data;

import java.io.Serializable;
import java.math.BigDecimal;

@Data
@Builder
public class ClueVO implements Serializable {
    private static final long serialVersionUID = 1L;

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

    private Boolean isUnlocked;
}
