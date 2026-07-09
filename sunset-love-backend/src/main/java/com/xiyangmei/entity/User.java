package com.xiyangmei.entity;

import com.baomidou.mybatisplus.annotation.*;
import java.time.LocalDateTime;

@TableName("user")
public class User {
    @TableId(type = IdType.AUTO)
    private Long id;
    private String phone;
    private String password;
    private String nickname;
    private String realName;
    private Integer gender;
    private Integer age;
    private Integer height;
    private String city;
    private String education;
    private String income;
    private String marital;
    private Integer hasChildren;
    private Integer childrenLiveTogether;
    private String hobbies;
    private String selfIntro;
    private String avatarUrl;
    private Integer verified;
    private Integer status;
    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createTime;
    @TableField(fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updateTime;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }
    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }
    public String getNickname() { return nickname; }
    public void setNickname(String nickname) { this.nickname = nickname; }
    public String getRealName() { return realName; }
    public void setRealName(String realName) { this.realName = realName; }
    public Integer getGender() { return gender; }
    public void setGender(Integer gender) { this.gender = gender; }
    public Integer getAge() { return age; }
    public void setAge(Integer age) { this.age = age; }
    public Integer getHeight() { return height; }
    public void setHeight(Integer height) { this.height = height; }
    public String getCity() { return city; }
    public void setCity(String city) { this.city = city; }
    public String getEducation() { return education; }
    public void setEducation(String education) { this.education = education; }
    public String getIncome() { return income; }
    public void setIncome(String income) { this.income = income; }
    public String getMarital() { return marital; }
    public void setMarital(String marital) { this.marital = marital; }
    public Integer getHasChildren() { return hasChildren; }
    public void setHasChildren(Integer hasChildren) { this.hasChildren = hasChildren; }
    public Integer getChildrenLiveTogether() { return childrenLiveTogether; }
    public void setChildrenLiveTogether(Integer childrenLiveTogether) { this.childrenLiveTogether = childrenLiveTogether; }
    public String getHobbies() { return hobbies; }
    public void setHobbies(String hobbies) { this.hobbies = hobbies; }
    public String getSelfIntro() { return selfIntro; }
    public void setSelfIntro(String selfIntro) { this.selfIntro = selfIntro; }
    public String getAvatarUrl() { return avatarUrl; }
    public void setAvatarUrl(String avatarUrl) { this.avatarUrl = avatarUrl; }
    public Integer getVerified() { return verified; }
    public void setVerified(Integer verified) { this.verified = verified; }
    public Integer getStatus() { return status; }
    public void setStatus(Integer status) { this.status = status; }
    public LocalDateTime getCreateTime() { return createTime; }
    public void setCreateTime(LocalDateTime createTime) { this.createTime = createTime; }
    public LocalDateTime getUpdateTime() { return updateTime; }
    public void setUpdateTime(LocalDateTime updateTime) { this.updateTime = updateTime; }
}
