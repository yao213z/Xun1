package com.xunbao.vo;

import lombok.Builder;
import lombok.Data;

import java.io.Serializable;
import java.time.LocalDateTime;

@Data
@Builder
public class PointsRecordVO implements Serializable {
    private static final long serialVersionUID = 1L;

    private Long id;
    private Integer points;
    private Integer balance;
    private Integer recordType;
    private String description;
    private LocalDateTime createdTime;
}
