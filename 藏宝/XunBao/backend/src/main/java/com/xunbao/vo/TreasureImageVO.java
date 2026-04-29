package com.xunbao.vo;

import lombok.Builder;
import lombok.Data;

import java.io.Serializable;

@Data
@Builder
public class TreasureImageVO implements Serializable {
    private static final long serialVersionUID = 1L;

    private Long id;
    private Integer imageType;
    private String imageUrl;
    private String thumbnailUrl;
}
