-- 创建数据库
CREATE DATABASE IF NOT EXISTS sunset_love DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE sunset_love;

-- 用户表
DROP TABLE IF EXISTS `user`;
CREATE TABLE `user` (
    `id`          BIGINT       NOT NULL AUTO_INCREMENT COMMENT '用户ID',
    `phone`       VARCHAR(20)  NOT NULL COMMENT '手机号（登录账号）',
    `password`    VARCHAR(100) NOT NULL COMMENT '密码',
    `nickname`    VARCHAR(50)  DEFAULT NULL COMMENT '昵称',
    `real_name`   VARCHAR(50)  DEFAULT NULL COMMENT '真实姓名',
    `gender`      TINYINT      DEFAULT NULL COMMENT '性别 0-女 1-男',
    `age`         INT          DEFAULT NULL COMMENT '年龄',
    `height`      INT          DEFAULT NULL COMMENT '身高(cm)',
    `city`        VARCHAR(50)  DEFAULT NULL COMMENT '所在城市',
    `education`   VARCHAR(50)  DEFAULT NULL COMMENT '学历',
    `income`      VARCHAR(50)  DEFAULT NULL COMMENT '收入范围',
    `marital`     VARCHAR(20)  DEFAULT NULL COMMENT '婚姻状况',
    `has_children` TINYINT     DEFAULT NULL COMMENT '有无子女 0-无 1-有',
    `children_live_together` TINYINT DEFAULT NULL COMMENT '子女是否同住 0-否 1-是',
    `hobbies`     VARCHAR(255) DEFAULT NULL COMMENT '兴趣爱好（逗号分隔）',
    `self_intro`  TEXT         DEFAULT NULL COMMENT '自我简介',
    `avatar_url`  VARCHAR(255) DEFAULT NULL COMMENT '头像URL',
    `verified`    TINYINT      DEFAULT 0 COMMENT '是否实名认证 0-否 1-是',
    `status`      TINYINT      DEFAULT 1 COMMENT '账号状态 0-禁用 1-正常',
    `create_time` DATETIME     DEFAULT CURRENT_TIMESTAMP COMMENT '注册时间',
    `update_time` DATETIME     DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_phone` (`phone`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户表';

-- 联系方式申请表
DROP TABLE IF EXISTS `contact_apply`;
CREATE TABLE `contact_apply` (
    `id`            BIGINT   NOT NULL AUTO_INCREMENT COMMENT '申请记录ID',
    `applicant_id`  BIGINT   NOT NULL COMMENT '申请人ID',
    `target_id`     BIGINT   NOT NULL COMMENT '被申请人ID',
    `status`        TINYINT  NOT NULL DEFAULT 0 COMMENT '申请状态 0-待审核 1-已同意 2-已拒绝',
    `create_time`   DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '申请时间',
    `update_time`   DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '处理时间',
    PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='联系方式申请表';

-- 系统用户表（后台管理员）
DROP TABLE IF EXISTS `system_user`;
CREATE TABLE `system_user` (
    `id`          BIGINT       NOT NULL AUTO_INCREMENT COMMENT '管理员ID',
    `username`    VARCHAR(50)  NOT NULL COMMENT '用户名',
    `password`    VARCHAR(100) NOT NULL COMMENT '密码',
    `role`        VARCHAR(20)  DEFAULT 'admin' COMMENT '角色',
    `create_time` DATETIME     DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_username` (`username`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='系统用户表';

-- ====== 演示数据 ======

-- 管理员账号（密码 123456）
INSERT INTO `system_user` (`username`, `password`, `role`) VALUES
('admin', 'e10adc3949ba59abbe56e057f20f883e', 'admin');

-- 用户演示数据（密码统一为 123456，MD5: e10adc3949ba59abbe56e057f20f883e）
INSERT INTO `user` (`phone`, `password`, `nickname`, `real_name`, `gender`, `age`, `height`, `city`, `education`, `income`, `marital`, `has_children`, `children_live_together`, `hobbies`, `self_intro`, `verified`, `status`) VALUES
('13800001001', 'e10adc3949ba59abbe56e057f20f883e', '淑华', '张淑华', 0, 58, 162, '北京', '本科', '退休金5000+', '离异', 1, 0, '广场舞,旅游,养花', '退休教师，性格开朗温和，喜欢跳广场舞、养花种草。子女已成家，希望找到一位志同道合的伴侣共度晚年。', 1, 1),
('13800001002', 'e10adc3949ba59abbe56e057f20f883e', '建国', '李建国', 1, 62, 175, '上海', '本科', '退休金8000+', '丧偶', 1, 0, '太极拳,下棋,书法', '退休工程师，身体健康，爱好太极拳和书法。性格稳重，生活规律，期待遇到温柔善良的有缘人。', 1, 1),
('13800001003', 'e10adc3949ba59abbe56e057f20f883e', '秀英', '王秀英', 0, 55, 158, '成都', '大专', '退休金4000+', '离异', 1, 0, '烹饪,唱歌,旅游', '性格活泼开朗，做得一手好菜。喜欢唱歌、旅游，希望找到能一起看世界的人。', 1, 1),
('13800001004', 'e10adc3949ba59abbe56e057f20f883e', '德明', '赵德明', 1, 65, 172, '杭州', '大专', '退休金7000+', '离异', 1, 0, '摄影,旅游,钓鱼', '退休干部，热爱摄影和旅行。走遍了大半个中国，想找一位愿意一起看风景的女士。', 1, 1),
('13800001005', 'e10adc3949ba59abbe56e057f20f883e', '美兰', '陈美兰', 0, 52, 160, '广州', '本科', '退休金6000+', '离异', 1, 0, '瑜伽,烹饪,养花', '优雅知性，喜欢瑜伽和养生。希望找到成熟稳重的男士，一起享受慢生活。', 1, 1),
('13800001006', 'e10adc3949ba59abbe56e057f20f883e', '志强', '刘志强', 1, 60, 178, '南京', '本科', '退休金6000+', '丧偶', 1, 0, '书法,下棋,太极拳', '退休教师，文雅儒雅。擅长书法和围棋，想找一位知书达理的女士相伴。', 1, 1),
('13800001007', 'e10adc3949ba59abbe56e057f20f883e', '丽华', '周丽华', 0, 63, 155, '深圳', '高中', '退休金3000+', '离异', 1, 0, '广场舞,旅游,唱歌', '活力四射的退休大姐，广场舞领队。热爱生活，希望找个伴一起跳广场舞、逛公园。', 1, 1),
('13800001008', 'e10adc3949ba59abbe56e057f20f883e', '国强', '吴国强', 1, 58, 170, '武汉', '高中', '退休金4000+', '离异', 1, 0, '钓鱼,下棋,烹饪', '开朗幽默的退休工人，喜欢钓鱼和下厨。做得一手湖北菜，等你来品尝。', 1, 1),
('13800001009', 'e10adc3949ba59abbe56e057f20f883e', '雅琴', '林雅琴', 0, 56, 163, '北京', '本科', '退休金5000+', '丧偶', 1, 0, '书法,绘画,养花', '退休会计师，爱好国画和书法。气质优雅，欲寻一位有文化修养的男士。', 1, 1),
('13800001010', 'e10adc3949ba59abbe56e057f20f883e', '光明', '郑光明', 1, 55, 168, '广州', '中专', '退休金5000+', '离异', 1, 0, '烹饪,摄影,旅游', '热爱生活的退休厨师，做得一手好粤菜。开朗爱笑，希望找到一位爱美食的女士。', 1, 1);
