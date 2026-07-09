/* ============================================================
   夕阳美 - 主应用逻辑
   导航、渲染、弹窗、表单、交互
   ============================================================ */

// ====== DOM 就绪 ======
const API_BASE_URL = 'http://localhost:8080/api/user';
let membersData = [];
let membersLoadPromise = null;
let currentUser = null;

document.addEventListener('DOMContentLoaded', () => {
    currentUser = getStoredUser();
    initNavigation();
    initMobileMenu();
    initHomePage();
    initProfilesPage();
    initActivitiesPage();
    initStoriesPage();
    initRegisterModal();
    initLoginModal();
    initProfileDetailModal();
    initStatAnimation();
    if (currentUser) {
        updateUIForLoggedIn(currentUser);
    }
});

// ====== Toast 通知 ======
function showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
}

// ====== 导航系统 ======
function initNavigation() {
    const navLinks = document.querySelectorAll('[data-nav]');
    const sections = document.querySelectorAll('.page-section');

    function navigateTo(target) {
        // 更新导航激活态
        navLinks.forEach(link => link.classList.remove('active'));
        const activeLink = document.querySelector(`[data-nav="${target}"]`);
        if (activeLink) activeLink.classList.add('active');

        // 切换页面
        sections.forEach(s => s.classList.remove('active'));
        const targetSection = document.getElementById(`page-${target}`);
        if (targetSection) {
            targetSection.classList.add('active');
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    }

    // 导航链接点击
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const target = link.dataset.nav;
            navigateTo(target);
        });
    });

    // 按钮中的导航（通过 data-nav 属性）
    document.addEventListener('click', (e) => {
        const navBtn = e.target.closest('[data-nav]');
        if (navBtn && !navBtn.closest('nav')) {
            e.preventDefault();
            navigateTo(navBtn.dataset.nav);
        }
    });
}

// 移动端菜单
function initMobileMenu() {
    const btn = document.getElementById('mobileMenuBtn');
    const nav = document.getElementById('mainNav');
    if (!btn || !nav) return;
    btn.addEventListener('click', () => {
        nav.classList.toggle('open');
        btn.textContent = nav.classList.contains('open') ? '✕' : '☰';
    });
}

// ====== 数字滚动动画 ======
function initStatAnimation() {
    const statMembers = document.getElementById('statMembers');
    const statCouples = document.getElementById('statCouples');
    const statActivities = document.getElementById('statActivities');

    if (!statMembers) return;

    const targets = [
        { el: statMembers, target: 12568, suffix: '' },
        { el: statCouples, target: 3286, suffix: '' },
        { el: statActivities, target: 568, suffix: '' },
    ];

    let animated = false;

    function animate() {
        if (animated) return;
        animated = true;

        targets.forEach(({ el, target, suffix }) => {
            const duration = 2000;
            const start = performance.now();
            const startVal = 0;

            function step(now) {
                const elapsed = now - start;
                const progress = Math.min(elapsed / duration, 1);
                // ease-out
                const eased = 1 - Math.pow(1 - progress, 3);
                const current = Math.floor(startVal + (target - startVal) * eased);
                el.textContent = current.toLocaleString() + suffix;
                if (progress < 1) {
                    requestAnimationFrame(step);
                }
            }

            requestAnimationFrame(step);
        });
    }

    // 使用 IntersectionObserver 在可见时触发
    const observer = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting) {
            animate();
            observer.disconnect();
        }
    }, { threshold: 0.5 });

    observer.observe(statMembers.parentElement);
}

function getStoredUser() {
    try {
        const saved = localStorage.getItem('sunsetLoveUser');
        return saved ? JSON.parse(saved) : null;
    } catch (error) {
        return null;
    }
}

function saveStoredUser(user) {
    localStorage.setItem('sunsetLoveUser', JSON.stringify(user));
}

function clearStoredUser() {
    localStorage.removeItem('sunsetLoveUser');
}

