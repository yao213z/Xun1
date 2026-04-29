package com.xunbao.dto;

import lombok.Data;

import javax.validation.constraints.NotBlank;
import javax.validation.constraints.Size;
import java.io.Serializable;
import java.util.List;

@Data
public class PostCreateDTO implements Serializable {
    private static final long serialVersionUID = 1L;

    @NotBlank(message = "标题不能为空")
    @Size(min = 2, max = 100, message = "标题长度必须在2-100之间")
    private String title;

    @NotBlank(message = "内容不能为空")
    @Size(min = 5, max = 5000, message = "内容长度必须在5-5000之间")
    private String content;

    private List<String> images;

    private String locationName;
    private Double latitude;
    private Double longitude;

    private Long treasureId;
}
