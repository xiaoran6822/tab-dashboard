// ======================== 彩带动效 ========================
function triggerClosingConfetti() {
    const canvas = document.createElement('canvas');
    canvas.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:9999';
    document.body.appendChild(canvas);
    const ctx = canvas.getContext('2d');
    let width = window.innerWidth, height = window.innerHeight;
    canvas.width = width; canvas.height = height;
    let particles = [];
    const COLORS = ['#ff6b6b','#feca57','#48dbfb','#ff9ff3','#1dd1a1','#f368e0','#ff9f43','#0abde3','#5f27cd','#00d2d3'];
    for (let i = 0; i < 120; i++) {
        const side = Math.random() < 0.5 ? 'left' : 'right';
        let vx, vy;
        if (side === 'left') {
            const rad = (40 + Math.random() * 50) * Math.PI / 180;
            const speed = 6 + Math.random() * 10;
            vx = Math.cos(rad) * speed;
            vy = -Math.sin(rad) * speed;
        } else {
            const rad = (90 + Math.random() * 50) * Math.PI / 180;
            const speed = 6 + Math.random() * 10;
            vx = Math.cos(rad) * speed;
            vy = -Math.sin(rad) * speed;
        }
        particles.push({
            x: side === 'left' ? width*0.2 : width*0.8,
            y: height*0.7,
            vx, vy, size: 4+Math.random()*8,
            color: COLORS[Math.floor(Math.random()*COLORS.length)],
            alpha:1, gravity:0.2, friction:0.98
        });
    }
    for (let i=0;i<60;i++) {
        const angle = Math.random()*Math.PI*2;
        const speed = 3+Math.random()*12;
        particles.push({
            x: width/2, y: height*0.7,
            vx: Math.cos(angle)*speed, vy: Math.sin(angle)*speed-3,
            size: 3+Math.random()*7,
            color: COLORS[Math.floor(Math.random()*COLORS.length)],
            alpha:1, gravity:0.25, friction:0.98
        });
    }
    let animId, start = performance.now();
    function draw() {
        const elapsed = performance.now() - start;
        if (elapsed >= 1500) {
            cancelAnimationFrame(animId);
            if (canvas.parentNode) canvas.remove();
            return;
        }
        ctx.clearRect(0,0,width,height);
        for (let i=particles.length-1; i>=0; i--) {
            const p = particles[i];
            p.vx *= p.friction;
            p.vy *= p.friction;
            p.vy += p.gravity;
            p.x += p.vx; p.y += p.vy;
            p.alpha = 1 - elapsed/1500;
            if (p.y > height+100 || p.x < -100 || p.x > width+100 || p.alpha <= 0.02) {
                particles.splice(i,1);
                continue;
            }
            ctx.save();
            ctx.globalAlpha = p.alpha * 0.8;
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size * (0.6 + Math.sin(elapsed*0.01 + p.x)*0.4), 0, Math.PI*2);
            ctx.fill();
            ctx.restore();
        }
        animId = requestAnimationFrame(draw);
    }
    draw();
    setTimeout(() => { if(canvas.parentNode) canvas.remove(); cancelAnimationFrame(animId); }, 2000);
}

// 显示短暂提示
function showToast(message, isError = false) {
    const existing = document.querySelector('.toast-message');
    if (existing) existing.remove();
    const toast = document.createElement('div');
    toast.className = 'toast-message';
    toast.textContent = message;
    if (isError) toast.style.background = 'rgba(220, 38, 38, 0.9)';
    else toast.style.background = 'rgba(34, 197, 94, 0.9)';
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 2000);
}

// ======================== 日期时间更新 ========================
function updateDateTime() {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth() + 1;
    const day = now.getDate();
    const weekdays = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];
    const weekday = weekdays[now.getDay()];
    const hours = now.getHours().toString().padStart(2, '0');
    const minutes = now.getMinutes().toString().padStart(2, '0');
    const seconds = now.getSeconds().toString().padStart(2, '0');
    const dateTimeStr = `${year}年${month}月${day}日 ${weekday} ${hours}:${minutes}:${seconds}`;
    const elem = document.getElementById('currentDateTime');
    if (elem) elem.textContent = dateTimeStr;
}
setInterval(updateDateTime, 1000);
updateDateTime();

// ======================== 主题管理 ========================
const THEME_KEY = 'dashboard_theme';

async function loadTheme() {
    const result = await chrome.storage.local.get([THEME_KEY]);
    let theme = result[THEME_KEY] || 'dark';
    applyTheme(theme);
    const select = document.getElementById('themeSelect');
    if (select) select.value = theme;
}