async function apiRequest(path, options = {}) {
    const response = await fetch(`${API_BASE_URL}${path}`, {
        headers: {
            'Content-Type': 'application/json'
        },
        ...options
    });

    let payload = {};
    try {
        payload = await response.json();
    } catch (error) {
        payload = {};
    }

    if (!response.ok || payload.code !== 200) {
        throw new Error(payload.message || '请求失败');
    }

    return payload.data;
}

function normalizeMember(member) {
    const gender = member.gender === 1 ? 'male' : 'female';
    const city = member.city || '未知城市';
    const tags = (member.hobbies || '')
        .split(',')
        .map(tag => tag.trim())
        .filter(Boolean)
        .slice(0, 4);

    return {
        id: member.id,
        name: member.nickname || member.realName || member.phone || '会员',
        gender,
        age: member.age || 0,
        city,
        cityLabel: city,
        emoji: gender === 'male' ? '👨' : '👩',
        verified: Boolean(member.verified),
        tags,
        desc: member.selfIntro || '这个会员还没有填写简介，期待和TA相遇。',
        intro: member.selfIntro || '这个会员还没有填写简介，期待和TA相遇。',
        expect: '期待遇到志同道合、真诚相待的朋友。',
        height: member.height ? `${member.height}cm` : '未填写',
        education: member.education || '未填写',
        income: member.income || '未填写',
        marital: member.marital || '未填写',
        raw: member
    };
}

async function loadMembersFromBackend() {
    if (membersData.length > 0) {
        return membersData;
    }
    if (membersLoadPromise) {
        return membersLoadPromise;
    }

    membersLoadPromise = (async () => {
        try {
            const data = await apiRequest('/list');
            membersData = Array.isArray(data) ? data.map(normalizeMember) : [];
            return membersData;
        } catch (error) {
            console.error(error);
            membersData = [];
            showToast(error.message || '会员列表加载失败，请检查后端服务', 'error');
            return [];
        }
    })();

    try {
        return await membersLoadPromise;
    } finally {
        membersLoadPromise = null;
    }
}

function bindMemberCardActions(container) {
    container.querySelectorAll('.btn-view-profile').forEach(btn => {
        btn.addEventListener('click', () => {
            const memberId = parseInt(btn.dataset.memberId, 10);
            openProfileDetail(memberId);
        });
    });
}

function getCityCode(city) {
    const cityMap = {
        beijing: '北京',
        shanghai: '上海',
        guangzhou: '广州',
        shenzhen: '深圳',
        chengdu: '成都',
        hangzhou: '杭州',
        nanjing: '南京',
        wuhan: '武汉'
    };
    const value = (city || '').trim();
    const lower = value.toLowerCase();
    return Object.keys(cityMap).find(key => cityMap[key] === value) || lower;
}

// ====== 首页 ======
function initHomePage() {
    renderHomeActivities();
    loadMembersFromBackend().then(() => renderHomeRecommendCards());
}

function renderHomeRecommendCards() {
    const container = document.getElementById('homeRecommendCards');
    if (!container) return;

    const shuffled = [...membersData].sort(() => Math.random() - 0.5).slice(0, 4);
    if (shuffled.length === 0) {
        container.innerHTML = '<div style="text-align:center;padding:40px;color:var(--text-lighter);">暂无会员数据，请先启动后端服务并导入数据库。</div>';
        return;
    }

    container.innerHTML = shuffled.map(m => createMemberCard(m)).join('');
    bindMemberCardActions(container);
}

