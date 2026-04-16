# Tab Dashboard · 标签页仪表盘

[English](#english) | [中文](#中文)

---

## English

### Overview

**Tab Dashboard** is a Chrome extension that replaces the default new tab page with a powerful, elegant dashboard. It displays all your open tabs grouped by domain, supports custom quick links, and brings a delightful confetti animation when closing tabs.

### Features

- **Tab Dashboard** – View all open tabs from all windows, grouped by domain (each domain is an independent card).
- **Waterfall Layout** – Domain cards are arranged in a responsive multi‑column masonry style, saving vertical space.
- **Vertical Tab List** – Inside each domain card, tabs are displayed as a clean vertical list with favicon, title, and URL.
- **Custom Quick Links** – Add, edit, and delete your favorite websites. Links are shown as a 2‑column grid with a close button in the top‑right corner.
- **Closing Confetti** – When you close a tab, a beautiful arc confetti animation plays.
- **Three Color Themes** – Dark (default), Light, and System (follows OS preference). Theme is saved locally.
- **Real‑time Clock** – Shows current date and time in the top‑left corner, updated every second.
- **Local File Support** – `file://` tabs are grouped under “本地文件” (Local Files).
- **Chinese Domain Mapping** – Popular international and Chinese websites display friendly Chinese names (e.g., GitHub, 知乎, Bilibili).
- **No External Dependencies** – Pure HTML/CSS/JS, fully compliant with Chrome Manifest V3 CSP.

### Installation

1. Download or clone this repository to a folder on your computer.
2. Open Chrome and navigate to `chrome://extensions/`.
3. Enable **Developer mode** (toggle in the top‑right corner).
4. Click **Load unpacked** and select the folder containing the extension files.
5. The extension is now installed. Open a new tab to see the dashboard.

> **Note:** The extension does not require any special permissions beyond `tabs` and `storage`.

### Usage

- **Switch to a tab** – Click on any tab item in the dashboard.
- **Close a tab** – Click the `✕` button on the right side of a tab item. A confetti animation will appear.
- **Add a custom link** – Enter a name and URL in the right panel, then click “➕ 添加快捷链接”.
- **Remove a custom link** – Hover over a link card and click the `✕` in the top‑right corner.
- **Change theme** – Use the dropdown in the top‑right corner to switch between Dark, Light, or System theme.

### File Structure

```
tab-dashboard-extension/
├── manifest.json        # Extension manifest (Manifest V3)
├── newtab.html          # Main HTML structure and styles
└── newtab.js            # All logic: grouping, confetti, themes, storage
```

### Customization

#### Modify the Home Sites Mapping

Edit the `DOMAIN_DISPLAY_NAMES` object inside `newtab.js` to add or change domain display names.

#### Adjust Column Width in Waterfall Layout

In `newtab.html`, change the `column-width` value of `.groups-grid`:

```css
.groups-grid {
  column-width: 340px;   /* adjust as needed */
}
```

#### Change Confetti Colors

Modify the `COLORS` array inside `triggerClosingConfetti()` function in `newtab.js`.

### License

MIT

---

## 中文

### 概述

**Tab Dashboard** 是一款 Chrome 扩展程序，它将新标签页替换为一个功能强大、界面优雅的仪表盘。您可以查看所有已打开的标签页（按域名分组），添加常用网址链接，关闭标签页时还会绽放绚丽的彩带弧线特效。

### 功能特性

- **标签页仪表盘** – 展示所有窗口中打开的标签页，按域名独立分组（每个域名一个卡片）。
- **瀑布式布局** – 域名卡片采用响应式多列瀑布流排列，节省垂直空间。
- **纵向标签页列表** – 每个分组内部以清爽的纵向列表显示标签页（含图标、标题、网址）。
- **自定义常用网址** – 支持增删常用链接，采用两列网格布局，删除按钮位于卡片右上角。
- **关闭彩带特效** – 关闭标签页时触发绚丽的弧线彩带动画。
- **三种配色主题** – 深色（默认炫酷黑）、浅色、跟随系统，主题偏好自动保存。
- **实时日期时间** – 左上角显示当前日期、星期、时间，每秒自动更新。
- **本地文件支持** – 通过 `file://` 打开的标签页会归类到“本地文件”分组。
- **中文域名映射** – 众多国际及国内主流网站会显示友好中文名称（如 GitHub、知乎、哔哩哔哩）。
- **零外部依赖** – 纯 HTML/CSS/JS，完全符合 Chrome Manifest V3 的 CSP 安全策略。

### 安装方法

1. 下载本仓库代码，解压到本地文件夹。
2. 打开 Chrome 浏览器，进入 `chrome://extensions/`。
3. 开启右上角的 **开发者模式**。
4. 点击 **加载已解压的扩展程序**，选择包含扩展文件的文件夹。
5. 安装完成，打开新标签页即可体验。

> **注意：** 本扩展仅需 `tabs` 和 `storage` 权限，无任何额外请求。

### 使用方法

- **切换到该标签页** – 点击仪表盘中的任意标签项。
- **关闭标签页** – 点击标签项右侧的 `✕` 按钮，会播放彩带特效。
- **添加常用链接** – 在右侧面板输入名称和网址，点击“➕ 添加快捷链接”。
- **删除常用链接** – 鼠标悬停在链接卡片上，点击右上角的 `✕`。
- **切换主题** – 使用右上角的下拉菜单选择深色、浅色或跟随系统。

### 文件结构

```
tab-dashboard-extension/
├── manifest.json        # 扩展清单文件（Manifest V3）
├── newtab.html          # 主界面 HTML 与样式
└── newtab.js            # 全部逻辑：分组、彩带、主题、存储等
```

### 自定义修改

#### 修改域名显示名称

编辑 `newtab.js` 中的 `DOMAIN_DISPLAY_NAMES` 对象，可增删或修改域名的中文显示名。

#### 调整瀑布流列宽

在 `newtab.html` 中修改 `.groups-grid` 的 `column-width` 值：

```css
.groups-grid {
  column-width: 340px;   /* 按需调整 */
}
```

#### 修改彩带颜色

在 `newtab.js` 中找到 `triggerClosingConfetti` 函数内的 `COLORS` 数组，替换颜色值即可。

### 开源许可

MIT