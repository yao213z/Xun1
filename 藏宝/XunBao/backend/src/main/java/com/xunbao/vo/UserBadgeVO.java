package com.xunbao.vo;

import lombok.Builder;
import lombok.Data;

import java.io.Serializable;
import java.time.LocalDateTime;

@Data
@Builder
public class UserBadgeVO implements Serializable {
    private static final long serialVersionUID = 1L;

    private Long id;
    private Long badgeId;
    private String badgeName;
    private String badgeCode;
    private String description;
    private Integer badgeType;
    private Integer rarity;
    private String iconUrl;
    private Integer rewardPoints;
    private LocalDateTime unlockTime;
    private Integer isDisplayed;
}
