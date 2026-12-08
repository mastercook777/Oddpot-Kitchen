# DEVOPS-04 · DevOps 2.0：风险分级测试与快速交付
日期：2026-12-08。状态：设计规格已编写，待玩家授权实施。本文不替换现行 AGENTS.md / DEVOPS-03，不改变当前门禁、工作流、游戏版本或部署来源。
基线：ART21 Loading 顶对齐补丁 PR #310，main c48020112f5f23c4bead501c039bc2c2e52b3f71；玩家已看到新版 Loading；公网验证 48074496270 success，main CI 48074496562 在撰写时仍运行。本文是后续工程批次的权威提案，实施后才更新现行规范。

## 1. 为什么再次升级
DEVOPS-01 建立事件驱动发布；DEVOPS-02 将 Core 与19专项并行；DEVOPS-03 增加纯 Markdown 快速通道和候选专项，但所有运行时变更的正式 PR/main 仍 full。现行分类脚本 scripts/devops-change-scope.mjs 只输出 docs/full，Release Gate 固定要求20个游戏检查。开发候选 profile 不能替代正式发布。
- ART21 #309：Three.js 改为同源后旧 CDN 拦截仍在，Title 断言仍等旧版本；PR CI 48039952949 失败。修复后正式发布。
- ART21 #310：仅入口 Loading/备用 Title CSS、浏览器测试、规格文档的改动，新增断言把 CSSOM 的 rgba(0, 0, 0, 0) 当成错误（实际与 transparent 等价）；CI 48067915618 失败。改正断言后 48071436971 成功。
- 实测：ART21 #309 main CI 48061132739 的 webgl-smoke 1158 秒（19:18）；#310 修复后的 PR CI 48071436971 的 webgl-smoke 968 秒（16:08），cb01 421 秒、UI Journey 341 秒、Workshop V2 246 秒、Core 47 秒。并行任务耗时不能相加；尾部最长任务决定关键路径。PR 和 main 重复全量又增加交付等待。玩家必须反复刷新/询问版本，是发布状态和版本标识也未做好。
- 现行 START_HERE 等存在历史候选记录积累；本次不扩展成另一套大型文档工程。
证据：[ART21 初次失败](https://github.com/mastercook777/Oddpot-Kitchen/actions/runs/48039952949) · [ART21 main](https://github.com/mastercook777/Oddpot-Kitchen/actions/runs/48061132739) · [适配失败](https://github.com/mastercook777/Oddpot-Kitchen/actions/runs/48067915618) · [适配修复](https://github.com/mastercook777/Oddpot-Kitchen/actions/runs/48071436971)。

## 2. 目标与硬约束
小而明确的变更走短关键路径，未知/跨系统变更保守升级；保留原有深度测试覆盖，不删除测试换速度。正式交付仍指已合并、已部署、同一发布内容经真实公网验证的可玩版本；开发候选不是交付。GitHub 原生事件、固定 required Release Gate、无直推 main、无新增 PAT/Secrets、无自动放宽保护、无 ChatGPT 定时接力。工程专项不动玩法、存档、资产或引擎。主观美术和真实 iOS 设备单独验收。
目标（非当前成绩）：普通 L1 PR CI 1–2 分钟，L1 从修复到公网约4–9分钟；L2 PR CI 2–5分钟；L3 5–10分钟（拆分后）；L4 完整回归，先不承诺时长。不得为了达到目标截断测试、调低断言或缩短真实等待造成不稳定。

## 3. 五级风险分流（新术语）
为避免与 DEVOPS-03 的 L1候选/L2发布含义冲突，机器字段用 docs / visual / module / full / milestone；文档显示 L0–L4。候选/正式是另一维度，不再与风险级别混用。任一正式发布都须走对应门禁。
| 风险 | 可识别范围 | 必须的 PR 验证 | 目标 |
| --- | --- | --- | --- |
| L0 docs | 普通 Markdown，仅现有严格 allowlist | 文档检查、固定 Gate | 10–30秒 |
| L1 visual | 可证明局部纯表现的 CSS、白名单静态图/Logo、非逻辑文案 | Core、快速启动/入口 smoke、相关场景视觉及交互、Gate | 1–2分钟 |
| L2 module | 可证明单模块修改（局部3D或功能） | Core、快速启动/入口、模块专项、依赖专项、跨模块连接 smoke、Gate | 2–5分钟 |
| L3 full | 共享模块/存档/经济/加载逻辑/依赖/构建/CI/未知或多模块 | Core、原完整覆盖（并行分组）、Gate | 5–10分钟目标 |
| L4 milestone | 大版本、发行候选、显式要求深度回归 | L3 全部 + 长流程/兼容/多设备专项 | 按证据 |
L1 不能仅按扩展名判断：全局 CSS、影响触控/布局/业务状态的规则、嵌入 HTML 的 JS、资源身份/尺寸契约、全局文案逻辑须按影响升级。index.html 仅在机器可证明改动局限于指定静态 CSS/HTML 区段且脚本和其它内容完全一致时允许 visual；否则 full。测试脚本/断言、分类器、工作流变更默认 full；先实施验证后才可考虑受保护测试专用规则。多个安全模块混合默认 full（后续有证据才扩容）。L4 可由明确发行目标或手动 full/milestone 升级，不可手动降级。

### 3.1 分类器与门禁契约
- 扩展 scripts/devops-change-scope.mjs，保留 PR 真实 merge commit 与 push event.before、祖先/HEAD 核验、严格普通文件模式及 Markdown 限制。路径+diff/语法结构+依赖表共同判断；默认 full，未知路径/重命名异常/二进制异常/缺少基线/手动触发/影响分析失败均 full。
- 静态 allowlist 由独立、可审阅配置维护；列出入口、共享依赖、资源引用方及必跑测试组。禁止标签、PR 标题、提交描述、开发者输入或候选 profile 降级。修改分类器、测试清单、Gate 或 CI 自身走 full，不能靠修改分类规则为自身豁免；分流以可信 base 规则判定或保守 full，实施须验证此边界。
- scripts/devops-release-gate.mjs 独立重算分类、依赖闭包和应执行集合。必须证明同一 checked commit、head、run、attempt 的每项预期 job 恰好一次且 success；未知/缺失/失败/取消/超时/不合规跳过拒绝。非必跑 job 只允许按已验证计划明确 skipped/未调度，不能将失败当跳过。保留唯一 Release Gate，required workflow 不用 paths-ignore。
- 记录 schema、规则版本/哈希、基线及候选树、风险理由、变更文件、依赖闭包、必跑/明确未选组、实际结果与耗时；artifact 和 summary 可追溯。迁移先 shadow（仍跑现有 full，对照建议分组），无误分流证据后逐级开启。

## 4. 拆解长测试：先拆 WebGL 再优化
现有 scripts/check-y4c-3d.mjs 是近1200行的长流程，覆盖范围远超 Loading。先建立现有断言/fixture/截图清单，给每条原覆盖唯一 ID，拆分保留可执行对照，不用 mock 代替真实渲染/业务。
| 组 | 主要范围 |
| --- | --- |
| boot | 冷启动、缓存、延迟首帧、同源资源、异常/重试、2D降级、Loading布局 |
| title | Title、昼夜、外景、进入/离开场景 |
| diner | 餐厅、员工、队列、扩建、真实操作与绘制 |
| cooking | 备料、四厨具、成品、厨房与服务联动 |
| field | 探索、生态、动作、技能、回收 |
| recovery | WebGL context loss、跨场景恢复、可见性及连续流程 |
实际边界以脚本审计为准。共享 fixtures、浏览器启动、服务启动及辅助函数可提取，但各组独立运行、独立存档和临时端口，清理资源；固定 seed、原断言不变。依赖或连续流程不可安全拆分的测试保留为独立 journey。L3/L4 六组+其余原专项并行；旧聚合命令保留兼容，切换前对同一树比较覆盖与结果。其次审查 CB01/UI Journey/Workshop V2 的长等待，优先用真实状态就绪信号替代无意义固定 sleep，避免改变游戏时序或跳过逻辑。
新增快速 boot/visual 脚本，候选阶段先运行。现有 candidate-ci 新增 boot/visual profile（非 required）；不再每次提交自动完整回归，批次具备发布条件时才创建正式 PR。

## 5. 视觉验收与测试本身
- 真实浏览器 Chromium + Playwright WebKit（模拟，不等于真机 Safari）；至少320×568、375×667、390×690、390×844、430×740、430×932，针对工具栏/安全区/触控/错误与降级布局。浏览器资源隔离、明确 ready 信号、截图保存并审查关键构图。
- ART21 fixture：原画顶部与舞台顶部一致、等比全宽、Logo 在预留区域、下缘透明过渡、进度和按钮可触；测试 CSSOM 语义而非原始字符串。CSSOM 数值、颜色、单位先规范化。
- 修改前后截图同 seed、时间、viewport；先检查关键元素/遮挡/构图，再考虑有明确阈值和噪声控制的像素差异。动态场景不做全图脆弱精确匹配；不得自动更新基线掩盖回归。没有实际审图时如实标注。
- 新增断言至少正/负例，尽量在提交正式 PR 前用专项跑真实浏览器。将版本、renderer revision、资源路径的常量与稳定资源契约集中化，测试从独立可核对的 manifest 取期望值，同时保留旧版本/错版本负例；不能让测试与被测代码读取同一错误值而自证正确。

## 6. 合并、部署、main 验证与失败恢复
- 现有 Auto-merge 与 published-release.yml 保留。PR Gate 成功后 GitHub 原生 squash 合并，当前仍按原流程执行。只有实施并验收下述同树证据机制后才缩减重复 main CI。
- PR 与 main 的完整覆盖重复是第二关键路径。拟在 main 检查实际 Git tree 等于已验证 PR merge tree，候选 head/基线/规则与可信 Actions run、attempt、结论、manifest、工具链版本匹配且证据可验证；不匹配、缺失、权限不足、基线变化则重新执行对应（不确定时 full）。不依赖 PR 自述、未验证缓存或跨 attempt 拼证据；迁移前保持现行 full。评估 main 并发取消：文档 push 不应取消仍需验收的游戏提交；上线证明须可查询到确切 SHA，不以最新 main 替代。
- 公网检查永不以 PR success 代替：确认 Pages 对应提交、资源 SHA-256、真实启动及与变更相关场景，至少验证正式入口/旧入口/存档隔离的必要 smoke。完整版本仍执行深度公网覆盖。核对实际公共响应的构建身份与 manifest；不以浏览器缓存、URL 参数或截图猜版本。若 Pages 在公网验收前已对外服务，明确区分已部署与已验证；后续 staging/发布产物晋升另行评估，不擅自切换来源。
- 构建身份：保留产品版本（如 ART21），增加独立可读 build ID/commit 短 SHA，可在设置/调试页查看；考虑静态 Pages 来源及自引用哈希问题，使用独立可验证生成的发布元数据或产物来源映射，而非在源码硬写自身 SHA。确保同一发布内容可追踪；不重置用户存档。公网 smoke 对身份错配必须失败。
- CI 失败：先看唯一失败 job 日志，分为真实回归/测试错误/基础设施；修代码或测试且做专项预检，新 head 走该风险完整计划；纯 runner/网络故障才允许同 head 重跑。保留现有同 attempt 证据，不自动无限重试，不绕保护。发布后失败不得宣称已交付；优先可复现修复，必要时基于上一已知良好版本走受保护 revert PR，不直接 force push。
- GitHub 自动化负责事件触发与门禁，不负责自动写代码修复。当前会话继续已授权范围的诊断和交付；真实阻塞记录 PR/head/run、错误、缺项和恢复位置。不使用小时级接力任务，不用反复短间隔状态查询代替开发。每日有变更时可用 GitHub Actions 原生 schedule 跑全量（无变更跳过；保留报告），不作为当前发布验收替代；若失败，阻止继续低风险快速发布直到可信基线恢复，具体 gate/状态机制需测试。

## 7. 实施次序与验收
| 阶段 | 实施范围 | 完成标准 |
| --- | --- | --- |
| A 基线与拆分 | 记录实际 PR/main/public 时间，盘点原断言，拆 WebGL，新增 boot 快测 | 同树旧/新覆盖一致；全部原命令和截图可追溯；故障负例能失败 |
| B 分类 shadow | 风险判定、依赖表、Gate/fixture、manifest | 不降低旧门禁；真实 diff fixture 及影子分类零已知危险漏测 |
| C 快速发布 | 先启用 L1 严格 allowlist，再按证据开放 L2 | 实际 L0/L1/L2/L3 PR、同树与公网验证；不满足安全条件自动 full |
| D 去重复与追踪 | 验证 PR/main 同树证据复用、main 并发隔离、build ID、定期深回归 | 错树/错 SHA/旧规则/失败或缺失证据均拒绝复用；公网版本可核验 |
| E 实测与切换规范 | 汇总证据、运行耗时及回滚演练 | 完整 full 自举、至少3次代表性 L1/L2 实测与一次完整基线；更新 AGENTS、START_HERE，旧规范明确历史 |
每阶段以同一工程批次组织，必要时中间候选验证；不为每个子任务发布游戏。工程变更本身在新机制生效前按现行 full；不宣称任一目标时长已达成。优先完成 A/B/C，D 的同树证据若无法安全落实则保留 main full，而不是阻塞所有优化。
验收矩阵必须含：普通 Markdown/混合/Front matter；纯局部视觉/全局 CSS/HTML脚本变更/同源资源逻辑；单模块及共享依赖/多模块；未知/二进制/文件模式/基线异常；测试和CI自身；门禁缺失、重复、失败、取消、跳过、错分流、错 attempt/树；历史版本、无 CDN、移动视觉、旧档兼容；真实 Pages 和构建身份；定期全量失败、恢复路径。
指标：分别记录 PR CI、最慢任务、main CI、Pages、公网 smoke、端到端从可验证提交到公网成功、runner 总耗时/失败重试次数；每类样本数、P50/P90（样本少注明原始值）、非同 runner 条件不夸大加速。任何预期省时都是目标，不是承诺。

## 8. ART21 例子与边界
若未来只改已白名单 Loading 样式且脚本、资产契约和测试不变，走 L1：Core + boot/visual + 必要入口 smoke；不需整套料理/经营/探索深回归。此次 #310 同时新增/修改测试脚本，按初始规则仍 full；ART21 #309 改了启动/共享 Three.js，仍 full。这是保守的正确分流，不为证明加速而倒推例外。
不做：迁移 Godot/Unity、重写游戏、引入复杂第三方 CI 平台、放松分支保护、自动提交任意外部代码、替玩家宣称真实 iOS 美术验收。后续新玩法暂停一轮工程迭代的安排以玩家授权为准。

## 9. 实施证据（留待下一轮）
待填：每阶段 PR/head、实际 diff 分类、CI run/attempt、旧新覆盖表、失败负例、耗时及公网同 SHA 证据、未完成项与恢复位置。当前仅规格，不是 DevOps 2.0 已实施。


### A1 — WebGL shadow partition (candidate, not yet verified)
Baseline original WebGL source blob `ca115d48c81b217466a71bb8fc330a4e344fcdc1` (1,220 lines). Existing assertions preserved; shared imports and ART20 range helper hoisted. Named guards partition original executable blocks; no-argument command still runs the whole original sequence. Eight independent jobs run the same tree alongside the original aggregate in release CI; all 28 checks required in this bootstrap. Independent runner ports/saves/screenshots; optional ODDPOT_WEBGL_PORT. The formal first-day journey stays intact rather than breaking its dependent state. Boot retains actual delayed first frame, fallback, vendor retry, viewport and entry assertions. Candidate boot/visual profiles are not release gates.

| Group | Original source block IDs / lines |
| --- | --- |
| geometry | 7–320 (imports/helper shared) |
| boot | fallback 474–498; delayed-start-retry-weather-entry 499–573 |
| title | portrait-capture 326–326; night-title 431–440; icon-hero-ateliers 830–842 |
| diner | room-growth-appraisal 327–429; night-weather 441–473; daily-mailbox 574–609; noticeboard-events-developer 677–816; legacy-service-growth-report 874–930 |
| cooking | ingredient-icons 325–325; legacy-research-workbench 931–954 |
| field | departure-weather 610–676; companion-thrust 817–829; legacy-departure-biomes-skills 1162–1201 |
| recovery | delayed-renderer-and-scene-transition 1202–1217 |
| journey | formal-first-day-cookware-and-camera 957–1160 |

Validation pending: Node syntax/fixture tests, full old aggregate + all eight actual-browser shards on identical PR tree, actual durations, screenshot review and main/public. No risk-tier fast path enabled; no PR/main reuse. Local git clone blocked by DNS; remote GitHub CI required. No claim of latency improvement before comparison.

### B1 — Conservative risk classification in shadow only (candidate)
Separate rule file and actual Git tree evidence; initial allowlist admits only existing ART21 inline CSS hex-paint substitutions (all other markup/scripts byte-identical) and existing named title-palette declarations (only quoted hex colours). Everything else remains full, including layout/geometry changes, shared/mixed modules, test/CI/classifier edits and assets. Shadow recommendation is never used to skip tests. Gate independently recomputes the exact plan hash and rejects a mismatch; scope job records evidence and summary. Main CI concurrency is now keyed by commit, PR CI by number, so unrelated main pushes do not cancel each other. Tests use actual temporary Git repos and explicit negative cases. No tier is enabled until browser and safety evidence are verified.

### C0 — Prepared adaptive release plan (activation locked)
Candidate branch only; no fast tier enabled and original aggregate retained. Explicit dynamic suite inventory, trusted-base comparison, exact plan hash, required/excluded jobs and run/head/attempt identities; unknown/duplicate/unselected success rejects. Added actual Playwright WebKit Loading/fallback geometry at six viewports; this is not physical iOS Safari. Visual tier may only be enabled after A/B same-tree shadow evidence and actual WebKit candidate verification. Module remains shadow-only until dependency/cache-contract fixtures and real PR evidence. No production deployment or source switch by this commit.

### D1 — Build identity candidate
Use existing GitHub Pages Jekyll metadata `site.github.build_revision` (no deployment source change), generated separately from source. `?debug=1` asynchronously shows the public short SHA; missing local metadata is nonfatal. Public smoke independently checks the exact commit, original file hashes and debug label. Real deployment required before acceptance. No save/version migration. WebKit candidate runner pinned to Ubuntu 24.04 after Ubuntu 26.04/Playwright 1.56.1 incompatibility (run 48080031899).

### A/B verified — 2026-12-08
PR #311 [run 48078655391](https://github.com/mastercook777/Oddpot-Kitchen/actions/runs/48078655391), attempt 1, head `9650f0e8053388dfd6a7ad3de203befa8e1f5553`, merge-test commit `80a08711455d8cbd6998e64c80d489d93b1df8a6`, exact tree `3e72179405cfb3c5771a34fa9708410a30c1a10e`. All 28 required checks plus scope and Gate succeeded. Squashed main `3118a739022a83e9ab779ac280c2d91ab43fb10f` has the identical tree. Old aggregate 801s, geometry 16s, boot 74s, title 50s, diner 451s, cooking 105s, field 271s, recovery 30s, journey 225s. Same-tree WebGL critical-path reduction 43.7%; all other suites retained, CB01 534s is now the next bottleneck. Aggregate CLI remains available. Candidate activation: omit duplicate aggregate in full, keep L1/L2 disabled until WebKit and trusted release plan acceptance. A/B main/public runs 48081600842/48081600897 still pending as of this record.

### C1 — Formal activation proposal
The migration PR itself is full (workflow/plan/policy changed). Visual is restricted to exact paint-only substitutions on named Loading/fallback selectors; L2 remains shadow. The new required Gate must include real WebKit on Ubuntu 24.04 before this policy can reach main. Fast releases subsequently require the trusted base's latest exact-SHA push CI and public gameplay verification success (not document-only skipped steps); otherwise full. Main re-runs the selected coverage until independent same-tree reuse is implemented. No same-tree skip, scheduled deep regression or L2 activation is claimed here. C1 policy is not live until the migration PR succeeds and merges.

C1 first CI 48082510820: core 926/926 passed, journey failed reading initial POT radius=0 before actual rendering; require a positive real rendered radius then retain <=0.82 original assertion. WebKit on supported Ubuntu 24.04 launched successfully, but loading screenshot blocked on document.fonts.ready while delayed module request intentionally remained open. Use explicit system-font check + decoded art/logo during held Loading, full font readiness after release. Preserve screenshots and all original assertions; install CJK fonts on WebKit runner. Re-run required gate on new head; no failure ignored.

CI 48083478051: real WebKit loading screenshots now captured; first fallback size passed, next viewport's compositor hit region was stale immediately after resize. Await actual visualViewport dimensions and frames, require Playwright trial actionability and real center hit tests for both controls at all six sizes, retain actual settings/back and fresh save assertions. Enable CJK fonts on Chromium boot/title to fix tofu glyphs observed in downloaded #311 evidence. Add isolated WebKit candidate profile to preflight without repeating Chrome groups. No assertion weakened.


A/B final: main run 48081600842 and published verification 48081600897 succeeded. Public verification checked 55 exact SHA-256 resources and three mobile gameplay viewports. C1 run 48083478051 failed WebKit after an in-page viewport resize; journey and other existing suites passed. To remove synthetic resize dependence, use six independent mobile contexts with the original Loading/fallback bounds and hit tests, trial actionability, actual touch settings/back in each, and independent fresh save isolation. Candidate run 48084317186 remained in progress without live log availability; launch revised candidate and formal CI concurrently rather than wait on the stalled diagnostic runner. Formal release gate remains authoritative and must pass before merging. This revision is not yet accepted.

C1 run 48086133278 / candidate 48086111007: widespread Vite startup failure caused by missing `@rollup/rollup-linux-x64-gnu` optional package (candidate Node log). No checked-in npm lockfile; pin previously verified Vite 7.3.8, install all profile dependencies in one operation with optional deps included, check actual native import, and if missing explicitly request the matching installed Rollup version on Linux x64. Recheck native import and Vite CLI, fail setup if unresolved. No acceptance assertion altered. Must validate this revision on native runner.

Toolchain preflight 48086813159 identified Rollup 4.70.1's native tarball returning registry HTTP 404 even when explicitly requested. Pin Rollup 4.70.0 (same compatible 4.x series; actual package availability and regression still must be verified). Retain exact-version native import check. Local npm/GitHub access blocked by DNS; native CI is the verification environment.