function applyTheme(theme) {
    const root = document.documentElement;
    if (theme === 'system') {
        root.removeAttribute('data-theme');
        const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        root.setAttribute('data-theme', isDark ? 'dark' : 'light');
        window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
            const current = document.getElementById('themeSelect')?.value;
            if (current === 'system') {
                root.setAttribute('data-theme', e.matches ? 'dark' : 'light');
            }
        });
    } else {
        root.setAttribute('data-theme', theme);
    }
    chrome.storage.local.set({ [THEME_KEY]: theme });
}

// ======================== 添加书签功能 ========================
async function bookmarkTab(tabId, event) {
    event.stopPropagation();
    try {
        const tab = await chrome.tabs.get(tabId);
        if (!tab.url || tab.url.startsWith('chrome://') || tab.url.startsWith('chrome-extension://')) {
            showToast('无法为系统页面添加书签', true);
            return;
        }
        // 检查是否已存在相同 URL 的书签（可选，但不强制阻止）
        const existing = await chrome.bookmarks.search({ url: tab.url });
        if (existing && existing.length > 0) {
            showToast('此书签已存在', true);
            return;
        }
        await chrome.bookmarks.create({
            title: tab.title || '无标题',
            url: tab.url
        });
        showToast('✅ 已添加书签');
        // 微效彩蛋：添加成功也来一点小粒子（可选）
        triggerClosingConfetti(); // 轻量庆祝
    } catch (err) {
        console.error(err);
        showToast('添加书签失败', true);
    }
}

// ======================== 域名处理与中文映射 ========================
const DOMAIN_DISPLAY_NAMES = {
    'mail.google.com': 'Google 邮箱', 'gmail.com': 'Gmail','youtube.com': 'YouTube','notebooklm.google.com':'NotebookLM',
    'chromewebstore.google.com': 'chromewebstore', 
    'outlook.live.com': 'Outlook', 'outlook.com': 'Outlook', 'office.com': 'Microsoft 365',
    'feishu.cn': '飞书', 'dingtalk.com': '钉钉', 'work.weixin.qq.com': '企业微信', 'weixin.qq.com': '微信网页版',
    'twitter.com': 'Twitter', 'x.com': 'X', 'linkedin.com': '领英', 'facebook.com': 'Facebook',
    'instagram.com': 'Instagram', 'reddit.com': 'Reddit', 'whatsapp.com': 'WhatsApp', 'twitch.tv': 'Twitch',
    'weibo.com': '微博', 'douyin.com': '抖音', 'tiktok.com': 'TikTok', 'zhihu.com': '知乎', 'bilibili.com': '哔哩哔哩',
    'qq.com': 'QQ', '163.com': '网易',
    'github.com': 'GitHub', 'gitlab.com': 'GitLab', 'gitee.com': '码云 Gitee',
    'stackoverflow.com': 'Stack Overflow', 'stackexchange.com': 'Stack Exchange', 'medium.com': 'Medium', 'dev.to': 'DEV Community',
    'csdn.net': 'CSDN', 'juejin.cn': '稀土掘金', 'cnblogs.com': '博客园', 'oschina.net': '开源中国', 'segmentfault.com': 'SegmentFault',
    'nowcoder.com': '牛客网', 'leetcode.com': 'LeetCode', 'hackerrank.com': 'HackerRank', 'codecademy.com': 'Codecademy',
    'freecodecamp.org': 'freeCodeCamp', 'w3schools.com': 'W3Schools', 'developer.mozilla.org': 'MDN Web Docs', 'mdn.io': 'MDN',
    'openai.com': 'OpenAI', 'chat.openai.com': 'ChatGPT', 'deepseek.com': 'DeepSeek', 'huggingface.co': 'Hugging Face',
    'kaggle.com': 'Kaggle', 'coursera.org': 'Coursera', 'edx.org': 'edX', 'udemy.com': 'Udemy', 'fast.ai': 'fast.ai',
    'pytorch.org': 'PyTorch', 'tensorflow.org': 'TensorFlow', 'towardsdatascience.com': 'Towards Data Science',
    'notion.so': 'Notion', 'figma.com': 'Figma', 'spotify.com': 'Spotify',
    'baidu.com': '百度', 'taobao.com': '淘宝', 'jd.com': '京东', 'alipay.com': '支付宝', 'toutiao.com': '今日头条', 'codepen.io': 'CodePen'
};

function getHostname(url) {
    try { return new URL(url).hostname.toLowerCase(); } catch(e) { return null; }
}

