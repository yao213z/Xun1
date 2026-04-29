package com.xunbao.service.impl;

import cn.hutool.core.util.RandomUtil;
import cn.hutool.core.util.StrUtil;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.xunbao.common.Constant;
import com.xunbao.dto.*;
import com.xunbao.entity.*;
import com.xunbao.exception.BusinessException;
import com.xunbao.mapper.*;
import com.xunbao.security.CustomUserDetails;
import com.xunbao.service.*;
import com.xunbao.util.JwtUtil;
import com.xunbao.vo.*;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import javax.annotation.Resource;
import java.time.LocalDateTime;
import java.util.List;
import java.util.concurrent.TimeUnit;
import java.util.stream.Collectors;

import static com.xunbao.common.Constant.VERIFY_CODE_PREFIX;

@Slf4j
@Service
public class AuthServiceImpl implements AuthService {

    @Resource
    private AuthenticationManager authenticationManager;

    @Resource
    private JwtUtil jwtUtil;

    @Resource
    private SysUserMapper userMapper;

    @Resource
    private SysUserRoleMapper userRoleMapper;

    @Resource
    private SysRoleMapper roleMapper;

    @Resource
    private PasswordEncoder passwordEncoder;

    @Resource
    private RedisTemplate<String, Object> redisTemplate;

    @Resource
    private TreasureMapper treasureMapper;

    @Resource
    private TreasureHuntMapper treasureHuntMapper;

    @Resource
    private UserBadgeMapper userBadgeMapper;

    @Resource
    private HuntLogMapper huntLogMapper;

    @Resource
    private FavoriteMapper favoriteMapper;

    @Resource
    private PointsService pointsService;

