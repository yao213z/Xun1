package com.xunbao.vo;

import lombok.Builder;
import lombok.Data;

import java.io.Serializable;

@Data
@Builder
public class BadgeVO implements Serializable {
    private static final long serialVersionUID = 1L;

    private Long id;
    private String badgeName;
    private String badgeCode;
    private String description;
    private Integer badgeType;
    private Integer rarity;
    private String iconUrl;
    private String unlockCondition;
    private Integer conditionType;
    private Integer conditionValue;
    private Integer rewardPoints;

    private Boolean isOwned;
    private Integer currentValue;
}
