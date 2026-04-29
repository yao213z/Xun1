package com.xunbao.dto;

import lombok.Data;

import java.io.Serializable;
import java.time.LocalDate;

@Data
public class UserInfoUpdateDTO implements Serializable {
    private static final long serialVersionUID = 1L;

    private String nickname;
    private String avatar;
    private Integer gender;
    private LocalDate birthday;
    private String signature;
}
