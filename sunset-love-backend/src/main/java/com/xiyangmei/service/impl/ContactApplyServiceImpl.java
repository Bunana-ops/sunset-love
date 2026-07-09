package com.xiyangmei.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.xiyangmei.entity.ContactApply;
import com.xiyangmei.entity.User;
import com.xiyangmei.mapper.ContactApplyMapper;
import com.xiyangmei.mapper.UserMapper;
import com.xiyangmei.service.ContactApplyService;
import org.springframework.stereotype.Service;

@Service
public class ContactApplyServiceImpl implements ContactApplyService {

    private final ContactApplyMapper contactApplyMapper;
    private final UserMapper userMapper;

    public ContactApplyServiceImpl(ContactApplyMapper contactApplyMapper, UserMapper userMapper) {
        this.contactApplyMapper = contactApplyMapper;
        this.userMapper = userMapper;
    }

    @Override
    public void apply(Long applicantId, Long targetId) {
        if (applicantId.equals(targetId)) {
            throw new RuntimeException("不能向自己申请联系方式");
        }

        User target = userMapper.selectById(targetId);
        if (target == null) {
            throw new RuntimeException("用户不存在");
        }

        LambdaQueryWrapper<ContactApply> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ContactApply::getApplicantId, applicantId)
               .eq(ContactApply::getTargetId, targetId)
               .eq(ContactApply::getStatus, 0);
        if (contactApplyMapper.selectCount(wrapper) > 0) {
            throw new RuntimeException("您已提交过申请，请等待对方处理");
        }

        ContactApply apply = new ContactApply();
        apply.setApplicantId(applicantId);
        apply.setTargetId(targetId);
        apply.setStatus(0);
        contactApplyMapper.insert(apply);
    }

    @Override
    public String checkApply(Long applicantId, Long targetId) {
        LambdaQueryWrapper<ContactApply> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ContactApply::getApplicantId, applicantId)
               .eq(ContactApply::getTargetId, targetId)
               .eq(ContactApply::getStatus, 1)
               .orderByDesc(ContactApply::getUpdateTime)
               .last("LIMIT 1");
        ContactApply apply = contactApplyMapper.selectOne(wrapper);

        if (apply != null) {
            User target = userMapper.selectById(targetId);
            return target != null ? target.getPhone() : null;
        }

        LambdaQueryWrapper<ContactApply> pendingWrapper = new LambdaQueryWrapper<>();
        pendingWrapper.eq(ContactApply::getApplicantId, applicantId)
                      .eq(ContactApply::getTargetId, targetId)
                      .eq(ContactApply::getStatus, 0);
        if (contactApplyMapper.selectCount(pendingWrapper) > 0) {
            return "PENDING";
        }

        return "REJECTED";
    }
}
