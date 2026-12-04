# DEVOPS-03 · 自适应开发流程（2026-12-04）
状态：玩家授权实施；基线 main e300f6d（NF04D.2 规格 #240 已合并，正式游戏仍 NF04D.1）。工程专项不增游戏版本，不改运行时、资产、存档或分支保护。
## 问题与目标
旧 release-ci 对 PR/main 均无路径分流，纯 Markdown 也跑 Core+19 专项+Gate，main 还独立公网验收。#240 为纯四文件文档 PR，触发全套检查。新流程：L0 纯文档快速通道；L1 同一批次分支连续开发与相关测试；L2 正式发布保留全量严格门禁与同 SHA 公网验证。
## 实施规则
- 固定 required check 名称 Release Gate，绝不使用整个 required workflow 的 paths-ignore，避免永久 pending。检查实际 Git 树差异：PR 用真实测试合并提交第一父与该提交；push 用 event.before 与实际 HEAD（必须为祖先）；完整 git history、非零 SHA、实际 commit，无法比较则按 full。只允许根 AGENTS/README/CHANGELOG 和 docs/ 下普通非隐藏 .md 文件（增删改，非执行位/符号链接/子模块；重命名拆成删增）。未知路径、CI/脚本/测试/资源/源码或混合变化、手动运行一律 full。仓库未设置 .nojekyll；旧/新 Markdown 含 YAML front matter 或不可读时同样 full，防止误跳过 Pages 路由配置变更。分类不可由 PR 标签、标题或玩家参数控制。
- L0 执行独立文档检查：实际 diff whitespace/conflict 检查及改动后 Markdown UTF-8 非空；固定 Gate 独立重算类别、检查分类及文档 job 成功、游戏 job 依赖明确 skipped，记录准确模式、SHA、结果；失败禁止合并。full 保留全部20个真实游戏检查与原 evaluateReleaseGate 的严格语义，加上分类检查；不改原专项命令、超时或通过标准。拒绝缺失、重复、取消、失败、错误分流。保留原生 auto-merge。
- main 纯文档独立公网 workflow 跳过游戏验收；仍保留 GitHub Pages 当前分支自动部署（未获证据前不改部署来源，不宣称阻止其内部重建）。运行时或未知变更继续等待同 SHA Pages、浏览器和指纹。full 在 PR/main 两次全量暂保留；同树证据复用/切换 Pages 来源属于后续单独安全评估，不能用推测的同树跳过。
- L1 子任务在同一 dev 分支、按功能提交并针对实际风险跑相关测试；无需每项创建 PR/升级版本/更新三份主文档。可通过非 required 的候选专项 workflow 进行 UI、WebGL、经营等选定验证；正式 PR 仍自动 full。高风险/共享模型升级范围；候选不是线上交付，不替代正式发布。玩家明确需要某个中间版则独立 L2。
- L2：批次达到可玩目标即开启一份完整 PR，版本/离线/证据/主文档同步一次；CI 失败诊断修复，原生 auto-merge，同树、Pages、真实公网、main CI。不得定时接力、宣称后台工作、绕保护。减少重复读取/短间隔查询，优先总 run 状态，失败才细查 job/log；同会话继续有用工作并以实际结果交付。
- 主文档瘦身：AGENTS 永久规范、START_HERE 一页入口、PROJECT_STATE 当前事实、ROADMAP 活跃队列、CHANGELOG 发布历史索引；旧四份完整内容通过不可变 e300f6d Git 快照归档，不搬动原专项设计文件或破坏旧链接。后续只读当前相关文件。
## 验收
分类矩阵：纯 docs、根规范、增删改/重命名、混合 JS、CI、资源、执行位/符号链接、空或未知差异、缺失/非祖先基线、手动 full；真实 git fixture；门禁拒绝缺失/失败/重复/错分流，full 保留20检查；运行真实 full PR 自举、main 同 SHA 验证；再以真实纯文档 PR 验证 L0 及 main 结果，记录实际运行 job/耗时，不能用推测代替。开发工作流调整本身归 full。后续 NF04D.2 A/B/C 集中发布，不额外扩大工程范围。
