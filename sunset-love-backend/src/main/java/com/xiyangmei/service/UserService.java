package com.xiyangmei.service;

import com.xiyangmei.dto.LoginRequest;
import com.xiyangmei.dto.RegisterRequest;
import com.xiyangmei.dto.UserVO;
import com.xiyangmei.entity.User;

import java.util.List;

public interface UserService {
    User register(RegisterRequest request);
    User login(LoginRequest request);
    List<UserVO> getUserList(Integer gender, Integer ageMin, Integer ageMax);
    UserVO getUserDetail(Long id);
}
