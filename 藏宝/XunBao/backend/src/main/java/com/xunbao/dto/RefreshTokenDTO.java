package com.xunbao.dto;

import lombok.Data;

import javax.validation.constraints.NotBlank;
import java.io.Serializable;

@Data
public class RefreshTokenDTO implements Serializable {
    private static final long serialVersionUID = 1L;

    @NotBlank(message = "refreshToken不能为空")
    private String refreshToken;
}
