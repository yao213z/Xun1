package com.xunbao.controller;

import com.xunbao.common.Result;
import com.xunbao.dto.*;
import com.xunbao.security.CustomUserDetails;
import com.xunbao.service.AuthService;
import com.xunbao.vo.LoginVO;
import com.xunbao.vo.UserInfoVO;
import io.swagger.annotations.Api;
import io.swagger.annotations.ApiOperation;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.util.StringUtils;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import javax.annotation.Resource;
import javax.servlet.http.HttpServletRequest;

@Api(tags = "认证管理")
@RestController
@RequestMapping("/auth")
public class AuthController {

    @Resource
    private AuthService authService;

    @ApiOperation("用户登录")
    @PostMapping("/login")
    public Result<LoginVO> login(@Validated @RequestBody LoginDTO loginDTO) {
        LoginVO vo = authService.login(loginDTO);
        return Result.success("登录成功", vo);
    }

    @ApiOperation("用户注册")
    @PostMapping("/register")
    public Result<Void> register(@Validated @RequestBody RegisterDTO registerDTO) {
        authService.register(registerDTO);
        return Result.success("注册成功");
    }

    @ApiOperation("用户登出")
    @PostMapping("/logout")
    public Result<Void> logout(HttpServletRequest request,
                                 @AuthenticationPrincipal CustomUserDetails userDetails) {
        String authHeader = request.getHeader("Authorization");
        String token = null;
        if (StringUtils.hasText(authHeader) && authHeader.startsWith("Bearer ")) {
            token = authHeader.substring(7);
        }
        authService.logout(token);
        return Result.success("登出成功");
    }

    @ApiOperation("刷新Token")
    @PostMapping("/refresh-token")
    public Result<LoginVO> refreshToken(@RequestBody RefreshTokenDTO dto) {
        LoginVO vo = authService.refreshToken(dto.getRefreshToken());
        return Result.success(vo);
    }

    @ApiOperation("获取当前用户信息")
    @GetMapping("/user-info")
    public Result<UserInfoVO> getUserInfo(@AuthenticationPrincipal CustomUserDetails userDetails) {
        UserInfoVO vo = authService.getUserInfo(userDetails.getId());
        return Result.success(vo);
    }

    @ApiOperation("更新用户信息")
    @PutMapping("/user-info")
    public Result<Void> updateUserInfo(@RequestBody UserInfoUpdateDTO dto,
                                         @AuthenticationPrincipal CustomUserDetails userDetails) {
        authService.updateUserInfo(userDetails.getId(), dto);
        return Result.success("更新成功");
    }

    @ApiOperation("修改密码")
    @PutMapping("/password")
    public Result<Void> updatePassword(@Validated @RequestBody UpdatePasswordDTO dto,
                                        @AuthenticationPrincipal CustomUserDetails userDetails) {
        authService.updatePassword(userDetails.getId(), dto);
        return Result.success("密码修改成功");
    }

    @ApiOperation("发送邮箱验证码")
    @PostMapping("/send-verify-code")
    public Result<Void> sendVerifyCode(@RequestParam String email) {
        authService.sendVerifyCode(email);
        return Result.success("验证码已发送");
    }

    @ApiOperation("重置密码")
    @PostMapping("/reset-password")
    public Result<Void> resetPassword(@Validated @RequestBody ResetPasswordDTO dto) {
        authService.resetPassword(dto);
        return Result.success("密码重置成功");
    }
}
