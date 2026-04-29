package com.xunbao.dto;

import lombok.Data;

import java.io.Serializable;
import java.math.BigDecimal;

@Data
public class TreasureQueryDTO implements Serializable {
    private static final long serialVersionUID = 1L;

    private String keyword;
    private Integer treasureType;
    private Integer difficulty;
    private Integer sizeType;
    private Integer auditStatus;
    private Long userId;

    private BigDecimal latitude;
    private BigDecimal longitude;
    private Integer radius;

    private Integer pageNum = 1;
    private Integer pageSize = 10;
}