    @Override
    public LoginVO login(LoginDTO loginDTO) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        loginDTO.getUsername(),
                        loginDTO.getPassword()
                )
        );

        CustomUserDetails userDetails = (CustomUserDetails) authentication.getPrincipal();

        if (userDetails.getStatus() == 0) {
            throw new BusinessException("账号已被禁用，请联系管理员");
        }

        SysUser user = userMapper.selectById(userDetails.getId());
        user.setLastLoginTime(LocalDateTime.now());
        userMapper.updateById(user);

        String token = jwtUtil.generateToken(userDetails.getId(), userDetails.getUsername());

        return LoginVO.builder()
                .token(token)
                .refreshToken(token)
                .expiresIn(86400L)
                .build();
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void register(RegisterDTO registerDTO) {
        if (!registerDTO.getPassword().equals(registerDTO.getConfirmPassword())) {
            throw new BusinessException("两次密码输入不一致");
        }

        LambdaQueryWrapper<SysUser> usernameWrapper = new LambdaQueryWrapper<>();
        usernameWrapper.eq(SysUser::getUsername, registerDTO.getUsername());
        if (userMapper.selectCount(usernameWrapper) > 0) {
            throw new BusinessException("用户名已存在");
        }

        LambdaQueryWrapper<SysUser> emailWrapper = new LambdaQueryWrapper<>();
        emailWrapper.eq(SysUser::getEmail, registerDTO.getEmail());
        if (userMapper.selectCount(emailWrapper) > 0) {
            throw new BusinessException("邮箱已被注册");
        }

        if (StrUtil.isNotBlank(registerDTO.getVerifyCode())) {
            String cacheCode = (String) redisTemplate.opsForValue().get(VERIFY_CODE_PREFIX + registerDTO.getEmail());
            if (!registerDTO.getVerifyCode().equals(cacheCode)) {
                throw new BusinessException("验证码错误或已过期");
            }
            redisTemplate.delete(VERIFY_CODE_PREFIX + registerDTO.getEmail());
        }

        SysUser user = new SysUser();
        user.setUsername(registerDTO.getUsername());
        user.setPassword(passwordEncoder.encode(registerDTO.getPassword()));
        user.setEmail(registerDTO.getEmail());
        user.setPhone(registerDTO.getPhone());
        user.setNickname(registerDTO.getUsername());
        user.setStatus(Constant.UserStatus.ENABLED);
        user.setPoints(100);
        user.setLevel(1);
        user.setExperience(0);
        user.setGender(Constant.Gender.UNKNOWN);
        userMapper.insert(user);

        SysUserRole userRole = new SysUserRole();
        userRole.setUserId(user.getId());
        userRole.setRoleId(4L);
        userRoleMapper.insert(userRole);

        pointsService.addPoints(user.getId(), Constant.PointsType.REGISTER, 100, "注册奖励", null, null);

        log.info("用户注册成功: userId={}, username={}", user.getId(), user.getUsername());
    }

    @Override
    public void logout(String token) {
        if (StrUtil.isNotBlank(token)) {
            jwtUtil.invalidateToken(token);
        }
    }

    @Override
    public LoginVO refreshToken(String refreshToken) {
        if (!jwtUtil.validateToken(refreshToken)) {
            throw new BusinessException("Token无效或已过期");
        }

        Long userId = jwtUtil.getUserIdFromToken(refreshToken);
        String username = jwtUtil.getUsernameFromToken(refreshToken);

        jwtUtil.invalidateToken(refreshToken);

        String newToken = jwtUtil.generateToken(userId, username);

        return LoginVO.builder()
                .token(newToken)
                .refreshToken(newToken)
                .expiresIn(86400L)
                .build();
    }

    @Override
    public UserInfoVO getUserInfo(Long userId) {
        SysUser user = userMapper.selectById(userId);
        if (user == null) {
            throw new BusinessException("用户不存在");
        }

        List<SysUserRole> userRoles = userRoleMapper.selectList(
                new LambdaQueryWrapper<SysUserRole>().eq(SysUserRole::getUserId, userId)
        );
        List<Long> roleIds = userRoles.stream()
                .map(SysUserRole::getRoleId)
                .collect(Collectors.toList());

        List<SysRole> roles = roleMapper.selectList(
                new LambdaQueryWrapper<SysRole>().in(SysRole::getId, roleIds)
        );
        List<String> roleCodes = roles.stream()
                .map(SysRole::getRoleCode)
                .collect(Collectors.toList());

        int createdCount = treasureMapper.selectCount(
                new LambdaQueryWrapper<Treasure>()
                        .eq(Treasure::getUserId, userId)
                        .eq(Treasure::getDeleted, 0)
        );

        int foundCount = treasureHuntMapper.selectCount(
                new LambdaQueryWrapper<TreasureHunt>()
                        .eq(TreasureHunt::getUserId, userId)
                        .eq(TreasureHunt::getHuntStatus, Constant.HuntStatus.FOUND)
                        .eq(TreasureHunt::getDeleted, 0)
        );

        int badgeCount = userBadgeMapper.selectCount(
                new LambdaQueryWrapper<UserBadge>()
                        .eq(UserBadge::getUserId, userId)
        );

        int logCount = huntLogMapper.selectCount(
                new LambdaQueryWrapper<HuntLog>()
                        .eq(HuntLog::getUserId, userId)
                        .eq(HuntLog::getDeleted, 0)
        );

        int favoriteCount = favoriteMapper.selectCount(
                new LambdaQueryWrapper<Favorite>()
                        .eq(Favorite::getUserId, userId)
        );

        int nextLevelExp = user.getLevel() * 100;

        return UserInfoVO.builder()
                .id(user.getId())
                .username(user.getUsername())
                .nickname(user.getNickname())
                .avatar(user.getAvatar())
                .email(user.getEmail())
                .phone(user.getPhone())
                .gender(user.getGender())
                .birthday(user.getBirthday())
                .signature(user.getSignature())
                .points(user.getPoints())
                .level(user.getLevel())
                .experience(user.getExperience())
                .nextLevelExperience(nextLevelExp)
                .createdTreasureCount(createdCount)
                .foundTreasureCount(foundCount)
                .badgeCount(badgeCount)
                .logCount(logCount)
                .favoriteCount(favoriteCount)
                .roles(roleCodes)
                .createdTime(user.getCreatedTime())
                .build();
    }

    @Override
    public void updateUserInfo(Long userId, UserInfoUpdateDTO dto) {
        SysUser user = userMapper.selectById(userId);
        if (user == null) {
            throw new BusinessException("用户不存在");
        }

        if (StrUtil.isNotBlank(dto.getNickname())) {
            user.setNickname(dto.getNickname());
        }
        if (StrUtil.isNotBlank(dto.getAvatar())) {
            user.setAvatar(dto.getAvatar());
        }
        if (dto.getGender() != null) {
            user.setGender(dto.getGender());
        }
        if (dto.getBirthday() != null) {
            user.setBirthday(dto.getBirthday());
        }
        if (dto.getSignature() != null) {
            user.setSignature(dto.getSignature());
        }

        userMapper.updateById(user);
    }

    @Override
    public void updatePassword(Long userId, UpdatePasswordDTO dto) {
        if (!dto.getNewPassword().equals(dto.getConfirmPassword())) {
            throw new BusinessException("两次密码输入不一致");
        }

        SysUser user = userMapper.selectById(userId);
        if (user == null) {
            throw new BusinessException("用户不存在");
        }

        if (!passwordEncoder.matches(dto.getOldPassword(), user.getPassword())) {
            throw new BusinessException("原密码错误");
        }

        user.setPassword(passwordEncoder.encode(dto.getNewPassword()));
        userMapper.updateById(user);
    }

    @Override
    public void sendVerifyCode(String email) {
        String verifyCode = RandomUtil.randomNumbers(6);

        redisTemplate.opsForValue().set(
                VERIFY_CODE_PREFIX + email,
                verifyCode,
                5,
                TimeUnit.MINUTES
        );

        log.info("向邮箱 {} 发送验证码: {}", email, verifyCode);
    }

    @Override
    public void resetPassword(ResetPasswordDTO dto) {
        if (!dto.getNewPassword().equals(dto.getConfirmPassword())) {
            throw new BusinessException("两次密码输入不一致");
        }

        String cacheCode = (String) redisTemplate.opsForValue().get(VERIFY_CODE_PREFIX + dto.getEmail());
        if (!dto.getVerifyCode().equals(cacheCode)) {
            throw new BusinessException("验证码错误或已过期");
        }

        LambdaQueryWrapper<SysUser> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(SysUser::getEmail, dto.getEmail());
        SysUser user = userMapper.selectOne(wrapper);

        if (user == null) {
            throw new BusinessException("该邮箱未注册");
        }

        user.setPassword(passwordEncoder.encode(dto.getNewPassword()));
        userMapper.updateById(user);

        redisTemplate.delete(VERIFY_CODE_PREFIX + dto.getEmail());
    }
}
