package com.xunbao.vo;

import lombok.Builder;
import lombok.Data;

import java.io.Serializable;

@Data
@Builder
public class PublisherVO implements Serializable {
    private static final long serialVersionUID = 1L;

    private Long id;
    private String username;
    private String nickname;
    private String avatar;
    private Integer level;
    private Integer createdTreasureCount;
    private Integer foundTreasureCount;
    private Integer badgeCount;
}
