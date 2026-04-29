package com.xunbao.vo;

import lombok.Builder;
import lombok.Data;

import java.io.Serializable;

@Data
@Builder
public class CheckinResultVO implements Serializable {
    private static final long serialVersionUID = 1L;

    private Boolean success;
    private Integer continuousDays;
    private Integer rewardPoints;
    private String message;
}
