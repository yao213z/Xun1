package com.xunbao.dto;

import lombok.Data;

import javax.validation.constraints.NotBlank;
import javax.validation.constraints.NotNull;
import javax.validation.constraints.Size;
import java.io.Serializable;
import java.util.List;

@Data
public class ReportCreateDTO implements Serializable {
    private static final long serialVersionUID = 1L;

    @NotNull(message = "目标类型不能为空")
    private Integer targetType;

    @NotNull(message = "目标ID不能为空")
    private Long targetId;

    @NotNull(message = "举报类型不能为空")
    private Integer reportType;

    @NotBlank(message = "举报原因不能为空")
    @Size(min = 5, max = 500, message = "举报原因长度必须在5-500之间")
    private String reason;

    private List<String> images;
}
