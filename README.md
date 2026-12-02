# ARM嵌入式实验室 · 官方网站

曲阜师范大学网络空间安全学院 · ARM嵌入式实验室（实验中心 C510）的静态官网。

纯 HTML / CSS / JavaScript，无构建步骤、无外部依赖，可直接部署到 GitHub Pages。

## 页面

| 文件 | 内容 |
| --- | --- |
| `index.html` | 首页：实验室概览、核心能力、六大入口 |
| `about.html` | 实验室介绍、指导教师、培养方式 |
| `research.html` | 三大研究方向与延伸主题 |
| `learning.html` | **学习路线**：C 语言（数组 / 指针 / 结构体 / 位运算）、单片机外设、RTOS、硬件工具、阶段路线、自测清单 |
| `team.html` | 团队成员（2021—2025 级） |
| `destinations.html` | 成员去向 |
| `outputs.html` | 竞赛与成果（支持分类筛选） |
| `equipment.html` | 实验设备与工具指南 |

## 本地预览

直接双击 `index.html` 即可查看；更推荐启动一个本地服务器（避免个别浏览器对本地文件的限制）：

```bash
# 任选一种
python -m http.server 8000
npx serve .
```

然后打开 `http://localhost:8000`。

## 部署到 GitHub Pages

1. 在 GitHub 新建一个仓库，例如 `arm-lab`。
2. 把本目录下的所有文件上传到仓库根目录（注意包含 `.nojekyll`；它是隐藏文件，需要开启“显示隐藏文件”或在命令行添加）。
3. 打开仓库的 **Settings → Pages**。
4. 在 **Build and deployment** 中把 **Source** 设为 `Deploy from a branch`。
5. 分支选择 `main`，目录选择 `/ (root)`，点击 **Save**。
6. 等待 1—2 分钟，访问 `https://<你的用户名>.github.io/arm-lab/`。

### 用命令行上传

```bash
git init
git add .
git commit -m "ARM嵌入式实验室官网"
git branch -M main
git remote add origin https://github.com/<你的用户名>/arm-lab.git
git push -u origin main
```

### 关于 `.nojekyll`

GitHub Pages 默认会运行 Jekyll 处理静态文件。本项目不需要 Jekyll，根目录的 `.nojekyll` 空文件可以关闭该处理，避免带下划线的文件或目录被忽略。

### 自定义域名 / 备案

- 绑定自定义域名：在仓库 **Settings → Pages → Custom domain** 中填写域名，并按 GitHub 提示配置 DNS。
- 国内服务器或需要备案时，请在 `index.html` 等页面页脚中补充真实备案号，并链接到 `https://beian.miit.gov.cn/`。页脚中已预留注释位置。

## 修改指南

- **成员名单**：编辑 `team.html` 中的 `.member-cohort` 区块，每个年级一个 `<article>`，成员放在 `<li>` 中。
- **成员去向**：编辑 `destinations.html` 中的 `.cohort` 区块。
- **竞赛成果**：编辑 `outputs.html` 中的 `.work-list`。每条 `<article data-type="...">` 的 `data-type` 决定筛选分类：`competition` / `project` / `patent` / `culture` / `scholarship`。
- **设备与工具**：编辑 `equipment.html`，卡片在 `.equipment-grid`，详细条目在 `.detail-grid` 的 `<details>` 中。
- **学习路线内容**：编辑 `learning.html` 的对应表格或 `.learn-card`。
- **联系邮箱**：搜索 `data-copy`，同时修改按钮文本和 `data-copy` 属性。
- **Logo**：替换 `lab-mark.svg`（芯片 + 核心节点图形，不含字母 A）。修改后建议同时更新各页 `<link rel="icon">` 与 CSS/JS 的版本参数。

## 交互与特效

- 背景粒子星图（Canvas，移动端自动降低密度）
- 滚动进度条、吸顶导航、滚动入场动画
- 数字递增、卡片指针高光、芯片插画视差
- 学习清单进度自动保存在浏览器 `localStorage`
- 点击邮箱一键复制

所有动效均遵循 `prefers-reduced-motion`；关闭 JavaScript 后，页面内容仍然完整可读。

## 说明

- 页面中“12 类外设”“14 项自测能力”等数字与对应内容一致，修改内容时请同步更新首页和 `learning.html` 中的统计数字。
- 竞赛统计数字（13 项国家级奖项、3 项全国一等奖等）依据 `outputs.html` 现有条目计算，新增奖项后请同步更新。
- 设备型号与可用情况以实验室实际配置为准。
