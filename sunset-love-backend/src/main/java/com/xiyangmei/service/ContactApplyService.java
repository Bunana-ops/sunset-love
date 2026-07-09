package com.xiyangmei.service;

public interface ContactApplyService {
    void apply(Long applicantId, Long targetId);
    String checkApply(Long applicantId, Long targetId);
}