function renderHomeActivities() {
    const container = document.getElementById('homeActivityList');
    if (!container) return;
    const upcoming = activitiesData.upcoming.slice(0, 3);
    container.innerHTML = upcoming.map(a => `
        <div class="activity-preview-item" data-activity-id="${a.id}">
            <div class="activity-date">
                <span class="activity-date-day">${a.day}</span>
                <span class="activity-date-month">${a.month}</span>
            </div>
            <div class="activity-info">
                <h4>${a.title} ${a.tag === 'hot' ? '<span class="activity-tag hot">🔥 热门</span>' : ''}${a.tag === 'new' ? '<span class="activity-tag new">🆕 新活动</span>' : ''}</h4>
                <p>📍 ${a.city} · ${a.location} | 🕐 ${a.time} | 👥 ${a.signed}/${a.spots}人已报名</p>
            </div>
            <button class="btn btn-outline">立即报名</button>
        </div>
    `).join('');

    // 报名按钮事件
    container.querySelectorAll('.btn-outline').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            showToast('请先登录后再报名活动', 'info');
        });
    });
}

// ====== 会员卡片渲染 ======
function createMemberCard(member) {
    return `
        <div class="member-card" data-member-id="${member.id}">
            <div class="card-avatar">
                <span class="card-avatar-emoji">${member.emoji}</span>
                ${member.verified ? '<span class="card-verified">✅ 已认证</span>' : ''}
            </div>
            <div class="card-body">
                <h3>${member.name}</h3>
                <p class="card-meta">${member.gender === 'male' ? '♂️' : '♀️'} ${member.age}岁 · ${member.cityLabel}</p>
                <div class="card-tags">
                    ${member.tags.map(t => `<span class="tag">${t}</span>`).join('')}
                </div>
                <p class="card-desc">${member.desc}</p>
            </div>
            <div class="card-footer">
                <button class="btn btn-outline btn-view-profile" data-member-id="${member.id}">查看详情</button>
            </div>
        </div>
    `;
}

// ====== 找对象页面 ======
let currentProfilePage = 1;
const profilesPerPage = 6;
let currentFilters = { gender: 'all', age: 'all', city: 'all' };

function initProfilesPage() {
    const searchBtn = document.getElementById('btnSearch');
    const resetBtn = document.getElementById('btnReset');

    if (searchBtn) {
        searchBtn.addEventListener('click', () => {
            currentFilters.gender = document.getElementById('filterGender').value;
            currentFilters.age = document.getElementById('filterAge').value;
            currentFilters.city = document.getElementById('filterCity').value;
            currentProfilePage = 1;
            renderProfiles();
        });
    }

    if (resetBtn) {
        resetBtn.addEventListener('click', () => {
            document.getElementById('filterGender').value = 'all';
            document.getElementById('filterAge').value = 'all';
            document.getElementById('filterCity').value = 'all';
            currentFilters = { gender: 'all', age: 'all', city: 'all' };
            currentProfilePage = 1;
            renderProfiles();
        });
    }

    loadMembersFromBackend().then(() => renderProfiles());
}

function getFilteredMembers() {
    return membersData.filter(m => {
        if (currentFilters.gender !== 'all' && m.gender !== currentFilters.gender) return false;
        if (currentFilters.city !== 'all' && getCityCode(m.city) !== currentFilters.city) return false;
        if (currentFilters.age !== 'all') {
            const [min, max] = currentFilters.age.split('-').map(n => parseInt(n, 10));
            if (max) {
                if (m.age < min || m.age > max) return false;
            } else {
                if (m.age < min) return false;
            }
        }
        return true;
    });
}

