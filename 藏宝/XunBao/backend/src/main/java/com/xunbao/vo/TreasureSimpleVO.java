package com.xunbao.vo;

import lombok.Builder;
import lombok.Data;

import java.io.Serializable;
import java.math.BigDecimal;

@Data
@Builder
public class TreasureSimpleVO implements Serializable {
    private static final long serialVersionUID = 1L;

    private Long id;
    private String title;
    private String description;
    private Integer treasureType;
    private Integer difficulty;
    private Integer terrain;
    private Integer sizeType;
    private BigDecimal latitude;
    private BigDecimal longitude;
    private String address;
    private Integer geofenceRadius;
    private String coverImage;
    private PublisherVO publisher;
    private Double distance;
}
