# Oddpot Character Art Pipeline v1.0 · 当前 ChatGPT 环境美术生产 SOP

2026-12-02。范围：把现有真实 3D 角色转换为 RPG 对话立绘，保留玩家对美术母版的审核权；消除手动截图、复制提示词、下载、上传。本文是流程规范，不代表 NF02B 已集成或上线，不改变游戏版本、玩法、经济、存档。当前优先接入已有四位角色，暂不扩展表情/全身/新角色。

## 1. 权威输入与交付对象

- 正式模型源：`portrait-capture.html`、`src/portrait_capture_nf02a.js`，通过 `developer.html` 进入；禁止另造近似模型代替真实角色。角色名单由 Kett、REGULAR_GUESTS 三位熟客、LD_CREW 九位员工组成（13 位候选；见 [NF02A.1](NF02A_FULL_ROSTER.md)）。固定身份、材质、配色、姿势。
- 参考图：正面半身、35° 3/4 半身 1024×768，正面全身 768×1024；灰底/透明底可选。首批实际归档含 Kett 与阿米六张灰底 PNG、角色专属英文 prompt、来源/哈希 manifest。三风格为奇幻绘本 RPG、日式 RPG、温暖独立插画；以玩家选定母版为准，不自动宣称全角色画风已经定版。
- 生产任务最少包含：角色稳定 ID、展示名、正式模型来源及 ref/commit、参考包 run/artifact ID、选定参考文件、prompt 原文及风格、素材类型（本轮 bust）、表情（neutral）、输出规格、审核状态。不要把物种名当成具名角色 ID。
- 交付两层：原始 PNG 母版保存到 Google Drive（原图不可覆盖）；游戏端透明 WebP 放 `assets/portraits/<id>_bust_neutral_v1.webp`，统一 768×1024、底部居中锚点。更新版本或替换时记载新旧哈希，允许回滚。

## 2. 当前环境推荐工作流（按顺序，不要求玩家搬运）

### A. 获取参考图和 prompt

