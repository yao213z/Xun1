package com.xunbao.service;

import com.xunbao.dto.*;
import com.xunbao.vo.LoginVO;
import com.xunbao.vo.UserInfoVO;

public interface AuthService {

    LoginVO login(LoginDTO loginDTO);

    void register(RegisterDTO registerDTO);

    void logout(String token);

    LoginVO refreshToken(String refreshToken);

    UserInfoVO getUserInfo(Long userId);

    void updateUserInfo(Long userId, UserInfoUpdateDTO dto);

    void updatePassword(Long userId, UpdatePasswordDTO dto);

    void sendVerifyCode(String email);

    void resetPassword(ResetPasswordDTO dto);
}