function renderProfiles() {
    const container = document.getElementById('profileCards');
    const paginationContainer = document.getElementById('profilePagination');
    if (!container) return;

    const filtered = getFilteredMembers();
    const totalPages = Math.ceil(filtered.length / profilesPerPage);
    const start = (currentProfilePage - 1) * profilesPerPage;
    const pageMembers = filtered.slice(start, start + profilesPerPage);

    if (pageMembers.length === 0) {
        container.innerHTML = '<div style="text-align:center;padding:60px;color:var(--text-lighter);font-size:var(--font-xl);">😔 没有找到匹配的会员，试试放宽筛选条件吧</div>';
    } else {
        container.innerHTML = pageMembers.map(m => createMemberCard(m)).join('');
        bindMemberCardActions(container);
    }

    if (totalPages > 1 && paginationContainer) {
        let paginationHTML = '';
        paginationHTML += `<button ${currentProfilePage === 1 ? 'disabled' : ''} data-page="${currentProfilePage - 1}">◀</button>`;
        for (let i = 1; i <= totalPages; i++) {
            paginationHTML += `<button class="${i === currentProfilePage ? 'active' : ''}" data-page="${i}">${i}</button>`;
        }
        paginationHTML += `<button ${currentProfilePage === totalPages ? 'disabled' : ''} data-page="${currentProfilePage + 1}">▶</button>`;
        paginationContainer.innerHTML = paginationHTML;

        paginationContainer.querySelectorAll('button').forEach(btn => {
            btn.addEventListener('click', () => {
                const page = parseInt(btn.dataset.page, 10);
                if (page >= 1 && page <= totalPages) {
                    currentProfilePage = page;
                    renderProfiles();
                    container.scrollIntoView({ behavior: 'smooth' });
                }
            });
        });
    } else if (paginationContainer) {
        paginationContainer.innerHTML = '';
    }
}

// ====== 活动页面 ======
let currentActivityTab = 'upcoming';

function initActivitiesPage() {
    const tabs = document.querySelectorAll('.activity-tab');
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            currentActivityTab = tab.dataset.tab;
            renderActivities();
        });
    });
    renderActivities();
}

function renderActivities() {
    const container = document.getElementById('activityGrid');
    if (!container) return;

    const data = currentActivityTab === 'upcoming' ? activitiesData.upcoming : activitiesData.past;
    const isUpcoming = currentActivityTab === 'upcoming';

    container.innerHTML = data.map(a => `
        <div class="activity-card">
            <div class="activity-card-header ${a.type}">
                <span>${a.emoji}</span>
            </div>
            <div class="activity-card-body">
                <h3>${a.title} ${a.tag === 'hot' ? '🔥' : ''}${a.tag === 'new' ? '🆕' : ''}</h3>
                <p class="activity-card-meta">📅 ${a.date} ${a.weekday} | 🕐 ${a.time}</p>
                <p class="activity-card-meta">📍 ${a.city} · ${a.location}</p>
                <p>${a.desc}</p>
            </div>
            <div class="activity-card-footer">
                ${isUpcoming ? `<span class="activity-spots">👥 已报名 ${a.signed}/${a.spots} 人</span>` : `<span style="color:var(--text-lighter);">✅ 已结束</span>`}
                ${isUpcoming ? `<button class="btn btn-primary btn-sign-up" data-activity-id="${a.id}">立即报名</button>` : `<button class="btn btn-outline btn-view-activity" data-activity-id="${a.id}">查看回顾</button>`}
            </div>
        </div>
    `).join('');

    container.querySelectorAll('.btn-sign-up').forEach(btn => {
        btn.addEventListener('click', () => {
            showToast('请先登录后再报名活动', 'info');
        });
    });

    container.querySelectorAll('.btn-view-activity').forEach(btn => {
        btn.addEventListener('click', () => {
            showToast('精彩回顾页面开发中，敬请期待', 'info');
        });
    });
}

// ====== 幸福故事页面 ======
function initStoriesPage() {
    const container = document.getElementById('storiesGrid');
    if (!container) return;

    container.innerHTML = storiesData.map(s => `
        <div class="story-card">
            <div class="story-image ${s.imageClass}">
                <span>${s.emoji}</span>
            </div>
            <div class="story-body">
                <h3>${s.couple}</h3>
                <p class="story-couple">${s.ages} · ${s.city} · ${s.date}</p>
                <p class="story-text">${s.story}</p>
            </div>
            <div class="story-footer">
                <button class="btn btn-outline btn-block btn-read-story" data-story-id="${s.id}">📖 阅读完整故事</button>
            </div>
        </div>
    `).join('');

    container.querySelectorAll('.btn-read-story').forEach(btn => {
        btn.addEventListener('click', () => {
            const storyId = parseInt(btn.dataset.storyId);
            const story = storiesData.find(s => s.id === storyId);
            if (story) {
                showToast(`「${story.couple}」的完整故事将在新版本中上线`, 'info');
            }
        });
    });
}

