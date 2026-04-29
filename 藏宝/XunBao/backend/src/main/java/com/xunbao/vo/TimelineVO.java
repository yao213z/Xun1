package com.xunbao.vo;

import lombok.Builder;
import lombok.Data;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
public class TimelineVO implements Serializable {
    private static final long serialVersionUID = 1L;

    private Long id;
    private Long userId;
    private Integer timelineType;
    private Integer targetType;
    private Long targetId;
    private String title;
    private String content;
    private List<String> imageUrls;
    private String locationName;
    private BigDecimal latitude;
    private BigDecimal longitude;
    private Integer viewCount;
    private Integer likeCount;
    private Integer commentCount;
    private LocalDateTime createdTime;

    private UserSimpleVO user;
    private Boolean isLiked;
}
