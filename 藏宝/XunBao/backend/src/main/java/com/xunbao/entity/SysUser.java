package com.xunbao.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.io.Serializable;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@TableName("sys_user")
public class SysUser implements Serializable {
    private static final long serialVersionUID = 1L;

    @TableId(type = IdType.AUTO)
    private Long id;

    private String username;

    private String password;

    private String email;

    private String phone;

    private String nickname;

    private String avatar;

    private Integer gender;

    private LocalDate birthday;

    private String signature;

    private Integer points;

    private Integer level;

    private Integer experience;

    private Integer status;

    private LocalDateTime lastLoginTime;

    private String lastLoginIp;

    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createdTime;

    @TableField(fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedTime;

    @TableLogic
    private Integer deleted;

    @TableField(exist = false)
    private Integer nextLevelExperience;

    @TableField(exist = false)
    private Integer createdTreasureCount;

    @TableField(exist = false)
    private Integer foundTreasureCount;

    @TableField(exist = false)
    private Integer badgeCount;

    @TableField(exist = false)
    private Integer logCount;

    @TableField(exist = false)
    private Integer favoriteCount;
}
