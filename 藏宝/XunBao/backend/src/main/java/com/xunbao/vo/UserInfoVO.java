package com.xunbao.vo;

import lombok.Builder;
import lombok.Data;

import java.io.Serializable;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
public class UserInfoVO implements Serializable {
    private static final long serialVersionUID = 1L;

    private Long id;
    private String username;
    private String nickname;
    private String avatar;
    private String email;
    private String phone;
    private Integer gender;
    private LocalDate birthday;
    private String signature;
    private Integer points;
    private Integer level;
    private Integer experience;
    private Integer nextLevelExperience;
    private Integer createdTreasureCount;
    private Integer foundTreasureCount;
    private Integer badgeCount;
    private Integer logCount;
    private Integer favoriteCount;
    private List<String> roles;
    private LocalDateTime createdTime;
}
