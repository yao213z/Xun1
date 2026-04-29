package com.xunbao.vo;

import lombok.Builder;
import lombok.Data;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
public class TreasureVO implements Serializable {
    private static final long serialVersionUID = 1L;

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
    private String hints;
    private Integer isPublished;
    private LocalDateTime publishTime;
    private Integer auditStatus;
    private String auditRemark;
    private Integer viewCount;
    private Integer foundCount;
    private Integer dnfCount;
    private Integer favoriteCount;
    private Integer status;
    private LocalDateTime createdTime;

    private List<TreasureImageVO> images;
    private List<ClueVO> clues;
    private PublisherVO publisher;
    private Double distance;

    private Boolean isFavorited;
    private HuntStatusVO huntStatus;
}