// ====== 会员详情弹窗 ======
function initProfileDetailModal() {
    const modal = document.getElementById('profileDetailModal');
    const closeBtn = document.getElementById('closeDetail');
    if (!modal) return;

    closeBtn.addEventListener('click', () => modal.classList.remove('active'));
    modal.addEventListener('click', (e) => {
        if (e.target === modal) modal.classList.remove('active');
    });
}

async function openProfileDetail(memberId) {
    const member = membersData.find(m => m.id === memberId);
    const modal = document.getElementById('profileDetailModal');
    const content = document.getElementById('profileDetailContent');
    if (!modal || !content) return;

    content.innerHTML = '<div style="padding:24px;text-align:center;color:var(--text-light);">正在加载会员资料...</div>';
    modal.classList.add('active');

    try {
        const data = await apiRequest(`/${memberId}`);
        const detail = normalizeMember(data);
        content.innerHTML = `
            <div class="profile-detail">
                <div class="profile-detail-avatar">
                    <span>${detail.emoji}</span>
                </div>
                <div class="profile-detail-info">
                    <h2>${detail.name} ${detail.verified ? '✅' : ''}</h2>
                    <p class="meta">${detail.gender === 'male' ? '♂️' : '♀️'} ${detail.age}岁 · ${detail.cityLabel} · ${detail.height} · ${detail.education}</p>
                    <div class="profile-detail-tags">
                        ${detail.tags.map(t => `<span class="tag">${t}</span>`).join('')}
                    </div>
                    <div class="profile-detail-section">
                        <h4>📝 个人介绍</h4>
                        <p>${detail.intro}</p>
                    </div>
                    <div class="profile-detail-section">
                        <h4>💝 期望对象</h4>
                        <p>${detail.expect}</p>
                    </div>
                    <div class="profile-detail-section">
                        <h4>📋 基本信息</h4>
                        <p>身高：${detail.height} | 学历：${detail.education} | 收入：${detail.income} | 婚姻状况：${detail.marital}</p>
                    </div>
                    <div class="profile-detail-actions">
                        <button class="btn btn-primary" id="btnSayHello">💬 打个招呼</button>
                        <button class="btn btn-outline" id="btnFavorite">❤️ 关注TA</button>
                    </div>
                </div>
            </div>
        `;

        document.getElementById('btnSayHello').addEventListener('click', () => {
            showToast('请先登录后再发送消息', 'info');
        });

        document.getElementById('btnFavorite').addEventListener('click', function() {
            if (this.textContent.includes('已关注')) {
                this.textContent = '❤️ 关注TA';
                this.classList.remove('btn-primary');
                this.classList.add('btn-outline');
                showToast('已取消关注');
            } else {
                this.textContent = '❤️ 已关注';
                this.classList.add('btn-primary');
                this.classList.remove('btn-outline');
                showToast('关注成功！TA的资料已保存到您的关注列表', 'success');
            }
        });
    } catch (error) {
        content.innerHTML = `<div style="padding:24px;text-align:center;color:var(--danger);">${error.message}</div>`;
    }
}

