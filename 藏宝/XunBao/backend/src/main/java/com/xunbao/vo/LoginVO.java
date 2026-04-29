package com.xunbao.vo;

import lombok.Builder;
import lombok.Data;

import java.io.Serializable;

@Data
@Builder
public class LoginVO implements Serializable {
    private static final long serialVersionUID = 1L;

    private String token;
    private String refreshToken;
    private Long expiresIn;
}
