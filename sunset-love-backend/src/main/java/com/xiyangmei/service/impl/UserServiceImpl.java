package com.xiyangmei.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.xiyangmei.dto.LoginRequest;
import com.xiyangmei.dto.RegisterRequest;
import com.xiyangmei.dto.UserVO;
import com.xiyangmei.entity.User;
import com.xiyangmei.mapper.UserMapper;
import com.xiyangmei.service.UserService;
import org.springframework.beans.BeanUtils;
import org.springframework.stereotype.Service;
import org.springframework.util.DigestUtils;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class UserServiceImpl implements UserService {

    private final UserMapper userMapper;

    public UserServiceImpl(UserMapper userMapper) {
        this.userMapper = userMapper;
    }

    @Override
    public User register(RegisterRequest request) {
        LambdaQueryWrapper<User> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(User::getPhone, request.getPhone());
        if (userMapper.selectCount(wrapper) > 0) {
            throw new RuntimeException("该手机号已被注册");
        }

        User user = new User();
        user.setPhone(request.getPhone());
        user.setPassword(DigestUtils.md5DigestAsHex(request.getPassword().getBytes()));
        user.setNickname(request.getNickname());
        user.setGender(request.getGender());
        user.setAge(request.getAge());
        user.setVerified(0);
        user.setStatus(1);
        userMapper.insert(user);
        return user;
    }

    @Override
    public User login(LoginRequest request) {
        LambdaQueryWrapper<User> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(User::getPhone, request.getPhone())
               .eq(User::getPassword, DigestUtils.md5DigestAsHex(request.getPassword().getBytes()));
        User user = userMapper.selectOne(wrapper);
        if (user == null) {
            throw new RuntimeException("手机号或密码错误");
        }
        return user;
    }

    @Override
    public List<UserVO> getUserList(Integer gender, Integer ageMin, Integer ageMax) {
        LambdaQueryWrapper<User> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(User::getStatus, 1);
        if (gender != null) {
            wrapper.eq(User::getGender, gender);
        }
        if (ageMin != null) {
            wrapper.ge(User::getAge, ageMin);
        }
        if (ageMax != null) {
            wrapper.le(User::getAge, ageMax);
        }
        wrapper.orderByDesc(User::getCreateTime);

        List<User> users = userMapper.selectList(wrapper);
        return users.stream().map(this::toVO).collect(Collectors.toList());
    }

    @Override
    public UserVO getUserDetail(Long id) {
        User user = userMapper.selectById(id);
        if (user == null) {
            throw new RuntimeException("用户不存在");
        }
        return toVO(user);
    }

    private UserVO toVO(User user) {
        UserVO vo = new UserVO();
        BeanUtils.copyProperties(user, vo);
        vo.setPhone(desensitizePhone(user.getPhone()));
        return vo;
    }

    private String desensitizePhone(String phone) {
        if (phone == null || phone.length() < 7) {
            return phone;
        }
        return phone.substring(0, 3) + "****" + phone.substring(7);
    }
}