function getDisplayNameForHostname(hostname) {
    if (!hostname) return hostname;
    if (DOMAIN_DISPLAY_NAMES[hostname]) return DOMAIN_DISPLAY_NAMES[hostname];
    const parts = hostname.split('.');
    for (let i = 1; i < parts.length; i++) {
        const parent = parts.slice(i).join('.');
        if (DOMAIN_DISPLAY_NAMES[parent]) return DOMAIN_DISPLAY_NAMES[parent];
    }
    return hostname;
}

// 分组逻辑
function groupTabsByDomain(tabs) {
    const groups = new Map();
    for (const tab of tabs) {
        if (!tab.url || tab.url.startsWith('chrome://') || tab.url.startsWith('chrome-extension://')) {
            const key = '__internal__';
            if (!groups.has(key)) groups.set(key, { name: '系统页面', tabs: [] });
            groups.get(key).tabs.push(tab);
            continue;
        }
        if (tab.url.startsWith('file://')) {
            const key = '__file__';
            if (!groups.has(key)) groups.set(key, { name: '本地文件', tabs: [] });
            groups.get(key).tabs.push(tab);
            continue;
        }
        const hostname = getHostname(tab.url);
        if (!hostname) {
            const key = '__unknown__';
            if (!groups.has(key)) groups.set(key, { name: '其他标签页', tabs: [] });
            groups.get(key).tabs.push(tab);
            continue;
        }
        const groupKey = hostname;
        const groupName = getDisplayNameForHostname(hostname);
        if (!groups.has(groupKey)) groups.set(groupKey, { name: groupName, tabs: [] });
        groups.get(groupKey).tabs.push(tab);
    }
    const sorted = Array.from(groups.entries());
    sorted.sort((a, b) => {
        if (a[0] === '__file__') return -1;
        if (b[0] === '__file__') return 1;
        if (a[0] === '__internal__') return 1;
        if (b[0] === '__internal__') return -1;
        if (a[0] === '__unknown__') return 1;
        if (b[0] === '__unknown__') return -1;
        return a[1].name.localeCompare(b[1].name, 'zh');
    });
    return new Map(sorted);
}

async function closeTabWithEffect(tabId, event) {
    event.stopPropagation();
    triggerClosingConfetti();
    try {
        await chrome.tabs.remove(tabId);
        await refreshAllTabs();
    } catch(e) { console.warn(e); }
}

function handleFaviconError(imgElement) {
    imgElement.src = 'https://www.google.com/s2/favicons?domain=default&sz=32';
    imgElement.onerror = null;
}

async function refreshAllTabs() {
    const container = document.getElementById('groupsContainer');
    if (!container) return;
    try {
        const allTabs = await chrome.tabs.query({});
        const grouped = groupTabsByDomain(allTabs);
        document.getElementById('totalTabsCount').innerText = `${allTabs.length} 个标签页`;
        if (allTabs.length === 0) {
            container.innerHTML = '<div class="empty-message">✨ 没有打开的标签页 ✨</div>';
            return;
        }
        let html = '<div class="groups-grid">';
        for (const [key, group] of grouped.entries()) {
            html += `<div class="group-card">
                        <div class="group-title">
                            <span class="group-name" title="${escapeHtml(group.name)}">${escapeHtml(group.name)}</span>
                            <span class="group-tab-count">${group.tabs.length}</span>
                        </div>
                        <div class="tab-list-vertical">`;
            for (const tab of group.tabs) {
                const title = tab.title || '无标题';
                const url = tab.url || '';
                const favicon = tab.favIconUrl || `https://www.google.com/s2/favicons?domain=${encodeURIComponent(url)}&sz=32`;
                html += `<div class="tab-item" data-tab-id="${tab.id}">
                            <img class="tab-favicon" src="${escapeAttr(favicon)}" onerror="this.onerror=null;this.src='https://www.google.com/s2/favicons?domain=default&sz=32';">
                            <div class="tab-info">
                                <div class="tab-title" title="${escapeHtml(title)}">${escapeHtml(title)}</div>
                            </div>
                            <div class="action-buttons">
                                <button class="bookmark-tab-btn" data-tab-id="${tab.id}" title="添加到书签">★</button>
                                <button class="close-tab-btn" data-tab-id="${tab.id}" title="关闭标签页">✕</button>
                            </div>
                        </div>`;
            }
            html += `</div></div>`;
        }
        html += '</div>';
        container.innerHTML = html;
        
        // 绑定书签按钮事件
        document.querySelectorAll('.bookmark-tab-btn').forEach(btn => {
            const tabId = parseInt(btn.dataset.tabId);
            btn.addEventListener('click', (e) => bookmarkTab(tabId, e));
        });
        // 关闭按钮事件
        document.querySelectorAll('.close-tab-btn').forEach(btn => {
            const tabId = parseInt(btn.dataset.tabId);
            btn.addEventListener('click', (e) => closeTabWithEffect(tabId, e));
        });
        // 点击标签项切换到该标签页
        document.querySelectorAll('.tab-item').forEach(item => {
            const tabId = parseInt(item.dataset.tabId);
            item.addEventListener('click', async (e) => {
                if (e.target.classList.contains('bookmark-tab-btn') || e.target.classList.contains('close-tab-btn')) return;
                try {
                    await chrome.tabs.update(tabId, { active: true });
                    const tab = await chrome.tabs.get(tabId);
                    if (tab.windowId) await chrome.windows.update(tab.windowId, { focused: true });
                } catch(err) {}
            });
        });
    } catch(err) {
        console.error(err);
        container.innerHTML = '<div class="empty-message">⚠️ 无法获取标签页</div>';
    }
}

