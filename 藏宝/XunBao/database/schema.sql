-- 藏宝寻宝互动平台数据库设计
-- 创建数据库
CREATE DATABASE IF NOT EXISTS xunbao DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE xunbao;

-- ==================== 系统用户与权限模块 ====================

-- 用户表
CREATE TABLE IF NOT EXISTS sys_user (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '用户ID',
    username VARCHAR(50) NOT NULL UNIQUE COMMENT '用户名',
    password VARCHAR(255) NOT NULL COMMENT '密码(加密)',
    email VARCHAR(100) UNIQUE COMMENT '邮箱',
    phone VARCHAR(20) UNIQUE COMMENT '手机号',
    nickname VARCHAR(50) COMMENT '昵称',
    avatar VARCHAR(500) COMMENT '头像URL',
    gender TINYINT DEFAULT 0 COMMENT '性别: 0未知 1男 2女',
    birthday DATE COMMENT '生日',
    signature VARCHAR(200) COMMENT '个性签名',
    points INT DEFAULT 0 COMMENT '积分',
    level INT DEFAULT 1 COMMENT '等级',
    experience INT DEFAULT 0 COMMENT '经验值',
    status TINYINT DEFAULT 1 COMMENT '状态: 0禁用 1启用 2待审核',
    last_login_time DATETIME COMMENT '最后登录时间',
    last_login_ip VARCHAR(50) COMMENT '最后登录IP',
    created_time DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    deleted TINYINT DEFAULT 0 COMMENT '逻辑删除: 0未删除 1已删除',
    INDEX idx_username (username),
    INDEX idx_email (email),
    INDEX idx_phone (phone)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户表';

-- 角色表
CREATE TABLE IF NOT EXISTS sys_role (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '角色ID',
    role_name VARCHAR(50) NOT NULL COMMENT '角色名称',
    role_code VARCHAR(50) NOT NULL UNIQUE COMMENT '角色编码',
    description VARCHAR(200) COMMENT '角色描述',
    status TINYINT DEFAULT 1 COMMENT '状态: 0禁用 1启用',
    created_time DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    deleted TINYINT DEFAULT 0 COMMENT '逻辑删除'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='角色表';

-- 用户角色关联表
CREATE TABLE IF NOT EXISTS sys_user_role (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT 'ID',
    user_id BIGINT NOT NULL COMMENT '用户ID',
    role_id BIGINT NOT NULL COMMENT '角色ID',
    created_time DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    UNIQUE KEY uk_user_role (user_id, role_id),
    INDEX idx_user_id (user_id),
    INDEX idx_role_id (role_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户角色关联表';

-- 菜单权限表
CREATE TABLE IF NOT EXISTS sys_menu (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '菜单ID',
    parent_id BIGINT DEFAULT 0 COMMENT '父菜单ID',
    menu_name VARCHAR(50) NOT NULL COMMENT '菜单名称',
    menu_type TINYINT DEFAULT 1 COMMENT '菜单类型: 1目录 2菜单 3按钮',
    path VARCHAR(200) COMMENT '路由路径',
    component VARCHAR(200) COMMENT '组件路径',
    permission VARCHAR(200) COMMENT '权限标识',
    icon VARCHAR(100) COMMENT '图标',
    sort_order INT DEFAULT 0 COMMENT '排序',
    status TINYINT DEFAULT 1 COMMENT '状态: 0禁用 1启用',
    created_time DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    deleted TINYINT DEFAULT 0 COMMENT '逻辑删除'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='菜单权限表';

-- 角色菜单关联表
CREATE TABLE IF NOT EXISTS sys_role_menu (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT 'ID',
    role_id BIGINT NOT NULL COMMENT '角色ID',
    menu_id BIGINT NOT NULL COMMENT '菜单ID',
    created_time DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    UNIQUE KEY uk_role_menu (role_id, menu_id),
    INDEX idx_role_id (role_id),
    INDEX idx_menu_id (menu_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='角色菜单关联表';

-- ==================== 藏宝核心模块 ====================

-- 藏宝点表
CREATE TABLE IF NOT EXISTS treasure (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '藏宝点ID',
    user_id BIGINT NOT NULL COMMENT '发布用户ID',
    title VARCHAR(100) NOT NULL COMMENT '藏宝标题',
    description TEXT COMMENT '藏宝描述',
    treasure_type TINYINT DEFAULT 1 COMMENT '藏宝类型: 1传统 2虚拟 3多段 4活动',
    difficulty TINYINT DEFAULT 1 COMMENT '难度等级: 1-5星',
    terrain TINYINT DEFAULT 1 COMMENT '地形难度: 1-5星',
    size_type TINYINT DEFAULT 3 COMMENT '容器大小: 1微型 2小型 3普通 4大型 5其他',
    latitude DECIMAL(10, 7) NOT NULL COMMENT '纬度(WGS84)',
    longitude DECIMAL(10, 7) NOT NULL COMMENT '经度(WGS84)',
    address VARCHAR(200) COMMENT '地址描述',
    province VARCHAR(50) COMMENT '省',
    city VARCHAR(50) COMMENT '市',
    district VARCHAR(50) COMMENT '区',
    geofence_radius INT DEFAULT 50 COMMENT 'GPS围栏半径(米)',
    qr_code_content VARCHAR(255) UNIQUE COMMENT '二维码验证内容',
    hints TEXT COMMENT '通用提示',
    is_published TINYINT DEFAULT 0 COMMENT '是否发布: 0草稿 1已发布',
    publish_time DATETIME COMMENT '发布时间',
    audit_status TINYINT DEFAULT 0 COMMENT '审核状态: 0待审核 1审核通过 2审核拒绝',
    audit_remark VARCHAR(500) COMMENT '审核备注',
    audit_time DATETIME COMMENT '审核时间',
    audit_user_id BIGINT COMMENT '审核人ID',
    view_count INT DEFAULT 0 COMMENT '浏览次数',
    found_count INT DEFAULT 0 COMMENT '被找到次数',
    dnf_count INT DEFAULT 0 COMMENT '未找到次数',
    favorite_count INT DEFAULT 0 COMMENT '收藏次数',
    status TINYINT DEFAULT 1 COMMENT '状态: 0禁用 1启用 2已找到 3已归档',
    created_time DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    deleted TINYINT DEFAULT 0 COMMENT '逻辑删除',
    INDEX idx_user_id (user_id),
    INDEX idx_latitude_longitude (latitude, longitude),
    INDEX idx_audit_status (audit_status),
    INDEX idx_publish_time (publish_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='藏宝点表';

-- 藏宝线索表(多级线索)
CREATE TABLE IF NOT EXISTS treasure_clue (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '线索ID',
    treasure_id BIGINT NOT NULL COMMENT '藏宝点ID',
    clue_level INT NOT NULL COMMENT '线索层级(从1开始)',
    clue_type TINYINT DEFAULT 1 COMMENT '线索类型: 1文本 2图片 3坐标 4谜题 5语音',
    content TEXT COMMENT '线索内容',
    image_url VARCHAR(500) COMMENT '图片URL',
    audio_url VARCHAR(500) COMMENT '语音URL',
    latitude DECIMAL(10, 7) COMMENT '线索坐标纬度',
    longitude DECIMAL(10, 7) COMMENT '线索坐标经度',
    geofence_radius INT DEFAULT 50 COMMENT '该线索GPS围栏半径(米)',
    hint TEXT COMMENT '该线索的提示',
    unlock_condition TEXT COMMENT '解锁条件(需达到的条件)',
    is_required TINYINT DEFAULT 1 COMMENT '是否必须: 0否 1是',
    sort_order INT DEFAULT 0 COMMENT '排序',
    created_time DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    deleted TINYINT DEFAULT 0 COMMENT '逻辑删除',
    INDEX idx_treasure_id (treasure_id),
    INDEX idx_clue_level (clue_level)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='藏宝线索表';

-- 藏宝图片表
CREATE TABLE IF NOT EXISTS treasure_image (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '图片ID',
    treasure_id BIGINT NOT NULL COMMENT '藏宝点ID',
    image_type TINYINT DEFAULT 1 COMMENT '图片类型: 1封面 2详情 3线索 4其他',
    image_url VARCHAR(500) NOT NULL COMMENT '图片URL',
    thumbnail_url VARCHAR(500) COMMENT '缩略图URL',
    sort_order INT DEFAULT 0 COMMENT '排序',
    created_time DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    deleted TINYINT DEFAULT 0 COMMENT '逻辑删除',
    INDEX idx_treasure_id (treasure_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='藏宝图片表';

-- ==================== 寻宝记录模块 ====================

-- 用户寻宝记录表
CREATE TABLE IF NOT EXISTS treasure_hunt (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '记录ID',
    user_id BIGINT NOT NULL COMMENT '用户ID',
    treasure_id BIGINT NOT NULL COMMENT '藏宝点ID',
    hunt_status TINYINT DEFAULT 0 COMMENT '寻宝状态: 0进行中 1已找到 2未找到(DNF) 3已放弃',
    start_time DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '开始时间',
    find_time DATETIME COMMENT '找到时间',
    give_up_time DATETIME COMMENT '放弃时间',
    current_clue_id BIGINT COMMENT '当前进度线索ID',
    current_clue_level INT COMMENT '当前进度线索层级',
    progress_percent INT DEFAULT 0 COMMENT '进度百分比',
    verify_method TINYINT COMMENT '验证方式: 1GPS围栏 2二维码 3手动输入',
    verify_latitude DECIMAL(10, 7) COMMENT '验证时纬度',
    verify_longitude DECIMAL(10, 7) COMMENT '验证时经度',
    verify_qr_content VARCHAR(255) COMMENT '验证二维码内容',
    is_rewarded TINYINT DEFAULT 0 COMMENT '是否已发放奖励',
    reward_points INT DEFAULT 0 COMMENT '获得积分',
    created_time DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    deleted TINYINT DEFAULT 0 COMMENT '逻辑删除',
    UNIQUE KEY uk_user_treasure (user_id, treasure_id),
    INDEX idx_user_id (user_id),
    INDEX idx_treasure_id (treasure_id),
    INDEX idx_hunt_status (hunt_status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户寻宝记录表';

-- 线索解锁记录表
CREATE TABLE IF NOT EXISTS clue_unlock (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT 'ID',
    hunt_id BIGINT NOT NULL COMMENT '寻宝记录ID',
    user_id BIGINT NOT NULL COMMENT '用户ID',
    clue_id BIGINT NOT NULL COMMENT '线索ID',
    clue_level INT NOT NULL COMMENT '线索层级',
    unlock_time DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '解锁时间',
    unlock_method TINYINT COMMENT '解锁方式: 1GPS 2解谜 3其他',
    unlock_latitude DECIMAL(10, 7) COMMENT '解锁时纬度',
    unlock_longitude DECIMAL(10, 7) COMMENT '解锁时经度',
    created_time DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    INDEX idx_hunt_id (hunt_id),
    INDEX idx_user_id (user_id),
    INDEX idx_clue_id (clue_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='线索解锁记录表';

-- 寻宝日志表
CREATE TABLE IF NOT EXISTS hunt_log (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '日志ID',
    user_id BIGINT NOT NULL COMMENT '用户ID',
    treasure_id BIGINT NOT NULL COMMENT '藏宝点ID',
    hunt_id BIGINT COMMENT '寻宝记录ID',
    log_type TINYINT DEFAULT 1 COMMENT '日志类型: 1找到日志 2未找到日志 3打卡日志 4评论',
    title VARCHAR(100) COMMENT '日志标题',
    content TEXT COMMENT '日志内容',
    is_spoiler TINYINT DEFAULT 0 COMMENT '是否包含剧透: 0否 1是',
    favorite_count INT DEFAULT 0 COMMENT '点赞数',
    comment_count INT DEFAULT 0 COMMENT '评论数',
    view_count INT DEFAULT 0 COMMENT '浏览数',
    status TINYINT DEFAULT 1 COMMENT '状态: 0隐藏 1公开 2审核中',
    created_time DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    deleted TINYINT DEFAULT 0 COMMENT '逻辑删除',
    INDEX idx_user_id (user_id),
    INDEX idx_treasure_id (treasure_id),
    INDEX idx_created_time (created_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='寻宝日志表';

-- 日志图片表
CREATE TABLE IF NOT EXISTS hunt_log_image (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '图片ID',
    log_id BIGINT NOT NULL COMMENT '日志ID',
    image_url VARCHAR(500) NOT NULL COMMENT '图片URL',
    thumbnail_url VARCHAR(500) COMMENT '缩略图URL',
    sort_order INT DEFAULT 0 COMMENT '排序',
    created_time DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    deleted TINYINT DEFAULT 0 COMMENT '逻辑删除',
    INDEX idx_log_id (log_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='日志图片表';

-- ==================== 互动社交模块 ====================

-- 评论表
CREATE TABLE IF NOT EXISTS comment (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '评论ID',
    user_id BIGINT NOT NULL COMMENT '评论用户ID',
    target_type TINYINT NOT NULL COMMENT '目标类型: 1藏宝点 2日志 3评论(回复)',
    target_id BIGINT NOT NULL COMMENT '目标ID',
    parent_id BIGINT DEFAULT 0 COMMENT '父评论ID(回复时用)',
    reply_user_id BIGINT COMMENT '回复用户ID',
    content TEXT NOT NULL COMMENT '评论内容',
    like_count INT DEFAULT 0 COMMENT '点赞数',
    status TINYINT DEFAULT 1 COMMENT '状态: 0隐藏 1显示',
    created_time DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    deleted TINYINT DEFAULT 0 COMMENT '逻辑删除',
    INDEX idx_target (target_type, target_id),
    INDEX idx_user_id (user_id),
    INDEX idx_parent_id (parent_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='评论表';

-- 点赞记录表
CREATE TABLE IF NOT EXISTS like_record (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT 'ID',
    user_id BIGINT NOT NULL COMMENT '用户ID',
    target_type TINYINT NOT NULL COMMENT '目标类型: 1藏宝点 2日志 3评论',
    target_id BIGINT NOT NULL COMMENT '目标ID',
    created_time DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    UNIQUE KEY uk_user_target (user_id, target_type, target_id),
    INDEX idx_target (target_type, target_id),
    INDEX idx_user_id (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='点赞记录表';

-- 收藏记录表
CREATE TABLE IF NOT EXISTS favorite (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT 'ID',
    user_id BIGINT NOT NULL COMMENT '用户ID',
    target_type TINYINT NOT NULL COMMENT '目标类型: 1藏宝点 2日志',
    target_id BIGINT NOT NULL COMMENT '目标ID',
    created_time DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    UNIQUE KEY uk_user_target (user_id, target_type, target_id),
    INDEX idx_target (target_type, target_id),
    INDEX idx_user_id (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='收藏记录表';

-- ==================== 成就徽章模块 ====================

-- 徽章模板表
CREATE TABLE IF NOT EXISTS badge (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '徽章ID',
    badge_name VARCHAR(50) NOT NULL COMMENT '徽章名称',
    badge_code VARCHAR(50) NOT NULL UNIQUE COMMENT '徽章编码',
    description VARCHAR(200) COMMENT '徽章描述',
    badge_type TINYINT DEFAULT 1 COMMENT '徽章类型: 1新手 2探索 3收藏 4社交 5活动 6稀有',
    rarity TINYINT DEFAULT 1 COMMENT '稀有度: 1普通 2稀有 3史诗 4传说',
    icon_url VARCHAR(500) COMMENT '徽章图标',
    unlock_condition TEXT COMMENT '解锁条件(JSON格式)',
    condition_type TINYINT DEFAULT 1 COMMENT '条件类型: 1藏宝数量 2找到数量 3积分达到 4连续打卡 5特殊事件',
    condition_value INT COMMENT '条件数值',
    reward_points INT DEFAULT 0 COMMENT '获得积分',
    sort_order INT DEFAULT 0 COMMENT '排序',
    status TINYINT DEFAULT 1 COMMENT '状态: 0禁用 1启用',
    created_time DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    deleted TINYINT DEFAULT 0 COMMENT '逻辑删除'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='徽章模板表';

-- 用户徽章关联表
CREATE TABLE IF NOT EXISTS user_badge (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT 'ID',
    user_id BIGINT NOT NULL COMMENT '用户ID',
    badge_id BIGINT NOT NULL COMMENT '徽章ID',
    unlock_time DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '获得时间',
    is_displayed TINYINT DEFAULT 0 COMMENT '是否展示在主页',
    created_time DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    UNIQUE KEY uk_user_badge (user_id, badge_id),
    INDEX idx_user_id (user_id),
    INDEX idx_badge_id (badge_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户徽章关联表';

-- 积分记录表
CREATE TABLE IF NOT EXISTS points_record (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT 'ID',
    user_id BIGINT NOT NULL COMMENT '用户ID',
    points INT NOT NULL COMMENT '积分变化(正为增加,负为减少)',
    balance INT NOT NULL COMMENT '变动后余额',
    record_type TINYINT NOT NULL COMMENT '记录类型: 1注册奖励 2找到藏宝 3发布藏宝 4完成成就 5连续签到 6系统奖励 7消费',
    target_type TINYINT COMMENT '关联目标类型',
    target_id BIGINT COMMENT '关联目标ID',
    description VARCHAR(200) COMMENT '描述',
    created_time DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    INDEX idx_user_id (user_id),
    INDEX idx_created_time (created_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='积分记录表';

-- 签到记录表
CREATE TABLE IF NOT EXISTS checkin_record (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT 'ID',
    user_id BIGINT NOT NULL COMMENT '用户ID',
    checkin_date DATE NOT NULL COMMENT '签到日期',
    checkin_time DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '签到时间',
    continuous_days INT DEFAULT 1 COMMENT '连续签到天数',
    reward_points INT DEFAULT 0 COMMENT '获得积分',
    created_time DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    UNIQUE KEY uk_user_date (user_id, checkin_date),
    INDEX idx_user_id (user_id),
    INDEX idx_checkin_date (checkin_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='签到记录表';

-- ==================== 动态时间轴模块 ====================

-- 动态表
CREATE TABLE IF NOT EXISTS timeline (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '动态ID',
    user_id BIGINT NOT NULL COMMENT '用户ID',
    timeline_type TINYINT NOT NULL COMMENT '动态类型: 1发布藏宝 2找到藏宝 3获得徽章 4发布日志 5签到',
    target_type TINYINT COMMENT '关联目标类型',
    target_id BIGINT COMMENT '关联目标ID',
    title VARCHAR(100) COMMENT '动态标题',
    content TEXT COMMENT '动态内容',
    image_urls TEXT COMMENT '图片URLs(JSON数组)',
    location_name VARCHAR(100) COMMENT '位置名称',
    latitude DECIMAL(10, 7) COMMENT '纬度',
    longitude DECIMAL(10, 7) COMMENT '经度',
    view_count INT DEFAULT 0 COMMENT '浏览数',
    like_count INT DEFAULT 0 COMMENT '点赞数',
    comment_count INT DEFAULT 0 COMMENT '评论数',
    status TINYINT DEFAULT 1 COMMENT '状态: 0隐藏 1公开 2仅自己可见',
    created_time DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    deleted TINYINT DEFAULT 0 COMMENT '逻辑删除',
    INDEX idx_user_id (user_id),
    INDEX idx_created_time (created_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='动态表';

-- ==================== 后台审核模块 ====================

-- 审核记录表
CREATE TABLE IF NOT EXISTS audit_record (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT 'ID',
    target_type TINYINT NOT NULL COMMENT '审核目标类型: 1藏宝点 2用户 3日志 4评论',
    target_id BIGINT NOT NULL COMMENT '目标ID',
    audit_user_id BIGINT NOT NULL COMMENT '审核人ID',
    audit_status TINYINT NOT NULL COMMENT '审核状态: 0待审核 1通过 2拒绝',
    audit_remark VARCHAR(500) COMMENT '审核备注',
    audit_time DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '审核时间',
    created_time DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    INDEX idx_target (target_type, target_id),
    INDEX idx_audit_user_id (audit_user_id),
    INDEX idx_audit_time (audit_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='审核记录表';

-- 举报记录表
CREATE TABLE IF NOT EXISTS report (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT 'ID',
    user_id BIGINT NOT NULL COMMENT '举报人ID',
    target_type TINYINT NOT NULL COMMENT '举报目标类型: 1藏宝点 2用户 3日志 4评论',
    target_id BIGINT NOT NULL COMMENT '目标ID',
    report_type TINYINT COMMENT '举报类型: 1违规内容 2虚假信息 3辱骂骚扰 4其他',
    reason VARCHAR(500) COMMENT '举报原因',
    image_urls TEXT COMMENT '证据图片URLs(JSON数组)',
    process_status TINYINT DEFAULT 0 COMMENT '处理状态: 0待处理 1已处理 2已忽略',
    process_remark VARCHAR(500) COMMENT '处理备注',
    process_user_id BIGINT COMMENT '处理人ID',
    process_time DATETIME COMMENT '处理时间',
    created_time DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    INDEX idx_user_id (user_id),
    INDEX idx_target (target_type, target_id),
    INDEX idx_process_status (process_status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='举报记录表';

-- ==================== 系统配置模块 ====================

-- 系统配置表
CREATE TABLE IF NOT EXISTS sys_config (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT 'ID',
    config_key VARCHAR(100) NOT NULL UNIQUE COMMENT '配置键',
    config_value TEXT COMMENT '配置值',
    config_name VARCHAR(100) COMMENT '配置名称',
    description VARCHAR(200) COMMENT '配置描述',
    config_type TINYINT DEFAULT 1 COMMENT '配置类型: 1文本 2数字 3布尔 4JSON',
    created_time DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    deleted TINYINT DEFAULT 0 COMMENT '逻辑删除'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='系统配置表';

-- 操作日志表
CREATE TABLE IF NOT EXISTS sys_operation_log (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT 'ID',
    user_id BIGINT COMMENT '操作用户ID',
    username VARCHAR(50) COMMENT '操作用户名',
    operation VARCHAR(100) COMMENT '操作描述',
    method VARCHAR(200) COMMENT '方法名',
    request_method VARCHAR(10) COMMENT '请求方式',
    request_url VARCHAR(500) COMMENT '请求URL',
    request_params TEXT COMMENT '请求参数',
    response_code INT COMMENT '响应状态码',
    response_msg VARCHAR(500) COMMENT '响应消息',
    ip VARCHAR(50) COMMENT 'IP地址',
    location VARCHAR(200) COMMENT '地点',
    browser VARCHAR(100) COMMENT '浏览器',
    os VARCHAR(100) COMMENT '操作系统',
    execution_time BIGINT COMMENT '执行时间(ms)',
    status TINYINT DEFAULT 1 COMMENT '状态: 0失败 1成功',
    error_msg TEXT COMMENT '错误信息',
    created_time DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    INDEX idx_user_id (user_id),
    INDEX idx_created_time (created_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='操作日志表';

-- ==================== 初始化数据 ====================

-- 插入角色数据
INSERT INTO sys_role (role_name, role_code, description) VALUES
('超级管理员', 'SUPER_ADMIN', '系统最高权限'),
('管理员', 'ADMIN', '后台管理员'),
('审核员', 'AUDITOR', '内容审核员'),
('普通用户', 'USER', '普通注册用户');

-- 插入菜单数据
INSERT INTO sys_menu (parent_id, menu_name, menu_type, path, component, permission, icon, sort_order) VALUES
(0, '系统管理', 1, '/system', null, null, 'setting', 1),
(1, '用户管理', 2, '/system/user', 'system/user/index', 'system:user:list', 'user', 1),
(1, '角色管理', 2, '/system/role', 'system/role/index', 'system:role:list', 'peoples', 2),
(1, '菜单管理', 2, '/system/menu', 'system/menu/index', 'system:menu:list', 'tree-table', 3),
(0, '内容管理', 1, '/content', null, null, 'documentation', 2),
(5, '藏宝审核', 2, '/content/treasure-audit', 'content/treasure-audit/index', 'content:treasure:audit', 'edit', 1),
(5, '日志管理', 2, '/content/log', 'content/log/index', 'content:log:list', 'log', 2),
(5, '举报管理', 2, '/content/report', 'content/report/index', 'content:report:list', 'warning', 3),
(0, '运营管理', 1, '/operation', null, null, 'chart', 3),
(9, '徽章管理', 2, '/operation/badge', 'operation/badge/index', 'operation:badge:list', 'medal', 1),
(9, '积分配置', 2, '/operation/points', 'operation/points/index', 'operation:points:list', 'money', 2),
(9, '系统配置', 2, '/operation/config', 'operation/config/index', 'operation:config:list', 'component', 3),
(0, '统计分析', 1, '/statistics', null, null, 'chart-line', 4),
(13, '用户统计', 2, '/statistics/user', 'statistics/user/index', 'statistics:user:view', 'peoples', 1),
(13, '藏宝统计', 2, '/statistics/treasure', 'statistics/treasure/index', 'statistics:treasure:view', 'location', 2);

-- 插入徽章数据
INSERT INTO badge (badge_name, badge_code, description, badge_type, rarity, condition_type, condition_value, reward_points) VALUES
('初次探索', 'FIRST_TREASURE', '完成首次藏宝探索', 1, 1, 2, 1, 10),
('藏宝达人', 'TREASURE_MASTER', '发布10个藏宝点', 1, 2, 1, 10, 100),
('探险家', 'EXPLORER', '找到50个藏宝点', 2, 2, 2, 50, 200),
('连续签到7天', 'CHECKIN_7', '连续签到7天', 5, 1, 4, 7, 50),
('连续签到30天', 'CHECKIN_30', '连续签到30天', 5, 2, 4, 30, 200),
('社交达人', 'SOCIAL_MASTER', '发布20篇日志', 4, 2, 6, 20, 150),
('万元户', 'POINTS_10000', '积分数达到10000', 3, 3, 3, 10000, 500);

-- 插入系统配置
INSERT INTO sys_config (config_key, config_value, config_name, description, config_type) VALUES
('points.register', '100', '注册赠送积分', '用户注册时赠送的积分', 2),
('points.find_treasure', '50', '找到藏宝积分', '每找到一个藏宝获得的积分', 2),
('points.publish_treasure', '30', '发布藏宝积分', '每发布一个藏宝获得的积分(审核通过后)', 2),
('points.checkin.base', '10', '签到基础积分', '每日签到基础积分', 2),
('points.checkin.max_continuous', '50', '连续签到最大积分', '连续签到最大每日积分', 2),
('geofence.default_radius', '50', '默认GPS围栏半径', '默认GPS围栏半径(米)', 2),
('audit.auto_approve', 'false', '自动审核开关', '是否开启自动审核', 3);
