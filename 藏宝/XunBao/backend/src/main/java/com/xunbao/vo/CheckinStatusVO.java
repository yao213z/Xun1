package com.xunbao.vo;

import lombok.Builder;
import lombok.Data;

import java.io.Serializable;

@Data
@Builder
public class CheckinStatusVO implements Serializable {
    private static final long serialVersionUID = 1L;

    private Boolean todayChecked;
    private Integer continuousDays;
    private Integer thisMonthDays;
}
