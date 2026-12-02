# NF02B · 四位已确认角色正式对话立绘
2026-12-02，用户授权现有素材直接接入，先跑通生产闭环。基线 main 16ec03837763a1f4b0c0060b8b26d0be36c027ca，美术分支 nf02b-portrait-assets，SOP PR #221。正式候选 v0.16-CB3-NF02B。
- Kett、伯罗、啵啵复用既有 blob，不重绘；阿米用已批准新版 PNG。Pillow 实测原图 1312×1199 RGBA，原始与 Drive 回读 SHA-256 一致，裁透明边、等比缩放至 736×754、置于 768×1024 透明画布底部居中，WebP quality 92，110132 bytes，透明像素 53.93%，bbox [16,254,752,1008]。原始与运行版哈希在 manifest。真实深色背景预览通过目视；没有新表情或全身图。
- 解决本地转换结果跨工具传输：文件库上传到项目目录，再用 Files 的 Google Drive 路径上传独立 WebP，Drive raw base64 回读后 GitHub create_blob。直接 upload_file 接受 Library ID 的尝试失败，不再使用；原 PNG 不覆盖。
- 正式对话按 sprite+已知 speaker 配对，四位用真实 WebP，其他和未知同物种用原 SVG；图片加载失败回退 SVG。保持现有位置与原剧情、经济、存档；CSS contain 底对齐。Vite 静态 URL；离线构建从 WebP 文件嵌入数据 URL，更新缓存及版本。保留旧 SVG 单元测试，新增具名映射和公网实图解码/alpha 验证。
- 验证：本地 git ls-remote DNS 失败，无法完整克隆执行 npm/浏览器；通过 V8 实际执行 4 个具名、4 个非匹配身份与空身份映射检查（9 项），离线 JS 语法检查，检查原 WebP 头部 alpha flags（此前验证）；正式三张旧素材完整像素、浏览器、CI、Pages、玩家视觉待核。未放宽门禁。START_HERE 由 SOP PR #221 增加流程入口，本候选后续同步正式版本入口；PROJECT_STATE/ROADMAP 已同步候选。下一步只做发布与玩家实际对话验收。

- 后续回读修正离线旧缓存键重复；四张实际 WebP 与离线内嵌数据逐字节 base64 比较均一致，正式 app 与离线转写段一致，V8 离线语法通过。补充 Node 资源头部和离线字节一致性断言。

- SOP #221 已合入 main；补充实际跨容器传输记录并同步 START_HERE。ui-journey 原专项新增 320/375/390 三尺寸在线/离线真实角色解码与边界检查、员工 SVG 回退；完整原测试不变。该浏览器专项待 CI 实际执行。
