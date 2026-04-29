package com.xunbao.dto;

import lombok.Data;

import javax.validation.constraints.*;
import java.io.Serializable;
import java.math.BigDecimal;
import java.util.List;

@Data
public class TreasureCreateDTO implements Serializable {
    private static final long serialVersionUID = 1L;

    @NotBlank(message = "藏宝标题不能为空")
    @Size(min = 5, max = 100, message = "标题长度必须在5-100之间")
    private String title;

    @NotBlank(message = "藏宝描述不能为空")
    @Size(min = 10, max = 2000, message = "描述长度必须在10-2000之间")
    private String description;

    @NotNull(message = "藏宝类型不能为空")
    @Min(value = 1, message = "藏宝类型无效")
    @Max(value = 4, message = "藏宝类型无效")
    private Integer treasureType;

    @NotNull(message = "难度等级不能为空")
    @Min(value = 1, message = "难度等级必须在1-5之间")
    @Max(value = 5, message = "难度等级必须在1-5之间")
    private Integer difficulty;

    @NotNull(message = "地形难度不能为空")
    @Min(value = 1, message = "地形难度必须在1-5之间")
    @Max(value = 5, message = "地形难度必须在1-5之间")
    private Integer terrain;

    @NotNull(message = "容器大小不能为空")
    @Min(value = 1, message = "容器大小无效")
    @Max(value = 5, message = "容器大小无效")
    private Integer sizeType;

    @NotNull(message = "纬度不能为空")
    @DecimalMin(value = "-90.0", message = "纬度范围无效")
    @DecimalMax(value = "90.0", message = "纬度范围无效")
    private BigDecimal latitude;

    @NotNull(message = "经度不能为空")
    @DecimalMin(value = "-180.0", message = "经度范围无效")
    @DecimalMax(value = "180.0", message = "经度范围无效")
    private BigDecimal longitude;

    private String address;
    private String province;
    private String city;
    private String district;

    @Min(value = 10, message = "GPS围栏半径至少10米")
    @Max(value = 500, message = "GPS围栏半径最多500米")
    private Integer geofenceRadius;

    private String hints;

    private List<ClueDTO> clues;

    private List<String> images;
}
