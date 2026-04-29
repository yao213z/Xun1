package com.xunbao.vo;

import lombok.Builder;
import lombok.Data;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
public class HuntVO implements Serializable {
    private static final long serialVersionUID = 1L;

    private Long id;
    private Long userId;
    private Long treasureId;
    private Integer huntStatus;
    private LocalDateTime startTime;
    private LocalDateTime findTime;
    private LocalDateTime giveUpTime;
    private Long currentClueId;
    private Integer currentClueLevel;
    private Integer progressPercent;
    private Integer verifyMethod;
    private BigDecimal verifyLatitude;
    private BigDecimal verifyLongitude;
    private String verifyQrContent;
    private Integer isRewarded;
    private Integer rewardPoints;
    private LocalDateTime createdTime;

    private TreasureSimpleVO treasure;
    private List<ClueProgressVO> clueProgress;
    private List<ClueUnlockVO> unlockedClues;
}
