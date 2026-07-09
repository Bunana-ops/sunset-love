package com.xiyangmei.controller;

import com.xiyangmei.dto.*;
import com.xiyangmei.entity.User;
import com.xiyangmei.service.ContactApplyService;
import com.xiyangmei.service.UserService;
import org.springframework.web.bind.annotation.*;

import javax.validation.Valid;
import java.util.List;

@RestController
@RequestMapping("/api/user")
public class UserController {

    private final UserService userService;
    private final ContactApplyService contactApplyService;

    public UserController(UserService userService, ContactApplyService contactApplyService) {
        this.userService = userService;
        this.contactApplyService = contactApplyService;
    }

    @GetMapping("/health")
    public ApiResult<String> health() {
        return ApiResult.success("ok");
    }

    @PostMapping("/register")
    public ApiResult<User> register(@Valid @RequestBody RegisterRequest request) {
        try {
            User user = userService.register(request);
            user.setPassword(null);
            return ApiResult.success(user);
        } catch (RuntimeException e) {
            return ApiResult.error(e.getMessage());
        }
    }

    @PostMapping("/login")
    public ApiResult<User> login(@Valid @RequestBody LoginRequest request) {
        try {
            User user = userService.login(request);
            user.setPassword(null);
            return ApiResult.success(user);
        } catch (RuntimeException e) {
            return ApiResult.error(e.getMessage());
        }
    }

    @GetMapping("/list")
    public ApiResult<List<UserVO>> getUserList(
            @RequestParam(required = false) Integer gender,
            @RequestParam(required = false) Integer ageMin,
            @RequestParam(required = false) Integer ageMax) {
        List<UserVO> list = userService.getUserList(gender, ageMin, ageMax);
        return ApiResult.success(list);
    }

    @GetMapping("/{id}")
    public ApiResult<UserVO> getUserDetail(@PathVariable Long id) {
        try {
            UserVO vo = userService.getUserDetail(id);
            return ApiResult.success(vo);
        } catch (RuntimeException e) {
            return ApiResult.error(e.getMessage());
        }
    }

    @PostMapping("/apply/{targetId}")
    public ApiResult<Void> applyContact(
            @RequestParam Long applicantId,
            @PathVariable Long targetId) {
        try {
            contactApplyService.apply(applicantId, targetId);
            return ApiResult.success();
        } catch (RuntimeException e) {
            return ApiResult.error(e.getMessage());
        }
    }

    @GetMapping("/check-apply/{targetId}")
    public ApiResult<String> checkApply(
            @RequestParam Long applicantId,
            @PathVariable Long targetId) {
        try {
            String result = contactApplyService.checkApply(applicantId, targetId);
            return ApiResult.success(result);
        } catch (RuntimeException e) {
            return ApiResult.error(e.getMessage());
        }
    }
}
