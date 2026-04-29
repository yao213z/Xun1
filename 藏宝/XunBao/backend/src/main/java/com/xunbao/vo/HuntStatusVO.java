package com.xunbao.vo;

import lombok.Builder;
import lombok.Data;

import java.io.Serializable;

@Data
@Builder
public class HuntStatusVO implements Serializable {
    private static final long serialVersionUID = 1L;

    private Long huntId;
    private Integer huntStatus;
    private Integer currentClueLevel;
    private Integer progressPercent;
}
