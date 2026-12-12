# Oddpot Kitchen · 现行开发规范（DEVOPS-03）
唯一现行流程，覆盖旧 DEVOPS 记录及旧候选中的流程措辞；玩家当次明确限定范围优先。先读 [START_HERE](docs/START_HERE.md)，按需读 [PROJECT_STATE](docs/PROJECT_STATE.md)、[ROADMAP](docs/ROADMAP.md)、本任务规格和真实代码，不逐轮重读所有历史。

本地开发、低成本验证与 Codex / GPT 续接见 [开发与交接流程](docs/CODEX_GPT_WORKFLOW.md)。
**Narrative First（永久）：** 玩家可感知的新玩法、能力、角色或解锁必须以符合世界观的剧情/互动引出；列触发、动机、对白、解锁、首次真实操作与反馈、跳过/续读/旧档处理。入口与真实资格一致，纯工程修复例外。Scene First：场景优先、按需配置、渐进开放。美术先读 [Art Pipeline 2.0](docs/art/README.md)，按2D/3D/技术美术分类及公共资产清单，世界观见 [Narrative Bible](docs/NARRATIVE_BIBLE.md)。
## 1. 授权与分级
玩家确认范围或要求落地/继续/优化/修复，即授权该范围设计、实装、测试、修复、合并、部署、验收；不逐阶段确认。重大产品方向/核心玩法重构、不可逆存档或不能自行解决的实质风险才需确认。纯文档/规划、明确实验或暂不发布按玩家限制。
- **L0 文档**：仅非运行时普通 Markdown（根 AGENTS/README/CHANGELOG、docs/ 下非隐藏 .md）；实际 Git 差异自动判别，未知、源码/资源/测试/脚本/CI/配置混合或模式异常、不可读 Markdown 或 Jekyll front matter 一律 full。简明规格/记录→文档检查→受保护 main PR 原生 squash Auto-merge→确认 Gate 成功且实际合并。无游戏版本变化、不要求游戏公网验收；Pages 默认分支部署可能仍触发，不能声称禁止。不得通过标题/标签、文件伪装、路径忽略绕 required check。
- **L1 候选开发**：同一用户授权的可玩目标/版本批次，按 A/B/C 等子任务在同一 dev 分支提交，运行必要针对性测试与构建；重大改动先提交版本化规格（[模板](docs/FEATURE_SPEC_TEMPLATE.md)），小修用简明记录。可以连续完成多个任务，不逐个开发布 PR、不逐个升版本、不反复同步三主文档。必要时使用 [候选专项 workflow](.github/workflows/candidate-ci.yml) 手动选择 profile 或把候选 SHA 快进到 checkpoint/<profile>/<batch> 分支（rules/ui/3d/field/management/cooking）；只在有意义检查点触发，不每次推 dev 分支都跑。共享模型/核心逻辑等扩大检查范围。候选不是交付，不能作为结束已授权游戏发布的理由。玩家需中间试玩则该阶段单独 L2。
- **L2 正式发布**：同一批次达到可玩目标即同步版本/缓存/离线包及文档，创建完整 PR 并启用原生 squash Auto-merge；PR/main 均 full（Core + 原19专项 + 分类 + Release Gate），原命令与严格成功断言全部保留。CI 失败主动读失败日志、修复后重跑；同 head 仅基础设施异常才整次重跑，不混用 attempt/跳过/取消证据。实际候选合并树与 squash main 一致、main CI、同 SHA Pages、published-release 真实浏览器及文件指纹成功才是游戏交付。给正式链接、准确版本、证据及验收重点。主观真机体验单列，不冒称已验收。工程/CI 配置变更亦 full；无游戏版本变化时不虚构新玩法。
## 2. 会话与安全
- 在当前会话持续完成授权批次，优先有用开发/测试；减少密集重复查询，只查总体状态，失败再查 job/log。禁止 ChatGPT 定时轮询接力、承诺无工具支持的后台工作、以 PR/CI/排队/主动结束当作交付或系统限制。GitHub 原生 Auto-merge、Actions 事件触发和同 SHA 验收是既有机制。真实权限/服务/执行环境/不可解决冲突才可报告阻塞：写明具体错误、head/PR/run、缺项及恢复位置；下一次按同一 PR 接续，不重复授权。
- 不直推受保护 main、不放松保护、不自动 token 直推、不删除有效测试、不引入无授权外部 PR。固定 Release Gate 名称及真实分类、同 attempt 检查。详见 [DEVOPS-03](docs/DEVOPS_03_ADAPTIVE_PIPELINE.md)。
- 首章 CB3 优先，小而完整、直接改正式同源代码，独立实验需理由。保护真实订单/库存/经济、旧入口和独立 CB3 存档，不清站点数据；不自动扩展第二章/长线经济/新工程专项。已认可模块冻结非关键精修。经济结论需真实样本/seed/方法/口径，不把静态潜力当收益。
## 3. 轻量文档与记录
- 开始：先实际核对 main、相关源码/测试及现行规格；大改写目标、范围/非范围、规则、数据/迁移、风险和验收矩阵，规格在批次分支先提交（无需另开 L0 PR，除非玩家只要求规格）。
- 候选：同一规格/分支记必要子任务 commit、真实执行测试、失败/未测及风险，不为每个 commit 重写主文档。结束：一份批次 PR 同步规格实际结果、差异/风险、兼容性、测试命令/结果、发布证据/待玩家验收与下一步。
- START_HERE 只记当前入口与下一步；PROJECT_STATE 只记真实当前功能/版本/技术边界；ROADMAP 只记任务优先级及依赖。按实际变化更新，不复制逐版流水或要求三份每次都写；CHANGELOG 收短历史/证据索引。旧详尽规格/约束按需读，完整旧主文档在 [archive](docs/archive/README.md) 固定快照。未合并的候选不写成实装；文档 PR 同样实际合并验收。
## 4. 入口
正式：[CB3](https://mastercook777.github.io/Oddpot-Kitchen/?render=3d&cb3=1)（附实际 build 参数），[旧入口](https://mastercook777.github.io/Oddpot-Kitchen/?render=3d)。正式界面 build 与历史 package.json 版本分开核对。历史技术约束保留在 [旧 AGENTS 快照](https://github.com/mastercook777/Oddpot-Kitchen/blob/e300f6d6a67ce333090b706eb72cd9250a309ba0/AGENTS.md)，只按相关模块查阅，不作为活跃工作流。