// ====== 注册弹窗 ======
function initRegisterModal() {
    const modal = document.getElementById('registerModal');
    const openBtn = document.getElementById('btnRegister');
    const heroJoin = document.getElementById('heroJoin');
    const closeBtn = document.getElementById('closeRegister');
    const linkToRegister = document.getElementById('linkToRegister');

    if (!modal) return;

    const openModal = () => {
        modal.classList.add('active');
        resetRegisterForm();
    };

    openBtn?.addEventListener('click', openModal);
    heroJoin?.addEventListener('click', openModal);
    linkToRegister?.addEventListener('click', (e) => {
        e.preventDefault();
        document.getElementById('loginModal').classList.remove('active');
        openModal();
    });

    closeBtn?.addEventListener('click', () => modal.classList.remove('active'));
    modal.addEventListener('click', (e) => {
        if (e.target === modal) modal.classList.remove('active');
    });

    // 初始化出生年份选择器
    const yearSelect = document.getElementById('regBirthYear');
    if (yearSelect) {
        const currentYear = new Date().getFullYear();
        for (let y = currentYear - 75; y <= currentYear - 42; y++) {
            const option = document.createElement('option');
            option.value = y;
            option.textContent = y + '年 (' + (currentYear - y) + '岁)';
            yearSelect.appendChild(option);
        }
    }

    // 步骤导航
    initRegisterSteps();
}

function resetRegisterForm() {
    const form = document.getElementById('registerForm');
    if (form) form.reset();
    goToStep(1);
}

function goToStep(step) {
    // 更新步骤指示器
    document.querySelectorAll('.step-indicator').forEach((ind, i) => {
        ind.classList.toggle('active', i + 1 === step);
    });
    // 更新表单步骤
    document.querySelectorAll('.form-step').forEach((fs, i) => {
        fs.classList.toggle('active', i + 1 === step);
    });
}

function initRegisterSteps() {
    const btnStep1Next = document.getElementById('btnStep1Next');
    const btnStep2Prev = document.getElementById('btnStep2Prev');
    const btnStep2Next = document.getElementById('btnStep2Next');
    const btnStep3Prev = document.getElementById('btnStep3Prev');
    const btnSubmit = document.getElementById('btnSubmit');

    btnStep1Next?.addEventListener('click', () => {
        // 验证步骤1
        const phone = document.getElementById('regPhone').value.trim();
        const password = document.getElementById('regPassword').value;
        const password2 = document.getElementById('regPassword2').value;
        const captcha = document.getElementById('regCaptcha').value.trim();

        if (!phone) { showToast('请输入手机号码', 'error'); return; }
        if (!/^1\d{10}$/.test(phone)) { showToast('请输入正确的手机号码', 'error'); return; }
        if (password.length < 6) { showToast('密码至少6位', 'error'); return; }
        if (password !== password2) { showToast('两次密码不一致', 'error'); return; }
        if (!captcha) { showToast('请输入验证码', 'error'); return; }

        goToStep(2);
    });

    btnStep2Prev?.addEventListener('click', () => goToStep(1));

    btnStep2Next?.addEventListener('click', () => {
        const name = document.getElementById('regName').value.trim();
        const gender = document.querySelector('input[name="regGender"]:checked');
        const birthYear = document.getElementById('regBirthYear').value;
        const city = document.getElementById('regCity').value;

        if (!name) { showToast('请输入真实姓名', 'error'); return; }
        if (!gender) { showToast('请选择性别', 'error'); return; }
        if (!birthYear) { showToast('请选择出生年份', 'error'); return; }
        if (!city) { showToast('请选择所在城市', 'error'); return; }

        goToStep(3);
    });

    btnStep3Prev?.addEventListener('click', () => goToStep(2));

    // 获取验证码按钮
    const btnSendCode = document.getElementById('btnSendCode');
    let codeCountdown = 0;
    btnSendCode?.addEventListener('click', function() {
        if (codeCountdown > 0) return;
        const phone = document.getElementById('regPhone').value.trim();
        if (!/^1\d{10}$/.test(phone)) {
            showToast('请先输入正确的手机号码', 'error');
            return;
        }
        codeCountdown = 60;
        this.textContent = `${codeCountdown}秒后重发`;
        this.disabled = true;
        showToast('验证码已发送（模拟：1234）', 'success');

        const timer = setInterval(() => {
            codeCountdown--;
            if (codeCountdown <= 0) {
                clearInterval(timer);
                this.textContent = '获取验证码';
                this.disabled = false;
            } else {
                this.textContent = `${codeCountdown}秒后重发`;
            }
        }, 1000);
    });

    // 提交表单
    const form = document.getElementById('registerForm');
    form?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const agreed = document.getElementById('regAgree').checked;
        if (!agreed) {
            showToast('请阅读并同意用户协议和隐私政策', 'error');
            return;
        }

        const payload = {
            phone: document.getElementById('regPhone').value.trim(),
            password: document.getElementById('regPassword').value,
            nickname: document.getElementById('regName').value.trim(),
            gender: document.querySelector('input[name="regGender"]:checked')?.value === 'male' ? 1 : 0,
            age: new Date().getFullYear() - parseInt(document.getElementById('regBirthYear').value, 10)
        };

        try {
            await apiRequest('/register', {
                method: 'POST',
                body: JSON.stringify(payload)
            });
            showToast('🎉 注册成功！欢迎加入夕阳美大家庭！', 'success');
            setTimeout(() => {
                document.getElementById('registerModal').classList.remove('active');
                resetRegisterForm();
            }, 1500);
        } catch (error) {
            showToast(error.message || '注册失败', 'error');
        }
    });
}

