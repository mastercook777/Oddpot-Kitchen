# 《怪味食堂》START_HERE · 新对话 / Codex / 开发接续入口

## 30 秒接手（2026-12-01）

- **现行工作规范唯一入口：[AGENTS.md](../AGENTS.md)。** 先读页首完整交付规则；当前会话持续执行到实际发布，禁止 ChatGPT 定时轮询接力；已授权 PR 原生 squash Auto-merge，完整21项 CI、同 SHA Pages/公网及 main CI 均需核对。纯文档也走 PR，不直推 main；不要求用户重复授权。
- **正式游戏版本 v0.16-CB3-T2.2**：[PR #187](https://github.com/mastercook777/Oddpot-Kitchen/pull/187) 已合并 main e5ffcb18，CI 46520798773 21/21，Pages 46521957815、公网 46521959497、main CI 46521959088 全成功。真实陶瓦、地形、远山、林群、Logo 精修与四段转场，保留旧入口、旧档和经济。玩家确认大部分精修成立；树冠、远景、日月及转场动作进入 T2.3。
- **工程基线已交付**：DEVOPS-02 PR #188 head 0ed92e6，squash main 802b982，候选树与合并树 1f42d6f 一致；PR CI 46524440130 attempt 1 21/21，Pages 46525446691、独立公网 46525449671、main CI 46525449453 均 success。实测 job 起止跨度 399→342 秒（节省57秒，14.3%，单次对照，非长期均值）。 [DEVOPS-02 记录](DEVOPS_02_CI_LATENCY.md)。工程优化阶段结束；不另起 DEVOPS-03 或定时任务。
- **T2.3 已正式发布（PR190、main 2bcbf31、PR/main CI 21/21、Pages 46533580447、公网 46533582027）**，下载公网截图发现地域投影过高、日月遮挡，主动纠偏。**T2.3a 候选**：按 [Oddpot 3D Style Standard](ODDPOT_3D_STYLE_STANDARD.md) 实装简洁树冠、森林/热泉峡谷远景、日月、出归门及日出；正式候选 v0.16-CB3-T2.3a，修正远景接地与天体实际可见性，完整发布与玩家验收待核。之后评估 Living Days、人才市场/Traits。不要从旧 v0.15 云港队列或历史候选记录重新开始；没有新增产品授权时不自动开发。
- **试玩**：[新版首章](https://mastercook777.github.io/Oddpot-Kitchen/?render=3d&cb3=1&build=cb3-t22)；[旧入口](https://mastercook777.github.io/Oddpot-Kitchen/?render=3d)。保持存档隔离，不清空用户数据。package.json 的历史包版本与正式界面 build 标识分开核对。

## 阅读顺序

1. [AGENTS.md](../AGENTS.md) — 唯一工作流和文档交付规则；本页只作入口，不复制另一套流程。
2. [PROJECT_STATE.md](PROJECT_STATE.md) 页首 — 实装、发布与玩家验收事实；每次先核对实际 main、package.json、src/、tests/。
3. [ROADMAP.md](ROADMAP.md) 页首 — 当前活跃任务、后置事项和历史边界。
4. [Oddpot 3D 风格规范](ODDPOT_3D_STYLE_STANDARD.md)、[CB3 T2.2 规格](CB3_T22_EXTERIOR_FINISH_SPEC.md)、[FEATURE_SPEC_TEMPLATE](FEATURE_SPEC_TEMPLATE.md)；需要时查阅相关历史规格与回归证据。
5. [DEVOPS-01](DEVOPS_01_RELEASE_PIPELINE.md)、[DEVOPS-02](DEVOPS_02_CI_LATENCY.md) — 历史技术实施记录；如有旧续接措辞，以 AGENTS.md 为准。

## 历史资料

旧入口中逐版追加的候选记录、云港审计队列及设计索引已由当前入口取代，保留在 [清理前完整 START_HERE 快照](https://github.com/mastercook777/Oddpot-Kitchen/blob/802b982239d216f53495997caa7eec53048a1bf5/docs/START_HERE.md)、PROJECT_STATE 与 ROADMAP 历史部分。技术约束、历史证据和已确认产品决策不因入口精简而删除或重新立项。
