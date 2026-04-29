package com.xunbao.vo;

import lombok.Builder;
import lombok.Data;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
public class PostVO implements Serializable {
    private static final long serialVersionUID = 1L;

    private Long id;
    private Long userId;
    private String title;
    private String content;
    private List<String> images;
    private String locationName;
    private BigDecimal latitude;
    private BigDecimal longitude;
    private Long treasureId;
    private Integer viewCount;
    private Integer likeCount;
    private Integer commentCount;
    private Integer status;
    private LocalDateTime createdTime;
    private LocalDateTime updatedTime;

    private UserSimpleVO author;
    private TreasureSimpleVO treasure;

    private Boolean isLiked;
}
