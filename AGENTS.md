# 🔒 最新项目工作约定（优先级高于本文件下方历史版本记录）

## DEVOPS-02 · CI 关键路径与续接（2026-12-01）

- T2.2 PR187 head b8e89dc 21/21，main e5ffcb18，Pages 46521957815、公网 46521959497、main CI 46521959088 全成功；玩家主观待验收。候选优化独立core与19专项并行、完整Release Gate不变；见 docs/DEVOPS_02_CI_LATENCY.md。每个已授权完整PR创建后立即开启原生Auto-merge；同head基础设施故障可整次重跑，实际失败修复后新head全量CI，禁止跨attempt混证据。无执行窗口时具体PR续接，完成即停；不把中间状态当交付。


## 最新外景迭代

- T2.1 PR186 head 2c19d41，squash main 781b82a，候选树 996be84 一致；Pages 46433105302 success，公网 46433106184 success，main CI 46433106058 success。玩家实机反馈质感继续提升，但底部硬边、远山、孤立远树、Logo及平面屋顶待精修。 T2.2 精修后再评估 Living Days；保持原生Auto-merge及完整CI/公网门禁。

## 最新玩家验收与发布证据

- T2 PR185 head 403ccb6 21/21，原生 squash 自动合并 main 884fdc6，候选树 cbe351f 一致；Pages 46422230749 success，公网 46422231426 success，main CI 46422231620 success。玩家实际手机截图确认 T2 质感明显提升，要求精修锅的承托、烟、树及微缩景深。所有者已取消额外人工审批，Release Gate / everyone 与原生自动合并保持。 T2.1 仅精修外景，保留新发布门禁，不启动 Living Days。

## 🔒 DEVOPS-01 发布门禁（2026-11-30，已上线）

- DEVOPS-01 PR184 head 39cfc351 21/21；main c6efc622 tree 6df4cd1a 一致；Pages 46398498283 success；真实公网验证 46398498949 success（SHA-256、3宽3D、存档、旧入口，artifact 15369451688）；main CI 46398498951 success。用户完成 Auto-merge，API确认 allow_auto_merge=true、main protected、required Release Gate / everyone。更细保护配置读取403；native auto-merge首次实战由 T2 验证。；T2按玩家反馈先重做外景与转场，再Living Days。

- T1 玩家反馈待确认，工程优化先于 Living Days，当前游戏版本仍 v0.16-CB3-T1。
- 新统一工作流 .github/workflows/release-ci.yml：核心全量 Node、构建和离线一致性一次；19原有独有验收组；Release Gate 必须检查候选最新head对应测试合并树、20个实际job全部成功与两依赖组 success，缺失/重复/取消/跳过均拒绝。专项路径任务若触发也必须通过。新门禁实际验证通过后取代固定20个旧workflow检查；不可仅凭聚合job名称放行。
- 迁移PR仍由开发者在确认全量门禁、实际测试树及全部相关检查后按已有授权合并。所有者完成 GitHub Auto-merge + main required Release Gate + 分支最新规则后，获授权的同仓库PR逐个开启原生Auto-merge；绝不使用自动token直推、绕开保护或接受无授权外部PR。未确认仓库配置前继续现有人工安全合并；不把“代码已实现”当“自动合并已生效”。
- main push 触发 published-release.yml，必须查同SHA Pages success 后真实公网浏览器及文件指纹核验；CI/线上证据看相应 Actions artifacts 的 release-manifest.json（不回写main产生循环）。自动验证与玩家主观验收分开。自动任务仅修异常与汇报，不替GitHub轮询常规合并。仓库保护生效后，文档也走PR，不再直接推main。
- 新流程未通过实际CI/发布验证前保留原安全门禁；任何权限、失败、部署或浏览器缺口必须据实报告。

## 🔒 玩家确认的迭代节奏（2026-11-30）

- 玩家明确认可 CB3 R4.4 的作业方式和优化结果。沿用小而完整、可感知的迭代：按现有路线确定单轮范围，规格先行，直接改正式游戏源码，保护已验收模块；完成真实回归、三主文档和线上/离线版本同步，完整 CI 通过后自主合并并核验 Pages。以线上试玩作为玩家验收节点，而非以 PR 或代码作为交付物。
- CI/部署耗时超过当前执行窗口时，在已有授权及可用自动化范围内按同一 PR 安全续接，重新核对最新 head 与全部 CI；只在确有进展、完成或阻塞时报告，避免重复中间状态。交付后停止对应续接任务。不能独立验证的线上加载如实标注；玩家实际反馈与自动化核验分别记录。
- 玩家确认某轮成立后冻结该轮非关键精修，保留回归保护，沿已确认路线进入下一轮；仅重大产品决策或不可自行解决风险才需要确认。R4.4 已获玩家认可，后续以 R4.5 HUD 收尾为下一阶段，之后转向 Living Days 与人才市场/Traits；不因流程确认虚增游戏版本。

## 🔒 CB3 首章核心试玩优先（玩家2026-11-28最新授权）

- 测试玩家主要为本人且3D仅首章，允许全新试玩档；以正式入口同源真实玩法尽早交付，独立本地存档保留旧档、不自动清除。完整迁移、第二章、构筑成长及长线经济审计不再阻塞首章核心试玩。CI、正式Pages及真实玩家入口仍须核实。后续按可玩反馈推进。

## 🔒 可玩里程碑交付（2026-11-28 玩家最新要求）

- 用户以真实可感知、实际可玩的版本作为产品验收节点。内部工程切片、PR、CI和普通修复自行推进，不要求逐步回复“下一步”；仅重大产品决策、不可自行解决的真实阻塞、实际部署的可玩里程碑需要用户参与。内部切片仍遵守完整CI、main/Pages验证和文档交付，不混淆产品验收。当前实际里程碑以最新 PROJECT_STATE/ROADMAP 为准；本节受下方 2026-11-29 强制线上交付规则约束。

## 🔒 正式 UI 主线单一来源（2026-11-28 玩家最新要求）

- 正式 Game UI 2.0 的 F2-R1 已20/20 CI并合main（90e556e）。后续F3等视觉/交互改动直接以main真实游戏源码为基线，在短期PR完成测试后直接合main，Pages正式入口真机反馈，不另做一套预览再搬运。此前11月27日拒收记录中的独立预览发布门槛被本决策替代；视觉缺陷仍保留为待办，不等于验收通过。
- 工坊只作视觉与操作基准；真正新机制实验仅在明确需要时隔离，必须避免重复实现。正式引擎、经济、旧档保持，CB3按路线图后置。仍须通过完整相关CI，区分合并、部署和玩家验收。

## 🔒 正式线上版本是唯一开发交付物（2026-11-29 玩家最新强制要求，覆盖下方所有历史流程）

**用户授权的是完整开发与发布闭环，不是只写代码。除纯规划/方向探讨外，凡涉及游戏本身的开发，唯一可提交给玩家验收的交付物是已经更新、可打开试玩的正式线上版本。**