// ====== 登录弹窗 ======
function initLoginModal() {
    const modal = document.getElementById('loginModal');
    const openBtn = document.getElementById('btnLogin');
    const closeBtn = document.getElementById('closeLogin');

    if (!modal) return;

    openBtn?.addEventListener('click', () => modal.classList.add('active'));
    closeBtn?.addEventListener('click', () => modal.classList.remove('active'));
    modal.addEventListener('click', (e) => {
        if (e.target === modal) modal.classList.remove('active');
    });

    const form = document.getElementById('loginForm');
    form?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const phone = document.getElementById('loginPhone').value.trim();
        const password = document.getElementById('loginPassword').value;

        if (!phone) { showToast('请输入手机号码', 'error'); return; }
        if (!password) { showToast('请输入密码', 'error'); return; }

        try {
            const user = await apiRequest('/login', {
                method: 'POST',
                body: JSON.stringify({ phone, password })
            });
            currentUser = user;
            saveStoredUser(user);
            showToast('🔑 登录成功！欢迎回来！', 'success');
            setTimeout(() => {
                modal.classList.remove('active');
                form.reset();
                updateUIForLoggedIn(user);
            }, 1000);
        } catch (error) {
            showToast(error.message || '登录失败', 'error');
        }
    });
}

function updateUIForLoggedIn(user) {
    const headerActions = document.querySelector('.header-actions');
    if (headerActions) {
        const displayName = user?.nickname || user?.realName || user?.phone || '会员';
        headerActions.innerHTML = `
            <span style="display:flex;align-items:center;gap:8px;font-size:var(--font-sm);color:var(--text-light);">
                👤 ${displayName} 已登录
            </span>
            <button class="btn btn-outline" id="btnLogout">退出</button>
        `;
        document.getElementById('btnLogout').addEventListener('click', () => {
            currentUser = null;
            clearStoredUser();
            headerActions.innerHTML = `
                <button class="btn btn-outline" id="btnRegister">免费注册</button>
                <button class="btn btn-primary" id="btnLogin">登录</button>
            `;
            document.getElementById('btnRegister').addEventListener('click', () => {
                document.getElementById('registerModal').classList.add('active');
            });
            document.getElementById('btnLogin').addEventListener('click', () => {
                document.getElementById('loginModal').classList.add('active');
            });
            showToast('已安全退出', 'info');
        });
    }
}