function escapeHtml(str) { if(!str) return ''; return str.replace(/[&<>]/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;'}[m])); }
function escapeAttr(str) { if(!str) return ''; return str.replace(/[&<>"]/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m])); }

// ======================== 自定义常用网址 ========================
const STORAGE_KEY = 'custom_links';
let currentLinks = [];

async function loadCustomLinks() {
    const res = await chrome.storage.local.get([STORAGE_KEY]);
    let stored = res[STORAGE_KEY] || [];
    if (stored.length === 0) {
        currentLinks = [
            { name: 'GitHub', url: 'https://github.com' },
            { name: 'Gmail', url: 'https://mail.google.com' },
            { name: 'X', url: 'https://x.com' },
            { name: 'LinkedIn', url: 'https://linkedin.com' },
            { name: 'YouTube', url: 'https://youtube.com' }
        ];
        await saveCustomLinks();
    } else { currentLinks = stored; }
    renderCustomLinks();
}

async function saveCustomLinks() {
    await chrome.storage.local.set({ [STORAGE_KEY]: currentLinks });
    renderCustomLinks();
}

function renderCustomLinks() {
    const container = document.getElementById('customLinksList');
    if (!container) return;
    if (currentLinks.length === 0) {
        container.innerHTML = '<div class="empty-message">✨ 暂无常用链接 ✨</div>';
        return;
    }
    let html = '';
    currentLinks.forEach((link, idx) => {
        html += `<div class="link-card" data-index="${idx}">
                    <div class="link-info">
                        <div class="link-name">${escapeHtml(link.name)}</div>
                        <div class="link-url">${escapeHtml(link.url.length>50 ? link.url.substring(0,50)+'...' : link.url)}</div>
                    </div>
                    <button class="delete-link" data-index="${idx}" title="删除">✕</button>
                </div>`;
    });
    container.innerHTML = html;
    document.querySelectorAll('.delete-link').forEach(btn => {
        btn.addEventListener('click', async (e) => {
            e.stopPropagation();
            const idx = parseInt(btn.dataset.index);
            if (!isNaN(idx)) { currentLinks.splice(idx,1); await saveCustomLinks(); }
        });
    });
    document.querySelectorAll('.link-card').forEach(card => {
        card.addEventListener('click', (e) => {
            if (e.target.classList.contains('delete-link')) return;
            const idx = parseInt(card.dataset.index);
            if (!isNaN(idx) && currentLinks[idx]) chrome.tabs.create({ url: currentLinks[idx].url });
        });
    });
}

async function addCustomLink(name, url) {
    if (!name.trim() || !url.trim()) return false;
    try { new URL(url); } catch(e) { return false; }
    currentLinks.push({ name: name.trim(), url: url });
    await saveCustomLinks();
    return true;
}

function setupTabListeners() {
    chrome.tabs.onCreated.addListener(() => refreshAllTabs());
    chrome.tabs.onRemoved.addListener(() => refreshAllTabs());
    chrome.tabs.onUpdated.addListener((id, info) => { if (info.url || info.title) refreshAllTabs(); });
}

// ======================== 初始化 ========================
document.addEventListener('DOMContentLoaded', async () => {
    await loadTheme();
    await loadCustomLinks();
    await refreshAllTabs();
    setupTabListeners();
    const addBtn = document.getElementById('addLinkBtn');
    const nameInp = document.getElementById('linkName');
    const urlInp = document.getElementById('linkUrl');
    if (addBtn) {
        addBtn.addEventListener('click', async () => {
            let name = nameInp.value.trim();
            let url = urlInp.value.trim();
            if (!name || !url) return alert('请填写完整');
            if (!url.startsWith('http://') && !url.startsWith('https://')) url = 'https://' + url;
            if (await addCustomLink(name, url)) { nameInp.value = ''; urlInp.value = ''; }
            else alert('无效网址');
        });
    }
});