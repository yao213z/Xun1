package com.xunbao.vo;

import lombok.Builder;
import lombok.Data;

import java.io.Serializable;
import java.time.LocalDateTime;

@Data
@Builder
public class ClueUnlockVO implements Serializable {
    private static final long serialVersionUID = 1L;

    private Long id;
    private Long huntId;
    private Long clueId;
    private Integer clueLevel;
    private Integer unlockMethod;
    private LocalDateTime unlockTime;
}