- **默认发布授权：** 已明确范围内的功能、玩法、UI、美术、Bug、数值、性能、兼容性等开发，收到“开始落地”“继续”“下一步”“优化”“修复”等指令即授权完成全部工程及发布流程。无须再次询问是否开工、合并 main、部署 Pages 或进入已确认范围内的下一个内部切片。不得把 PR、分支、commit、设计稿、本地构建、CI 绿灯当成开发交付，也不得要求用户回复“请合并”“请上线”才能继续。
- **允许讨论与例外：** 纯产品规划、方向探讨、方案比较、明确要求仅设计/实验/暂不合并，以及涉及重大产品方向转变、核心玩法/架构重构、不可逆存档或其他重大风险的决策，可在实施前进行必要的确认。确认后仍恢复完整发布闭环；普通 UI 调整、已授权的重构切片及日常修复不属于再次确认的理由。
- **强制执行顺序：** 核对 main 与当前规格 → 规格/修复记录 → 实际实现及回归 → 同步三份主文档和版本/缓存/离线包（适用时）→ 创建 PR、核查本轮完整 CI → 失败自行诊断、修复、重跑 → CI 通过后直接合入 main → 核实 main 对应 GitHub Pages 部署成功及正式入口加载目标版本 → 给出正式试玩链接、版本号、实际测试证据与简短验收重点。CI 通过是触发合并的条件，不是等待用户指令的节点；main 合并是触发部署核验的条件，不是交付终点。
- **不得主动在内部节点收工：** 设计完成、代码提交、PR 创建、CI 运行中、CI 已通过、main 已合并、Pages 排队/构建中均仅为内部状态。能够继续执行时必须继续；不得发出“下一步合并/上线”“等你确认后发布”之类的交接要求。若当前执行环境确实无法持续运行、CI/部署未结束、服务不可用、权限/冲突/严重回归无法自行解决，必须明确说明尚未交付、具体阻塞及可核验状态；有已授权且可用的自动化时可安排安全续接，否则不得承诺后台工作。恢复执行时直接从阻塞环节继续，不要求用户重新授权发布。严禁绕过失败测试或伪造部署与验收。
- **交付验收边界：** 最终必须提供目标版本的正式线上可玩入口；核实部署对应 commit 和版本标识（含渲染参数、缓存键）。部署成功与实际入口核验、玩家主观视觉/手感验收分别记录。若无法直接验证线上入口，应如实标记验证缺口，不宣称已验证。玩家体验反馈在正式线上版本进行，不作为正常合并的前置门槛。
- **现行正式入口：** CB3 首章独立试玩 https://mastercook777.github.io/Oddpot-Kitchen/?render=3d&cb3=1 ，按目标版本附实际 build 参数；旧版入口 https://mastercook777.github.io/Oddpot-Kitchen/?render=3d 保留。不得要求玩家清除站点数据或无故重开存档。纯文档/规范修订直接提交 main，不虚增游戏版本。

## 🔒 每一次迭代的文档交付规则（2026-10-20 起强制执行）

**适用范围：所有开发迭代**，包含玩法新增、经营/数值/数据调整、UI/美术表现、Bug 修复、重构、兼容/存档迁移、性能优化和发布修复；纯研究/审计、纯规划也必须有可回溯的文档结果。**代码完成不等于迭代交付完成。**本节优先于下方历史版本工作法。

### A. 开工前：确定范围并把设计写进 GitHub

1. **先读实际 `main` 源码、`package.json`、`docs/START_HERE.md`、`docs/ROADMAP.md`、`docs/PROJECT_STATE.md` 和相关版本规格**，确认没有重复开发或沿用已废止的规则。
2. **新功能、玩法/规则/经济/存档更改、大 UI 返工**：先在 `docs/` 创建或更新**版本化规格**，经 GitHub 提交可供后续对话检索后再开始功能代码；包含问题与目标、范围/非范围、受影响系统、玩家操作/反馈、规则和数据/迁移、风险、验收矩阵、未定事项；按 [FEATURE_SPEC_TEMPLATE](docs/FEATURE_SPEC_TEMPLATE.md)。
3. **小 Bug、纯兼容/文案/表现修正**：可在同一修复 PR 交一份简明修复/回归记录，无须单独开规格 PR；但**不能省略实际改动与测试记录**。**纯研究/规划/审计**：提交方法、证据、结论与后续优先级，不得标成游戏功能已实装。

### B. 完成后：每轮必须交付可验证的开发记录

每个改动 PR 必须在对应 `docs/` 规格末尾补上**实际实现与验收/交接**（或新增同版本 `*_IMPLEMENTATION.md` / `*_RESULTS.md`），最少写明：

- 本轮版本/基线、PR 或 commit 链接、目标与实际交付；主要改动文件和真实玩家可操作路径。
- **实装与原设计的差异、未完成项、已知问题、风险、存档/经济兼容性**（没有则明确写“无已知差异/问题”，不得默认省略）。
- **真实执行的**测试命令、通过/失败结果（数量与环境）；适用时记录移动 Chrome 320/375/390、离线包、Pages 发布结果，逐项区分“未执行/未验证”。旧轮测试数字不能冒充本轮结果。
- 玩家真机的视觉/手感/节奏验收需**单独标记“待玩家验收”或提供真实反馈**；CI 通过、PR 合并、Pages 发布绝不自动表示玩家已验收。
- 下一步明确任务/阻断项及责任边界；任何新的经济结论必须附样本、seed、方法和口径，不得将静态潜力或外生补给伪装成真实游玩收益。

### C. 三份主文档：每轮必复核、按变化同步

| 文档 | 何时必须实际更新 | 要求 |
| --- | --- | --- |
| [`docs/PROJECT_STATE.md`](docs/PROJECT_STATE.md) | **每次影响正式代码、可玩功能、规则、存档、构建或发布状态的迭代** | 在页首增量记录**实际已实现**、版本/commit、接口或迁移变化、验证边界；不把设计稿写成实装 |
| [`docs/ROADMAP.md`](docs/ROADMAP.md) | **每次任务状态、范围、优先级、依赖或下一步发生变化** | 将完成项移出活跃待办，更新开发中/待验收/候选/后置，保留历史可追溯链接；禁止出现相互矛盾的“当前待做” |
| [`docs/START_HERE.md`](docs/START_HERE.md) | **每次正式基线版本、最近关键决策、首次阅读顺序或下一张开发单变化** | 刷新简短交接入口和正确链接，保持轻量，不逐版堆日志；无实际入口变化可不改正文 |

**以上三份文档每次迭代都要核对。**如果某份文档经检查确实无需改，须在 PR 交付记录中列出“已复核，无需更新”及原因；不能默认为不检查。**代码迭代至少同步 `PROJECT_STATE.md` 和本轮版本交付记录**；新里程碑或任务完成必须同步 `ROADMAP.md`；正式版本/交接方向变化必须同步 `START_HERE.md`。纯文档迭代按其实际影响更新，不虚增游戏版本。

### D. GitHub 完成门槛（Definition of Done）

- [ ] 设计/修复记录已在仓库，且与最终实现一致
- [ ] 本轮改动、旧档/经济影响及实际测试结果已交付（失败或未测也如实列明）
- [ ] `PROJECT_STATE.md`、`ROADMAP.md`、`START_HERE.md` 均逐一核对；需改者已更新，无须改者已在交付记录说明原因
- [ ] PR 描述链接本轮规格、实际交付和测试证据；合并/发布/玩家验收状态分别写清
- [ ] 游戏开发 PR 完整 CI 已通过，已合入 main，目标 commit 的正式 Pages 部署成功；核对正式入口版本并提供可试玩链接（核验缺口如实列明）
- [ ] 提供下一轮明确入口，不能让下个开发代理要求玩家重新讲需求或从旧日志猜当前版本