1. 用 GitHub connector 读取实际 main、开发分支及最新已成功的参考导出记录；从 Actions runs 查到对应 commit，调用 workflow-run artifacts 列表，选择未过期且匹配的参考包（名称可能带 attempt 后缀），然后用 download workflow artifact 取得 ZIP 和实际 file reference。不要使用不受支持的通用 artifacts URL 或从文件名猜 ID。
2. 在当前工作容器确认 ZIP 真实路径，安全解包（防路径穿越），读 manifest、PROMPTS.md，检查角色、视角、尺寸和哈希；选择确切参考图。不要把解包、读取或注入生图工具描述成已完成，除非有实际证据。若旧文件库只返回元数据，不能视为取得图片字节。
3. 已验证成功的首批来源：[公网验收 run 46842869600](https://github.com/mastercook777/Oddpot-Kitchen/actions/runs/46842869600)，artifact 15584753628，`nf02a-portrait-reference-pack-1`，1,448,164 bytes，commit `a0fdfc84e8f5b0b5e9ba79ce6c07354ce057eb8b`。它是 Kett/阿米的历史成功包，不是 13 人新包。全名单需重新确认同 SHA 的成功归档。

### B. ChatGPT 内置 ImageGen

4. 在支持内置生图的当前会话，按指定角色/风格/中性表情调用 ImageGen；保留角色辨识点、整体轮廓、颜色、服饰与配件，干净背景，禁止重新设计原角色或用网络图替代。透明背景优先。用户已批准的旧图只做技术处理，不重画。
5. 必须区别“生成器实际接收了参考像素”和“助手看到了/描述了参考”。当前已确认能够下载参考 ZIP、调用内置生图并获得阿米图像；尚无独立证据证明 ZIP 中每一张参考图及 PROMPTS.md 被精确传入该次 ImageGen 调用。若当前工具无法接收实际参考像素，明确标记为文字/上下文引导的候选，不宣称严格图生图一致性。不能编造参数、引用 ID 或假设本地路径可作为生图附件。
6. 当前 ChatGPT 内置生图不需为该次操作另接付费 API，但账户额度/能力受产品环境约束；不承诺无限生成或外部工作台可直接调用。批量无人值守、自动触发、Codex 内置生图可用性均未验证。只有明确可用的接口才可实现进一步自动化。

### C. Google Drive 中转（已验证）

7. 获取生成结果的真实 file ID/文件引用，将 PNG 原始字节上传到项目 Google Drive，保持现有目录与权限，不必经 Google Doc 粘贴中转；既有 Google Doc 路径仍可作兼容方案。目标项目文件夹：`1ov27TtoRSNvxLe7C8RDsKqJYOkzN7_oe`。使用 upload_file 的真实 file_uri，不能用猜测的本地路径或伪造链接。
8. 上传后通过 Drive fetch raw file 回读，核对文件名、MIME、大小、目标目录；需要逐字节一致时计算原始与回读 SHA-256，并记录真实结果，不能以同名/同大小冒充哈希一致。不要将短时鉴权 URL 写进仓库或日志。
9. 已验证的试产：阿米 `ami-storybook-pipeline-test.png`，[Google Drive 原图](https://drive.google.com/file/d/1N72CK0C3v-6IYqE90glEEkJrsX5vsCRD/view)，ID `1N72CK0C3v-6IYqE90glEEkJrsX5vsCRD`，PNG，回读 1,552,308 bytes，目录正确。此次生成和上传无需玩家手动搬运。玩家认可新版阿米替换旧素材。此前聊天声称的哈希、像素尺寸及 alpha 验证无相应可审计工具输出，本规范不将其视为已验证；下一轮从原始文件重新计算。

### D. 技术处理与素材入库

10. 原图母版不变。读真实像素（例如 Pillow），检查 RGBA、alpha extrema、透明像素比例、有效轮廓及背景是否为烘焙棋盘/灰底。真实透明图直接使用；非透明图仅在需要时去背景，保留抗锯齿、菌褶、浅色围裙、头帽、半透明边缘；在深浅背景预览，避免残留底色、白边或误删主体。不得仅凭 PNG/WebP 扩展名或 alpha flag 判定实际透明。不要为去背景重新设计用户已确认的角色。
11. 按原比例缩放、透明留白、底部居中置入 768×1024 画布，禁止拉伸或裁头帽/手/身体关键特征；史莱姆完整轮廓优先，允许较低的实际高度，不强行放大到人类半身比例。保留统一安全边距（参考旧啵啵可见边界 [16,438,752,1008]；并非所有角色都强制同一包围盒）。比较旧版画布、实际对话框比例和角色体量。
12. 导出带 alpha 的 WebP（优先高质量，必要时 lossless），重新解码检查尺寸、alpha、边界及视觉；记录 PNG/WebP SHA-256、字节数、实际 bbox、来源、版本和审核。旧 WebP 已满足条件时直接复用，不重复压缩。
13. GitHub 二进制读取使用 fetch_file(encoding=base64)；通用 UTF-8 fetch 或 fetch_blob 不适合二进制（已实际遇到 UTF-8 解码失败）。二进制写入使用 create_blob(encoding=base64)，再通过 tree/commit/ref 放入同仓素材分支；若容器与连接器不能直接传字节，优先使用已验证 Drive 文件中转，不让玩家手工复制。回读并核对 blob、内容、manifest。不把大段 base64 打印到聊天。
14. 资源清单须注明 staged / approved / integrated / published 各自状态，不把 staging 当正式接入。现有素材分支 `nf02b-portrait-assets`，基线 head `b0c4f3d98d3634fb5f3f6eb141a048d45ea6bd6d`；清单 `assets/portraits/nf02b-staging-manifest.json`。

## 3. 当前四位角色接入单（NF02B，下一轮实施）

| 角色 | 稳定素材 ID | 对话身份 | 处理 |
|---|---|---|---|
| Kett 主厨 | kett | chef / 主厨 | 保留原 WebP |
| 阿米 | ami | mushroom_ami / family / 阿米 | 使用已认可的新版 PNG，透明化检查、导出 WebP、替换旧图 |
| 伯罗 | boro | miner_boro / adventurer / 伯罗 | 保留原 WebP |
| 啵啵 | bobo | slime_popo / regular / 啵啵 | 保留原 WebP 与完整轮廓 |

三张保留原图已通过 GitHub base64 读取并检查 RIFF/VP8X/ALPH 块及 768×1024 头信息；尚需实际像素解码确认透明区域。原始 blob：Kett `017220c0da438ebf3e1d855355d8e840d1d46ad4`，伯罗 `fe6e751dd6d2c72af98c566b9b69c6917b1bb142`，啵啵 `74d41a3f0adaeaf21330689306827d3a50a98f44`。旧阿米 `d888e026658e3c3b31a33d390ac99e320e8029c6` 保留为历史回滚来源。

- `src/nf_portrait_art.js` 目前输出 SVG；`src/app.js` 的 ld-life 对话调用该函数。以具名角色稳定身份/现有旧档 name+sprite 安全映射正式素材，其他九位及未知角色保留 SVG 回退，不把同物种员工误画成具名熟客。保留旧档及真实对话事务逻辑。
- `src/formal_ui_v2.css` 适配 img 与 SVG，保持现有对话布局、底部锚点和移动端比例；加载失败有回退，不显示破图。
- `scripts/build-standalone.py`/checked-in `standalone.html` 必须嵌入实际素材字节，离线不能依赖在线资源 URL；同步缓存键和版本（实施轮才更新）。
- 更新 `tests/nf01_dialogue_foundation.test.js` 与 `scripts/devops-live-smoke.mjs`：原测试明确检查旧 SVG，必须保留未生产角色 SVG 覆盖，正式四位检查真实 img 加载、身份、自然尺寸/透明像素、离线及公网；不要删减有效断言。DevTool 的 guest-family、guest-adventurer、guest-regular 实际预设及推进到主厨台词可验收，另测员工占位及旧档。
- 依 AGENTS.md 完整 CI、原生 squash auto-merge、main/Pages/同 SHA 公网验收；仅线上可玩版算游戏交付。当前 main `16ec0383` 的 [CI run 46861628602](https://github.com/mastercook777/Oddpot-Kitchen/actions/runs/46861628602) 20 个实际 job 在 npm install 阶段失败，Release Gate 失败；[公网 run 46861628625](https://github.com/mastercook777/Oddpot-Kitchen/actions/runs/46861628625) 亦失败，Pages build 本身成功。根因尚未确认；先读日志/必要时重跑或修复，不降低门禁。这是接入前已存在的问题。

## 4. 每轮验收与交接

- 角色：与真实模型及批准母版一致，风格和表情符合任务；无未经授权的延展。
- 文件：原始 PNG 可追溯，WebP 768×1024、实际透明、边缘干净、比例不变、大小合理、哈希和 manifest 一致。
- 游戏：真实对话显示正确角色，切换/关闭/存档恢复正常，未知角色回退；320/375/390 移动端与离线版无破图或裁切；完整 CI/公网通过。
- 玩家只审核角色艺术和实际游戏视觉，不承担搬运。正常技术处理、测试、修复、合并和发布沿用项目授权。未完成项按证据报告，不承诺后台处理，不反复请求用户已给的素材。
- 本轮是文档沉淀，无游戏代码/版本/资产变更；START_HERE 添加流程入口，ROADMAP/PROJECT_STATE 既有产品阶段不变，无须改写为已上线。下一张开发单为 NF02B 四位现成角色接入；表情差分、全身版、批量自动触发后置。

## 5. NF02B 已验证的容器到 GitHub 二进制传输补记（2026-12-02）

- 原图与 Drive 回读 SHA-256 一致，Pillow 实测 RGBA 1312×1199；新版阿米导出 768×1024 透明 WebP，110132 bytes，透明像素 53.93%，实际 bbox [16,254,752,1008]，见 [NF02B 实施](NF02B_RUNTIME_PORTRAITS.md)。
- 当前容器新产生的 WebP 可能没有自动生成 connector file_uri。实际成功路径：Files manage_library upload(container_path, 项目个人文件库路径) → 返回实际 file ID → manage_library upload(source_file_ref, 已核对 Google Drive 项目目录路径及独立文件名) → Drive fetch(raw, base64) → GitHub create_blob(base64) → tree/commit → fetch_file(base64) 回读。Google Drive 路径为 /Google Drive/怪味食堂 Game Design/；不直接用个人 Library ID 调用 Drive upload_file（本轮明确失败），不要求玩家搬运。若目标文件存在，保留原版并用新唯一文件名，不覆盖。
- 已上传独立运行版 [阿米 WebP](https://drive.google.com/file/d/1dEChoA9ub7ZW1mNJw01yHX0t7Ib_NhE-/view)，Git blob `1ba8d23351e341e6c7f7a3e0a11c7576875b7eed`。四张正式 WebP 与离线内嵌字节一致已回读验证；完整 CI/公网及玩家视觉单列。
