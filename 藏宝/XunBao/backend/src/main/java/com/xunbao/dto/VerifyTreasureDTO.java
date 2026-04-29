package com.xunbao.dto;

import lombok.Data;

import javax.validation.constraints.NotNull;
import java.io.Serializable;
import java.math.BigDecimal;

@Data
public class VerifyTreasureDTO implements Serializable {
    private static final long serialVersionUID = 1L;

    @NotNull(message = "寻宝记录ID不能为空")
    private Long huntId;

    @NotNull(message = "验证方式不能为空")
    private Integer verifyMethod;

    private BigDecimal latitude;
    private BigDecimal longitude;

    private String qrContent;

    private String manualCode;
}