**任一项缺失时，不得报告“本轮已完整交付”。**仅在真实执行阻塞或用户明确限定非发布范围时，允许报告未交付状态与具体阻塞；普通开发的中间状态不是交付，不得主动停在该节点或要求用户再次授权。玩家真机主观验收可在已发布后进行。除单独的纯文档修订外，交接文档应与功能/修复代码在**同一 PR 合并前**同步，必要时追加明确的发布状态补记；不要依赖聊天记录充当交接产物。


**v0.14.0-alpha.4 烤架内容闭环（2026-10-18，[PR #74](https://github.com/mastercook777/Oddpot-Kitchen/pull/74)）**：新内容先行规格 `docs/V0.14D_GRILL_CONTENT_INTEGRATION_SPEC.md` 已提交；中央炉矩形炭架、十道手工烤菜、购入后图鉴线索、真实客群点单/短对白、动态烤叉火焰以及集成断点审查见 `docs/V0.14D_INTEGRATION_AUDIT.md`。494 项 Node 与 15/15 PR Actions 通过，三尺寸截图人工复核；Pages/手机主观验收另核。本轮强制引导继续暂缓；以下旧“当前”仅历史。

**v0.14.0-alpha.1 全游戏 UI 第一轮（2026-10-16，[PR #71](https://github.com/mastercook777/Oddpot-Kitchen/pull/71)）**：首页至成长和常用抽屉已统一信息层级与游戏内视觉，481项 Node、14组 Actions、三手机宽度及离线通过。真实经济、订单与旧档保留；偏强制操作引导及经济多日复盘为后续切片。CI 截图缺中文字库，iPhone/Android 主观视觉待验收。以 [v0.14 规格](docs/V0.14_FULL_GAME_UI_SYSTEM_SPEC.md)、[状态](docs/PROJECT_STATE.md)、[路线图](docs/ROADMAP.md)接续；下方旧“当前”均为历史。

**当前 main · v0.13.0-alpha.9（2026-10-16，[PR #70](https://github.com/mastercook777/Oddpot-Kitchen/pull/70)已合并；Pages入口已显示alpha.9）**：第一天可跳过阶段引导、空店同源Canvas中的真实已雇员工待机闲聊、品质与菜谱专属招牌工艺的售价提升，均已实装。旧存档不自动补发教程，旧订单不重新计价；空店演出不生成经营交易。481/481 Node、13/13 PR GitHub Actions（含320/375/390手机Chrome与离线）通过。玩家iPhone/Android主观体验仍待验收。详情见 [v0.13-J](docs/V0.13J_HOME_VALUE_ONBOARDING_SPEC.md)。

**v0.13-H 新版生态探索（v0.13.0-alpha.7，[PR #68](https://github.com/mastercook777/Oddpot-Kitchen/pull/68)已合并 main；475/475 Node、12/12 GitHub Actions 成功）**：按游戏正式代码，出发前**不再选择目标食材**；原 selectedTarget 不再写入新游戏，老存档字段只作兼容。新图首段与分支强制节点必须读取真实 `getFieldBiome(zone).primary`，不是任意所选食材，`targetMode='ecology'` 与旧在途分开。玩家选采集/狩猎和各段地域生态；采集路线增加有确定生态权重的静态蔬菜/菌菇/根茎收益，狩猎路线增加真怪敌种及死亡掉落机会，二者没有无条件高收益保证。14个原区域现可进入，每次仍3段。前后80种子/每区4组合审计、475项Node和Chrome/离线列于 [v0.13-H量化结果](docs/V0.13H_ECOLOGY_SUPPLY_RESULTS.md)。不改6–10采购、稀有Boss、HP、货币、研发或餐厅结算，第三星/传送门仍未开发。以下 alpha.6 / v0.11 记录都是历史。

**v0.13-I Android Canvas 掉落显示兼容补丁（v0.13.0-alpha.8，[PR #69](https://github.com/mastercook777/Oddpot-Kitchen/pull/69)已合并 main）**：角色/环境绘制正常但 Android 报告地面掉落不可见，涉及原 16px 食材离屏Canvas->主Canvas drawImage 的潜在手机合成兼容。现用同源逐像素矩形直接画主 Canvas，全部12食材、拾取后自动消失。**没有实机证明的特定 Android GPU 根因；截图当时已经采集，不能据此认定未拾取的节点不可见**。不调整掉落数值/地图/存档/经济。需全CI及受影响安卓设备复测，详见 [v0.13-I](docs/V0.13I_ANDROID_LOOT_VISIBILITY_FIX.md)。

**当前交接入口**：[`docs/START_HERE.md`](docs/START_HERE.md)。**已实现状态权威**：[`docs/PROJECT_STATE.md`](docs/PROJECT_STATE.md)，以最新 `main` 源码和 `package.json` 核查；**未来方向**：[`docs/ROADMAP.md`](docs/ROADMAP.md)。

**最新实装（2026-10-15，v0.13.0-alpha.6）**：PR #66 已合入 main。最新市场按确定性 seed 从八种普通材料每日选四种，每款初始可买量 6–10 份；原探索来源普通材料采购仍加价、稀有 Boss/奇遇材料不进入商店；schema5 一次性升级旧 2–4 份上限，保留历史已购份数/单价，不能反复补货。星砂旅人和芽角鹿客图鉴正文/Canvas 像素头像已接原客群/人物系统，只有实际入座才登记为已遇见；六客群全部绘制同源。二星双夜评鉴、第四桌、第三厨位小炭、两名厨师跨炉调度均为**已实现**，不要误用下面 v0.12-A 时期“后续未开发”的旧结论。470/470 Node + 11/11 CI（含手机 Chrome/离线）成功，不代表 iPhone 主观验收和 Pages 线上发布。权威交接：[v0.13-F 审计](docs/V0.13F_MARKET_GUEST_DEX_AUDIT.md)、[PROJECT_STATE](docs/PROJECT_STATE.md)、[ROADMAP](docs/ROADMAP.md)。下一步优先看更大供货量对探索目标、日利润、营销和二星难度的真实经济影响，传送门/第三星仍未开发。

### 新功能必须「GitHub 设计稿先行」

1. **开始任何新内容开发前**，先检查已实现代码及原有 `docs/`，将确定的玩法、UI、经济、数据、验收和未定问题写入版本设计稿并提交到仓库，最好单独的 docs PR。**仅口头在聊天里规划不算交接完成。**
2. 只有设计稿和决策记录可读取以后，才进行正式代码功能实现；实现 PR 必须引用相应设计稿，完成后同步修改 `PROJECT_STATE` 和 `ROADMAP` 的真实状态。小型无行为变更的纯 bug 修复可以直接在修复 PR 留下精简记录。
3. 明确区分 **已实装、待确认、待开发、待真机验收**。GitHub Actions 通过 ≠ iPhone 真机验收；旧 GDD 和本文件下方“当前 v0.7.x”均为历史，不可覆盖最新代码事实。
4. 涉及正式美术资产时单独说明并按用户当次要求协调；不涉及正式美术资产的程序绘制、规则和 UI 优先直接开发，**无需默认转给 Codex**。
5. 产品定位：真实可成长的奇幻餐馆经营 × 料理研发 × 探索。需要真实客源、真实订单、真实金币、真实库存和用户可见的经营成果；禁止为延长游戏而机械堆难度或虚构销量。
6. UI：玩家希望界面克制，场景及人物自然体现奇幻，内部地区/桌位绰号**不要因为包装世界观而额外展示给玩家**；移动端小屏、摇杆、气泡避让、颜色对比度优先。
7. **当前正式推广（2026-10-14）**：用户已认可 E.1 并明确授权正式铺开，优先读 [`docs/V0.11_HYBRID_MAINLINE_ROLLOUT.md`](docs/V0.11_HYBRID_MAINLINE_ROLLOUT.md)。当前 alpha.7 代码已实现 E.1 环境 + E.2 非像素特效 + F1/F2/F3 八生态/十四 zoneId 重绘；E/F阶段保留原模拟/经济，G与B2行为按各自新规格实施；实体像素与原库存/经济账本保持。历史“只隔离/禁止合并”不再适用；正式接入应在测试/构建/截图回归通过后完成，不重复询问。原独立 E.1 页面保留基准。最新 [G修正](docs/V0.11G_BOSSES_NPC_INGREDIENTS.md) 包含像素Boss各三招、固定屏幕NPC与平滑感叹号、跨模块十食材同源；不增加Boss血量/单次伤害，存档schema4不变。手机帧率和整体主观视觉不冒填验收；2026-10-14 12:11用户验收alpha.5，当前[B2首批](docs/V0.11B2_ECOLOGY_ENCOUNTERS.md)生态怪群/绕障/参与上限已实现，待新节奏反馈；[C首批](docs/V0.11C_SPECIAL_ENCOUNTERS_AND_CUISINE.md)真实奇遇/两种材料/四道料理及经营闭环已实现，待新体验反馈；下一步D连续run与经济调优，v0.12/13经营候选按 ROADMAP。

7. **2026-10-14本轮H**：玩家要求先优化探索攻击/技能/打击感。先读[`docs/V0.11H_COMBAT_FEEL.md`](docs/V0.11H_COMBAT_FEEL.md)。alpha.8主体PR #49已合入且Pages部署通过；402项测试/构建、Canvas及真实Chrome三手机视口/模块及离线双指检查通过。快捷测试锅具高亮修正PR #50也已合入且三项CI通过，线上alpha.8版本/新模块HTTP200核验看H交付记录。普通怪连续轻击退/短顿挫、Boss只局部反冲；原伤害/CD/掉落/经济保持。**2026-10-14 16:50玩家明确授权：本项目无需逐次授权，直接推送并上线手机试玩，才能获得玩家反馈。后续不再重复询问发布授权。** iPhone主观手感/帧率不冒填；D经济调优后移。

8. **2026-10-14经营方向更新**：玩家认可alpha.8手感和探索整体内容丰富度，下一轮希望经营里程碑或异界开店。先读[经营方向讨论稿](docs/V0.12_RESTAURANT_GROWTH_DIRECTION.md)：建议首星真实评鉴、第四桌扩建资格和一类新客；第三厨位/新员工分期；异界开店先一处完整闭环。讨论稿不等于玩家已确认首批范围，也不等于已开发。D经济复盘仍未实施；专项iPhone帧率及C价格未单独验收。正式功能规格先入仓，然后按玩家已给出的直接发布授权实现手机试玩。

9. **2026-10-14 v0.12-A**：玩家已确认星章先行、每扇传送门独立章节且满星挑战下一门。[首星规格/实现](docs/V0.12A_FIRST_STAR_SPEC.md)为当前权威：alpha.1 已发布首星真实营业评鉴、失败复试、星砂旅人、付费第四桌与八席；410项测试、Chrome短屏、离线包、Pages线上核查通过。iPhone 玩家经营体验仍待反馈；后续星章、第三厨位、员工及传送门未开发。第8条“未确认、未开发”是旧讨论状态，以本条为准。

---

## v0.14-B 烤架/烤叉内容（2026-10-17，PR #72）

玩家明确暂缓强制引导，继续路线图内容。权威规格为 `docs/V0.14B_GRILL_AND_FORK_SLICE.md`：二星＋中央厨位购买组合；烤架限中央物理工位、三道手工菜、双面火候与真实订单；烤叉是买后新探索的第三武器。485 项 Node 和 15 组 PR Actions 已通过，含三尺寸手机 Chrome 与离线。Pages 以实际部署记录确认；真机手感由玩家验收。

---

## 以下为历史开发记录，段落中的“当前版本”只在其写作当时有效

## v0.7.8 角色化闲聊、负面反馈、员工对白与日报标题修复（2026-10-12）

- 权威交接：`docs/V0.7.8_CHARACTER_BANTER_AND_REPORT_FIX.md`。已落地 `src/diner_ambience_v077.js` 对四种真实客群（冒险者/家庭/街坊/评论家）按看菜单、点餐、制作、上菜、用餐、催单/愤怒离场、缺料与菜单不符分类的丰富短对白。文字来源 `order.id+segment+state` 的稳定选择；**不许每帧随机换句**。
- `src/engine.js` 保存 `rejectReason`（食材不足/菜单不匹配）及真实 `missingIngredients`、`leftReason`（等待超时/做菜失败/营业结束）与 `carriedAt`，仅作表现证据，不改变真实顾客/交易规则。缺料说真实 ING.name，例如「火椒都没了？」；耐心快耗尽先催单再离场，不允许都演成菜单不合适。
- **关键 renderer**：原本离场顾客处于 `a.walk===true` 而看不到气泡；`src/scenes_v04.js` 已允许 `left/rejected` 行走 NPC 附带短暂抱怨和不满动作。气泡锚定真实人物，同桌最多一条、全场最多两条，低优先级员工短对话让位给负面顾客/实际点评，无额外 HTML 弹窗、摇杆命中层或放大人物。
- 阿火/小芽仅在真实员工雇佣、厨房工单/出餐/送菜及少量间歇对话时发言；同一时间最多一位员工讲话，防刷屏。
- 日结 UI 标题 bug：`src/app.js` 报表标题由 DIV 改语义化 `<h2 class="report-header">`；`src/diner_polish_v078.css` 将 `.stage.report>.report-scene` 改为顶部起始、内部可滚、标题安全换行且无畸形盒子。修复后不要恢复 `justify-content:center/space-evenly` 导致矮屏标题被裁切。
- **版本**：当前 v0.7.8。对齐游戏内、设置、浏览器 title、`package.json`、`index.html` Safari script 缓存键及 `standalone.html`，并在 `scripts/build-standalone.py` 持续包含新 report CSS。
- 回归：`tests/v078_living_diner.test.js` 及旧 v075/v076/v077 tests；自动测试绿灯不替代 iPhone 真机关于气泡重叠、餐厅走位、日报长列表顶部显示的验收。

## v0.7.7 顾客对话与餐厅环境氛围（2026-10-12）

- 权威交接：`docs/V0.7.7_LIVING_DINER_AMBIENCE.md`。用户确认 v0.7.6 移动经营方向变得更有趣，但希望恢复 v0.7.5 全 Canvas 重绘时丢失的顾客对话气泡。当前代码 **已经接回新餐厅渲染器**，旧版自动经营代码不动。
- `src/diner_ambience_v077.js`：纯函数 `diningSpeechCue/selectDiningSpeech` 依据真实 `order.status/recipeId/patience/reviewText` 产生点单、等菜、出锅、送餐、吃饭、真实评价等短句。最多每桌一条、全厅两条，自动过期、长句限两行，无随机持久状态/金币/耐心改变。
- `src/scenes_v04.js` 在 `drawRestaurantV075` 内将短气泡绘制在同一 Canvas 中，不创建 DOM/触控命中层。气泡限制在左右餐桌半区，只为停止移动的 NPC 显示，且说话时隐藏重复头顶订单 emoji；**不遮挡移动、厨位或出餐台操作**。用餐桌面真实盘子、短暂亮光、微吃饭动作增加生活气息。
- 不得恢复过去的大段常驻浮层或让 NPC 气泡代替必要经营信息；人物保持正常的 `DINER_ACTOR_SCALE=1.13`。
- 正式版本 `v0.7.7`：项目/游戏内/设置/网页标题，`index.html` app.js 查询和 `src/app.js` scenes_v04.js 查询，离线打包（`scripts/build-standalone.py` 和 `standalone.html`）一致。回归：`tests/v077_diner_ambience.test.js`。真机屏幕/视觉体验尚待验收。

## v0.7.6 正式开店前首屏改版（2026-10-12）

- 完整交接：`docs/V0.7.6_FORECAST_HOME_IMPLEMENTATION.md`。新版开店前 `forecast()` 输出**唯一今日目标卡 → 无浮层餐厅预览 → 三个轻量入口（仓库/便当/图鉴） → 唯一主按钮出门取材**。
- `shell()` 在 forecast 不再输出底部旧 `dock` 和全屏提示 `toast`；`hud()` 在 forecast 顶部只显示店名、金币、声望、设置、轮次和阶段，不把长期图鉴进度/大版本号放进主视觉。设置中有实际版本号，其他阶段仍可显示版本。
- 主页餐厅使用已经存在的 `drawRestaurantV075` Canvas；不得重新加回旧 `scene-float top/bottom` 大卡，也不得在锅/桌上覆盖长教学文案。CSS 以 `src/forecast_home_v076.css` 为权威，注意 iPhone safe-area 和 `max-height:575px`。
- 开店前主按钮仍是 `to-field`，不要因库存等状态擅自绕开现有探索→研发→菜单流程。仓库/便当/图鉴入口全部沿用真实旧 `data-act`。
- **版本同步硬性要求：** 现行为 `0.7.6`；修改时必须同时更新 `package.json`、`index.html` 的浏览器标题和 app.js 缓存查询、`src/app.js` 的游戏内/设置版本、`scripts/build-standalone.py` 和 `standalone.html`。用户曾反馈看见旧版本号，不能只换文字而忘记 Safari JS 缓存键。
- 自动回归 `tests/v076_forecast_home.test.js`。CSS 与 DOM 的通过不等于真实 iPhone Safari 截图通过，需要玩家手动验收。

## v0.7.5 主线经营体验重构已提交（2026-10-11）

- 最新实现交接：docs/V0.7.5_MAINLINE_IMPLEMENTATION.md。此前 v0.7.4 被用户拒收，新 v0.7.5 是对应的重绘/简化版，**仍须真机玩家体验验收**；下方较旧段落仅保留历史，不应据此恢复原交互。
- 角色、桌椅、厨房灶台和交互点必须共用 src/restaurant_scene_v075.js 中 DINER_FLOOR；src/walkable_restaurant_v07.js 仅为兼容适配器。src/scenes_v04.js 统一绘制新移动经营 Canvas 场景，不能再叠加旧 DOM 锅、固定主厨或透明桌位按钮。
- 新版经营 UI 在 src/app.js 的 service()，旧 serviceLegacy() 只服务旧存档兼容。新 UI **没有**“选择顾客 / 优先出餐 / 经营事件 / 继续迎客”底部按钮。事件自动出现并一次有效选择后直接 resumeBreak()；点击开门直接开始。
- 主角、阿火、小芽与顾客必须使用相同 DINER_ACTOR_SCALE=1.13；人物工作状态仅图标。人物沿真实通道连续移动；取盘和上菜须有短暂读条，不能立即瞬移订单。
- 仅 src/engine.js 管理真实 orderId、顾客耐心、制作进度和唯一 sale-orderId 事务。新营业由 RAF 单时钟驱动移动、交互与整数生产 tick；不得恢复旧 750ms 模拟时钟驱动新移动经营。
- **游戏内版本号必须与浏览器标题/package 一致**，当前 v0.7.5；变动时记得调整 index.html 的 app.js 缓存参数，避免发布代码但用户仍加载旧脚本。
- 回归测试包含 tests/v075_restaurant_refactor.test.js；仍需 iPhone 真机测试单人首日晚餐、员工路径、双人桌、事件流程、存档以及 320×568 小屏。
## v0.7.4 经营升级验收不通过；以 v0.7.5 重构审查为准（2026-10-11）

- **最高优先级：** `docs/V0.7.5_RESTAURANT_REDESIGN_AUDIT_v0.1.md`（用户明确拒收正式 v0.7.4）；已合并到代码不等于体验通过。禁止继续在旧选顾客/优先级/波次三按钮底栏上打零散补丁。
- **必须整体重做：** 正式餐厅实体厨房/通道/柜台/桌位的单一布局与可走动场景；新营业专属 UI（移除旧顾客选择、订单优先级、金币招待和大底栏）；波次事件自动出现、点击一次有效选择后自动恢复营业，不再让玩家点“继续”。
- **已确认代码缺陷：** `tableSeatState()` 漏掉 `pickup/carried/delivering` 等新阶段；`src/app.js` 750ms 推进 1 模拟秒，而 `walkServiceHero()` 吃 RAF 现实秒；正式主线取盘和上菜没有实验版短动作时间，员工与主角路径/反馈未统一；旧 DOM 厨房/桌位与 Canvas 双层绘制、透明 hit-map 冲突。
- **保持硬性约束：** 主角/员工/顾客 1.13 同尺度，不可放大主角；所有角色真实通道连续移动、不会瞬移或穿家具；主角工作状态 indicator **只图标不带文字**。正常工作自动且零精力，只有玩家主动点技能才扣精力；同一真实订单只发生一次送达/销售。
- 重构应先在独立可玩场景/分支完成视觉和操作整合再一次性切正式 SERVICE，验收覆盖 320×568/375×667/390×844、四种员工配置、事件一次选择、双人桌、订单取消/收入/存档。现有单元测试绿灯**不足以证明 UI/体验通过**。
- 历史 `docs/V0.7.4_MAINLINE_WALKABLE_MERGE.md` 只可用作上一轮代码记录，其中「已合并」不代表「已验收」。

## v0.7.4 可移动经营已经合并正式主线（2026-10-11）

- **权威交接：** `docs/V0.7.4_MAINLINE_WALKABLE_MERGE.md`。与本文件较早的“v0.7 仅 Lab、未进入正式经营”描述不同，当前 `src/app.js` 新开业实际调用 `createService(game,{walkable:true})`，移动餐馆已进主线。旧存档如果正在进行一场 `walkable:false` 的营业，当前场保持旧规则，直到下一次新开业再切换。
- **人物一致比例：** 主厨、阿火、小芽、顾客都沿用 `DINER_ACTOR_SCALE=1.13` 与 `pixelActor`。切勿再次额外放大主厨，或绘制旧固定主厨和新移动主厨两个人；工作状态头顶 indicator **仅小图标，不附带状态文字**。
- **无瞬移：** `src/walkable_restaurant_v07.js` 负责世界坐标移动、桌椅/柜台碰撞、小芽 `PASS→通道→桌位→PASS` 串行送餐；地图现有 `drawDiner` 自带 translate/scale，不能把 CSS 屏幕坐标直接混入 Canvas 世界坐标。主角复用探索 `joystickVector`。
- **账本唯一：** `src/engine.js` 负责真实厨房订单、备菜、加工原料、`pickup→carried/delivering→flying→eating` 交付。手动上菜和小芽自动送菜不能同时为同一 `orderId` 记收入；通过旧 `sale-orderId` 一次性记入。新 walkable 模式不绘制空中抛盘。
- **精力按玩家意愿：** 正常站厨位做菜/移动/拿盘/上菜零精力，只有主动点击临时图标技能才会扣。端盘不分身做菜，无人负责的厨位停火，阿火只照看指定厨位。
- 正式 H5 入口 `index.html`、可离线 `standalone.html`、生成脚本 `scripts/build-standalone.py` 均已加入新模块。测试 `tests/v074_mainline_walkable.test.js`，此外旧 `v07/v072/v073` Lab 为纯对照，不再是正式实现的唯一来源。
- 仍需要玩家真机验收人流、帧率/触摸和首日经济节奏；主厨工作餐新 Buff 和装备未实施。

## v0.7.3 精力系统玩家自主权（2026-10-11，独立 Lab 已实装）

- 现行 v0.7.3 独立实验 `experiments/v07-walkable-diner-lab.html`：**站着普通煮菜、移动、取盘和上菜全部自动且 0 精力**。旧 v0.7/v0.7.2 靠近厨位 0.6s 自动消耗 2 精力加速、靠近桌位自动消耗 1 精力安抚的规则 **已撤销**。
- 真正消耗精力的动作必须由玩家明确点击仅在条件合适时出现的 `#special` 情境按钮：`serviceSpecialAction` 只读判断，`activateServiceSpecial` 在点击时重新验证并一次性扣精力。厨位全力加速（2 精力、该单 -2s）；顾客剩余耐心 ≤12s 时紧急安抚（1 精力、+4s）。端盘状态不允许释放额外技能。
- 恢复机制：工作/端菜时 12 秒恢复 1 精力；空闲时 7 秒恢复 1；上限 6，暂停不恢复，0 精力也能正常经营。当前只是实验数值，未同步 `src/engine.js` 正式主线。
- 设计与测试：`docs/V0.7.3_EXPLICIT_STAMINA_ACTIONS.md`、`tests/v073_stamina_intent.test.js`，原 v07/v072 测试也已更新。今后**绝不可**靠站立持续时间推断玩家愿意消耗精力，避免玩家想正常烹饪却被迫“全力”。

## v0.7.2 独立餐厅实验：取餐、上菜优先、安抚救场（2026-10-11）

- 正式经营主线 `src/engine.js` **未被 v0.7.2 实验改动**。只改了 `experiments/v07-service-lab-engine.js` 与 `experiments/v07-walkable-diner-lab.html`；设计细节：[v0.7.2 上菜和安抚双功能](docs/V0.7.2_SERVING_AND_COMFORT_DUAL_INTERACTION.md)。
- 真实动线：厨位做熟菜 → 出餐台 `PASS` 出盘 → 玩家靠近出餐台 0.38s 自动拿起**一个**盘子 → 靠近**正确餐桌** 0.50s 自动上菜；端着别桌的菜不能给错桌服务，也不能同时在另一口锅干活。
- **餐桌区有两种功能且明确优先级：携正确餐盘时上菜，不携盘且订单等待时安抚（+4s 耐心、精力 -1、每订单一次）**。取餐/上菜/日常煮菜不消耗精力，额外厨位加速才消耗精力。单人离开无人看管的厨房会停工。
- 无跑堂小芽时，已出锅料理长时间未被玩家领取，客人约 8s 后自取兜底；雇小芽可约 1.25s 自动送达。同一 `orderId` 只有一次成功交付，主厨抢先端走后小芽不再重复配送；客人离开会取消主厨手中的过期餐盘。
- 屏幕显示唯一的主角与手上餐盘图标，出餐台显示真正已做好等待送达的盘子；独立 Lab 固定客流、无真实金币/存档。回归：`tests/v072_serving_lab.test.js`（还检查可玩 HTML module 语法）。
- 正式接入时必须从现有飞盘落桌/收入账本迁移到明确的交付状态机，**不可同时存在自动落桌和手动落桌两次记钱**。原 `src/scenes_v04.js` 固定厨师也要替换为同一移动角色，避免视觉重影。

## v0.7 服务实验与单人值守设计（2026-10-11，尚未改正式餐馆）

- 已提交 `experiments/v07-walkable-diner-lab.html` 和纯逻辑 `experiments/v07-service-lab-engine.js`。使用与野外探索相同的 `src/controls_v041.js` 动态摇杆计算和 `src/pixels_v041.js` 角色资源，移动到真实厨位/餐桌附近停留 0.6 秒自动交互。对照四种配置：仅主角、阿火、小芽、全员。
- **重要变更：** 单人开店时主角必须实际值守厨位才做饭；离开后厨去安抚餐桌时，无员工负责的厨位没有“幽灵做菜”。阿火自动料理左锅（右锅只有实验性的缓慢余温），小芽负责前厅等待/上菜效率。这让招聘带来岗位卸载而非单纯数值 Buff。
- 当前实验采用固定同批 8 单的简化客流，**没有连接正式金币、真实订单账本、员工购买、存档或正式厨房引擎**。不要误以为 v0.7-A 已发布到正式营业。回归测试：`tests/v07_walkable_lab.test.js`。
- 最新设计权威文档：`docs/V0.7.1_STAFFING_AND_SOLO_OPERATION.md`。旧 `docs/V0.7_WALKABLE_RESTAURANT_DESIGN_v0.1.md` 中“即使只有主角也全自动两锅”的假设已废止。
- 将来接正式主线时，`src/engine.js tick()` 应成为唯一订单进度/扣款权威；现有 `src/scenes_v04.js paintDinerStaff` 旧固定主厨必须替换成移动主角，不能绘制双主角；注意既有餐厅 Canvas 的 translate/scale 与碰撞坐标对齐；旧存档不能无提示地从全自动切成无员工即停工。
- 主厨工作餐强化和装备保持后续阶段，不要将标签做成全菜通用收益；真正效果须有菜谱×工艺配对。手机 Safari 真机移动/帧率/安全区需要人工验收。

## v0.6.3-C 正式研发四动作动效已实装 / v0.7 可移动餐馆仅设计（2026-10-11）

- 炒锅翻炒、颠勺；深锅轻搅、收汁，已在 `src/cook_motion_v063.js` 和 `src/app.js` 使用「**同一真实食材元素 × 模拟时钟确定性运动**」实现，不要通过复制 emoji/DOM 贴图或 CSS transform 动画叠加重影；详见 `docs/V0.6.3C_COOK_ANIMATION_HANDOFF.md`。
- `src/cooking_v063.css` 只保留锅体、汤水、水纹、光效等常驻层。动作反馈不修改真实料理品质、经济收益或订单规则。
- 下一阶段可移动主厨与 active-idle 经营 **尚未开发**；仅有 `docs/V0.7_WALKABLE_RESTAURANT_DESIGN_v0.1.md` 草案。核心约束是不移动仍可自动营业；优先围绕现有两厨位、两张桌子设计四个近身自动互动点，主角体力与料理强化/装备后置，维持现有顾客、工时、库存与账本唯一结算。
- 新动效覆盖 `tests/v063c_motion.test.js`，正式/离线 H5 均须包含 motion helper；手机 Safari 真机仍待人工试玩。

## v0.6.3-B 已实施：菜谱工艺→经营/员工/探索 + 研发结算（2026-10-11）

- 正式主线开发文件与已通过自动测试详见 `docs/V0.6.3B_FULL_LOOP_AND_RESEARCH_RECEIPT.md`。**后续勿再声称工艺只收藏不生效**；已研发工艺会通过 `recipeCraftSnapshot` 确实改变顾客适配、具体菜工时、菜价、真实消耗的原料及品质，但**仅对匹配的菜谱×工艺配对**生效，通用词条不拥有 Universal Buff。
- 顾客通过 `selectArrivalDish` 锁定 `order.craft` 快照，销售仍落桌后 `sale-orderId` 一次性入账，评价滞后；中途换菜单/选工艺不改既有订单。预制食物另存 `prepVariants` 快照，不能将不同工艺的预制菜变成订单中的新工艺。
- 阿火/小芽根据所选菜品工艺真实投喂扣料，只有专属 `crewSpecific` 配对才有额外收益，仍保留帮厨省时≤4s、跑堂耐心≤12s 旧上限。
- 每日 forecast（或还没进入探索时的 field）可以通过已解锁特色菜制作一份便当，`bento` 扣料事务每日一次；`field_v04.js` 负责一次性采集加量、条件减伤和危险路线小幅加速，受原背包容量与 `settleField` 唯一入仓约束。非所有菜都有专属便当。
- 起锅后专属 `researchReceipt` 全屏结算页，呈现菜名/失败原因、真实投料和动作事件、品质/工艺适配、营业/员工/探索用途、所耗材料；点击返回研发/再试/图鉴/去上架。
- 兼容老存档 `oddpot-prototype-v04` 的数值品质字段及 `legacy` 标准工艺。继续跑 `npm test`（含 Vite 实际构建、离线脚本和 `tests/v063b_chain.test.js`），涉及 UI/手势需真机 Safari 验收。

## v0.6.3-A 已实施（2026-10-11）：连续实时烹饪 + 料理工艺图鉴

- 主线 `index.html` 已改用 `src/cooking_v063.js` 的自由下料实时研发，而不是 3×3/三拍热量研发；后者保留是为了旧存档及旧测试兼容，不应重新将它接回研发 UI。
- `src/data.js` 保留原先 12 道菜的 recipeId 并扩展 168 种厨具×组合签名（167 个唯一菜 ID，`chili_meat` 含替代食材）；人工配置 18 道重点菜见 `src/recipe_profiles_v063.js`。通用组合兜底有菜名，不代表 168 道人工平衡完成。
- 玩法：开火前只选 2–3 种食材及炒锅/深锅，玩家实时亲手投料；炒锅翻炒/颠勺，深锅轻搅/收汁；夹生/漏料/严重焦糊失败且扣材料，成功建立工艺版本。
- `s.recipeVariants` 与 `s.activeVariantIds` 通过 `ensureRecipeVariants` 做非破坏式老存档迁移。`s.recipes` 仍是旧经营依赖的数字品质，保存键 `oddpot-prototype-v04`、版本 4 不变。
- **v0.6.3-A 仅工艺识别/收藏，不对营业修改售价、生产时间、顾客适配、员工餐或探索便当。** 将来这几类收益由具体 `recipeId×variant.style` 配对决定，严禁 Universal「爆炒-1秒／收汁+2金币」规则。
- 重要债务：`chili_meat` 研究可用牛肉或鸡肉，但旧营业原料表仍可能固定扣鸡肉；v0.6.3-B 必须在订单快照/生产扣料中使用变体真实 `ingredientIds`。
- 同步更新 `standalone.html` 和 `scripts/build-standalone.py`；验证 `npm test` 会运行实际 Vite 构建及离线 H5 语法检查。视觉画面要在真实 iPhone 上人工验收。
- 交接文档：`docs/V0.6.3A_MAINLINE_IMPLEMENTATION.md`；配对方案：`docs/V0.6.3A_RECIPE_TECHNIQUE_MATRIX_v0.1.md`；后续设计：`docs/V0.6.3_RECIPE_VARIANTS_CLOSED_LOOP_PROPOSAL.md`。

## v0.5A 最新实现边界
- 双物理厨位的字段位于 `s.kitchen.slots[0/1]`（类型 WOK/POT，等级 1/2）；`s.service.stations.WOK/POT` 仍作为**左/右物理槽的历史键**，不要把键名当成当前锅具类型。
- 调度需调用 `kitchenHasMenuCoverage`、`stationDuration`、`ensureKitchen`，不得绕开库存账本、波次或双工位互斥。
- 旧 `upgrade` 布尔值升级映射左厨位 Lv2；不可重复给原升级扣款。
- 任何变更先跑 `npm test`，特别是 `tests/v05a.test.js` 与旧版 51 项。

# Oddpot Kitchen — Agent / Codex instructions

## Goal and source precedence
The current executable prototype is **v0.4.4**. Read `docs/GDD_v0.4.2_PLAYABLE.md` first, then `docs/GDD_v0.4_PLAYABLE.md` and `docs/GDD_v0.3_PROTOTYPE.md` for changes explicitly authorized by the player; then read `docs/SOURCES.md` for the original v0.2 GDD and Codex handoff. v0.3 experiments override the *number of ingredients/recipes* and *default manual cooking in the restaurant*, not the original accounting / challenge invariants.

## Do not destroy the working prototype
- The `prototype/v0.2-baseline` branch preserves the previous approach.
- Do not copy recipes from older superseded GDDs unless new v0.3 rules explicitly permit them.
- Main game is served by `index.html` and JS/CSS from `src/`; `standalone.html` is generated by `python3 scripts/build-standalone.py`.
- The main game must fit **one mobile viewport without page scrolling**; sheets may scroll internally.
- Only `src/engine.js` may mutate economic state, reservations, order state or permanent progress; the UI sends player actions and renders results.

## Non-negotiable invariants
1. Materials are acquired into the bag while exploring; only `settleField()` books them into persistent inventory, with one transaction ID per day.
2. A cooking experiment consumes genuine ingredients, including failures. Standard dishes also consume them when service jobs really start.
3. Restaurant uses WOK serial and POT serial, but the two types run in parallel. No auto-cooked recipe unless discovered.
4. One customer order is settled once. Guests who leave do not generate sales. Hospitality costs 5 coins once per service and separately affects patience.
5. Manual cooking never creates zero-time work. For v0.3, avoid requiring manual cooking in regular service altogether.
6. Day 3 boss replaces evening service, not doubles it. Reward can be claimed once.
7. Saved inventory, recipes and permanent upgrades persist between cycles, while temporary events re-roll deterministically.
8. Reset and mobile Safari backgrounding must not silently duplicate rewards.

## Iteration workflow
- `npm test` before committing. Add targeted tests to `tests/` for any change to cooking, economy, exploration or time.
- For visual fixes, inspect on representative 390×844 and 375×667 viewports; check 320×568 small phone where practical.
- Test at least one path from ingredient pickup → new recipe → menu selection → completed restaurant service → report. Avoid menu-only static demonstrations.
- Preserve test evidence and note deviations from the design contract in docs.


## v0.4 boundaries (2026-10-09)
- See `docs/GDD_v0.4_PLAYABLE.md` for explicitly delivered behaviors and caveats.
- Do NOT replace lightweight real-time exploration with tile clicking or pretend static hazard squares are enemy AI.
- Do NOT pick all tonight's menu items before guests arrive: actual arrivals determine recipes, so intermission swaps matter.
- Service event / swap / emergency prep is a mutually exclusive intermission decision; no double transactions.
- Preserve keyboard accessibility and touch joystick, save-before-background, and no scrollable body on iPhone.
- Canvas is presentation, while engine owns deterministic settlement, cost and stock.
- v0.4 remains subject to user validation, avoid claiming full Kairosoft-style simulation.

## v0.4.2 input and graphics

- `src/controls_v041.js`: single source for analog dead-zone and radius mapping. Do not reintroduce fixed bottom-left controls.
- `src/pixels_v041.js`: reusable low-resolution original sprite primitives; scene animations only read authoritative engine combat/order flags.
- `src/field_v04.js`: preserve deterministic damage/reward events; visual timers cannot grant loot or alter economics.
- Mobile controls must preserve secondary-touch skill use and `touch-action: none` on the playfield.
- Rebuild `standalone.html` using `python scripts/build-standalone.py` after source edits.

## v0.4.2 rules

- Two distinct source maps with safe/risk variants; do not merge into static tile-path clicking.
- Backpack permanently upgrades 6→7→8 at real gold cost; full bags can discard expedition-only stacks, never persistent restaurant ingredients.
- Intermission/service animation progress must be derived from authoritative `service.time` and frozen when paused. Never use `clock % 1` to restart enter/serve effects.
- Prep panel must remain clickable above the diner canvas/hitmap; verify all three dishes and the open-restaurant button on 390×844, 375×667, and 320×568.
- Keep the zoomed-out restaurant and compact labels; customers, not UI overlays, are the scene focus.

## v0.4.3 mobile UX invariants

- Keep stage, toast, and dock in a fixed viewport; do not reintroduce document-body scrolling or overlapping fixed coordinate cards for route selection.
- In `src/mobile_ux_043.css`, prefer at least 12px secondary copy, 14px primary list labels, 44px decision tap targets, distinct selected states and high contrast.
- Test short phone 320×568 as well as 375×667 and 390×844. The three menu slots, kitchen split, and synergy need to remain visible, not clipped behind the toast.
- Intermission four decisions must stay usable without tiny squeezed labels. Event cards must expose **all** options on short screens (or have clearly usable internal scrolling).
- Keep scroll position for horizontal ingredient chips and long recipe/library sheets across `render()` state updates.
- `src/mobile_ux_043.css` is part of the production layout: both `index.html` and `scripts/build-standalone.py` must include it.
- This release is UX-only: retain existing v0.4 saves and engine settlement behavior.

## v0.4.4 HUD rules

- `src/hud_044.css` is required in `index.html` and standalone build. No permanent exposition banners on live field or restaurant.
- Forest HUD should only surface HP / bag count / elapsed time; active skillet skill lives bottom-right of the **scene**, joystick stays floating where touched.
- Second finger presses must work during the first finger's floating movement; use pointerdown, not synthetic click alone. Preserve stick visual after app render updates.
- Restaurant HTML overlay only annotates interactive pots and seats; guest graphics, actual work and serving should stay unobstructed. Don't re-add event text across tables or the chef.
- Short-lived HUD notifications must never mutate economy or timers; restaurant animations stay frozen on pause.
- Check all 3 viewport sizes and click both kitchen and table targets after every HUD change.

## v0.5B crew rules
- Staff are optional: one helper and one waiter at most; hire once, persist across days. Keep their pixel actors connected to service state.
- Feed each role only one unlocked standard recipe per day; consume shared inventory through a unique ledger transaction. Save per-day meal buffs and cap familiarity.
- Snapshot the active crew at service creation. Helper modifies duration of the selected physical kitchen position, waiter modifies customer patience on actual arrival.
- Report real helper seconds / waiter patience changes, subtract staff-meal ingredient costs exactly once; do not duplicate a sale or touch third-day challenge payout.
- Keep SAVE_KEY/version-4 compatibility; migrate active v0.5A service gracefully. Run all Node tests and mobile 320px/375px/390px smoke checks after changes.

## v0.5C 约束
- Two fixed physical tables, each with two real seat indices (0,1). No two active orders may share `(tableId,seatId)`.
- Scene actor scale must stay unified; waiters move along aisles and chef throw is event-driven, not clock modulo.
- No displayed plated food before `plateFlight(simTime,servedAt).landed`.
- Crowd plan, daily goal and each break event are deterministic from seed, cycle, day, reputation, saved with service state and not rerolled per UI render.
- Daily goal reputation reward is idempotent. The per-order revenue/ingredient ledger remains authoritative.
- Manual cooking research behavior is intentionally not redesigned here; reserve its gameplay redesign for v0.6.

## v0.5D 经营状态一致性
- 角色离席/跑堂动画由 service 时间和事件派生，不得以 modulo 或最新到店事件直接改变角色位置。
- 顾客已 served 后仍占座至离席动画结束；实际出餐收入只在 engine 结算。
- `serviceSupplyStatus` 只读共享库存、预制、排队订单，缺料警示不能自行扣料或改变订单。
- 经营主题选择不能使用 `rand(key)%5`（LCG 低位与模5互相抵消）；修改后需多 seed 测试五种主题及各自客流规则。


## v0.5E 客户行为不可破坏的约束
顾客的完整有序链：waiting → entering → ordering → queued → cooking → flying → eating → review → served/离店；缺料/超时直接 rejected/left。必须保留事务幂等：落桌才 sale、吃完才 reviewed、同订单只结算一次；只有已落座顾客可以点单；暂停时所有行为使用营业模拟时间。透明两座位点击热区是允许的，但不允许恢复四个可见座位方块。先运行 `npm test` 再提交。
