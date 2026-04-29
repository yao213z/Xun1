package com.xunbao.vo;

import lombok.Builder;
import lombok.Data;

import java.io.Serializable;

@Data
@Builder
public class ClueProgressVO implements Serializable {
    private static final long serialVersionUID = 1L;

    private Long clueId;
    private Integer clueLevel;
    private Integer clueType;
    private Boolean isUnlocked;
    private String content;
    private String hint;
}
