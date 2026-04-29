package com.xunbao.dto;

import lombok.Data;

import javax.validation.constraints.Max;
import javax.validation.constraints.Min;
import javax.validation.constraints.NotBlank;
import java.io.Serializable;
import java.math.BigDecimal;

@Data
public class ClueDTO implements Serializable {
    private static final long serialVersionUID = 1L;

    private Long id;

    private Integer clueLevel;

    @Min(value = 1, message = "线索类型无效")
    @Max(value = 5, message = "线索类型无效")
    private Integer clueType;

    @NotBlank(message = "线索内容不能为空")
    private String content;

    private String imageUrl;
    private String audioUrl;

    private BigDecimal latitude;
    private BigDecimal longitude;

    @Min(value = 10, message = "GPS围栏半径至少10米")
    private Integer geofenceRadius;

    private String hint;
    private String unlockCondition;

    private Integer isRequired;
    private Integer sortOrder;
}
