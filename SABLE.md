# Sable = 落地页 + DeepSeek chat-demo

- 上游：https://github.com/deepseek-ai/chat-demo （MIT，基于提交 cdf9617）。LICENSE 随构建产物一起分发，请保留。
- `dist/index.html`：Sable 落地页（源文件 `src/landing/index.html`，单文件，构建时原样复制）。
- `dist/sable.html`：真正能聊天的界面（DeepSeek chat-demo，已换成 Sable 外观）。落地页里所有「打开 Sable」「开始对话」都指向它。
- 直接解压后双击 `index.html` 即可；首次进入聊天页，在设置里填你自己的 DeepSeek API Key。

## 构建

需要 Node.js 22.12+ 和 pnpm：

    pnpm install
    pnpm build     # 输出到 dist/
    pnpm dev       # http://localhost:8090/sable.html

## 相对上游改了什么

| 位置 | 改动 |
| --- | --- |
| `src/app/sable.css`（新） | 用落地页的配色和字体覆盖上游的颜色/字体令牌，深浅两套 |
| `src/components/markdown/highlight.css` | 代码高亮色板换成落地页同一套 |
| `src/i18n/zh.ts`、`en.ts` | 应用名、欢迎语、输入框占位文字 |
| `src/components/sider/Sider.tsx` | 侧边栏顶部换成星标 + Sable 字标 |
| `src/services/chat/store.ts` | 系统提示词换成 Sable 的回答方式；底层模型如实说明是 DeepSeek |
| `src/services/settings.ts` | 深浅色偏好改用与落地页共用的 `sable.theme` |
| `src/app/App.tsx` | 支持 `?q=` 预填输入框（不自动发送）；快捷键 Ctrl/⌘ + ⇧O、B、⇧L |
| `src/components/base/CommandPalette.tsx`、`src/app/App.tsx` | Ctrl/⌘ + K 命令面板：模糊搜索会话、创建会话、设置、主题与语言切换 |
| `src/components/sider/SessionItem.tsx` | 聚焦会话项按 F2 进入重命名；菜单可导出该会话全部消息为 Markdown |
| `src/app/App.tsx`、`src/services/chat/store.ts` | 流式回复期间按 Esc 停止生成；对话删除提供 5 秒撤销，并在超时后清理 IndexedDB 附件 |
| `src/components/base/Toast.tsx`、`src/components/base/toastState.ts` | 支持带操作按钮和自定义时长的提示，用于删除撤销 |
| `src/index.html`、`rspack.config.ts` | 页面标题与首屏底色；聊天页输出为 `sable.html`，并把落地页复制成 `index.html` |
| `src/i18n/zh.ts`、`src/i18n/en.ts` | 为命令面板、Markdown 导出和删除撤销补充中英文文案 |
| `src/services/settings.ts`、`src/components/settings/SettingsDialog.tsx` | 新增服务类型、OpenAI 兼容接口地址/API Key/模型设置并持久化；提供 `/models` 测试连接 |
| `src/services/api/client.ts`、`src/services/chat/reply.ts`、`src/services/chat/store.ts` | 新增 OpenAI 兼容 `/chat/completions` 流式接入；将正文与 reasoning_content 适配到既有回复管线，历史上下文按纯文本消息发送 |
| `src/components/chatInput/ChatInput.tsx`、`src/components/messages/ReadAloudButton.tsx` | 自定义服务下停用智能搜索、附件上传、语音输入和朗读；保留既有历史附件与搜索引用显示 |
| `src/i18n/zh.ts`、`src/i18n/en.ts` | 补充自定义服务设置、连接测试及专有功能停用提示 |
| `src/components/settings/settingsDialogState.ts` | `ensureApiKey` 改为按当前服务类型判断是否已配置（自定义模式查地址/Key/模型三项），避免自定义模式下误弹 DeepSeek Key 提示 |
| `src/assets/sable-icon.png`、`src/components/sider/Sider.tsx`、`src/index.html`、`rspack.config.ts` | 品牌图标换成用户提供的蓝龙图：侧边栏字标旁、两页 favicon；构建新增图片资源规则 |
| `src/landing/index.html` | 落地页。最早一版改了隐私、数字、模型名和快捷键等不再属实的说法；现行版为用户提供的蓝雾设计稿（浅色单主题，强调色 `#2F61CB`，居中标题 + 毛玻璃提问卡），整文件替换 |
| `src/app/sable.css` | 聊天页改为 DeepSeek 中性色，品牌强调使用群青（浅色 `#26428B`、深色 `#7C93E8`），交互蓝 `#4D6BFE` |

## 已知差异

- 与上游不同，Sable 提供命令面板、F2 重命名、Esc 停止生成、单个对话 Markdown 导出和删除后 5 秒撤销。
- 历史记录导出仍是整份 ZIP（含导入）；单个会话 Markdown 是独立的菜单操作。
| `src/app/hyalite.js`、`src/app/glass.ts`、`src/app/sable.css`、ChatInput/Sider/Modal/Toast、`src/landing/index.html` | Liquid Glass 材质层（v6）：hyalite 真折射引擎（MIT © VII-Cae）接入输入框、侧边栏、弹窗、命令面板、Toast 与落地页提问卡/顶栏/药丸链接；环境光晕背景（群青雾）+ 表面半透明令牌；不支持 SVG backdrop-filter 的浏览器自动回退毛玻璃。落地页版式与配色未动，只换材质 |
