# DEVOPS-01 · 事件驱动发布闭环

> 历史实施记录。当前流程以 [AGENTS.md](../AGENTS.md) 页首为准；后续 DEVOPS-02 已取消 core 前置串行等待。禁止使用 ChatGPT 定时轮询替代当前会话交付。下方当时的设置状态、候选结论和迁移计划仅作历史证据。
状态：玩家授权工程迭代，2026-11-30；基线 T1 main 316b4bce，PR183 head 86a10886 20/20，Pages 46391563326 success。无游戏版本/规则/存档变更。

## 问题与约束
现有20个常规PR检查分散于20个workflow，8个重复运行npm test，同名workshop易混淆；playable-regression在main直接写离线包，可能使发布树偏离验收树。Auto-merge仓库设置为false，rulesets查询空，branch protection管理读取403。不得以自动化绕过门禁，不使用PAT/新密钥或放宽权限，不自动接受外部PR。保留专项路径触发与历史分支用途；保留每项现有命令、参数、浏览器尺寸及截图产物的覆盖（仅去重相同测试）。

## 实施
- 将20个常规检查汇入单一 CI workflow：每次 main PR/push 全量运行（不依赖路径）；Node全量测试、离线重建一致性与build前置，后续原有浏览器、工坊、模拟并行；共享重复命令去重但保留唯一命令。保留历史专项工作流用于指定分支/手动触发，不删除历史记录。唯一稳定 job 名 Release Gate，always汇总依赖，缺失/取消/失败/跳过均拒绝。只读权限、无自动push；离线包不一致须在候选修复。
- CI failure：Node TAP文本、失败测试/位置、job结论及GitHub summary；保存原始日志/截图artifact。真实失败必须使gate失败，不用continue-on-error掩盖。manifest绑定提交、版本、workflow run及各job状态。
- 使用 GitHub 原生 auto-merge（由获授权的开发者对已确认范围PR逐个启用），必须先由仓库所有者启用并把 Release Gate 设置为 main required status check、要求分支最新、关闭直接绕过（若管理策略允许）。新gate验证前保留旧发布规则。现有连接无法配置仓库设置；给出一次性设置步骤。不要用GITHUB_TOKEN自行合并导致Pages不触发或用PR自定义脚本写main。
- 线上 smoke：成功的 github-pages deployment_status 触发（支持手动重跑），checkout 对应已部署 commit、验证固定正式URL及版本/源代码指纹、独立存档、标题/继续、3D及旧入口；截图+JSON release-manifest作为artifact，不回写main制造循环；失败显式报告，不等同玩家验收。若动态Pages事件未触发，在当前会话用手动dispatch核验，不伪称已生效。
- 迁移验收：候选新 Release Gate 全绿，确认原20项命令覆盖及无生产文件变化，才允许合并；Pages success及线上冒烟真实结果单列。失败诊断/发布异常由当前会话处理，真实阻塞时记录恢复位置；Living Days待T1产品验收及工程门禁确认。

## 实装决策
采用 main push 触发线上验证，工作流自身等待同SHA Pages dynamic run成功，避免依赖动态Pages deployment_status事件是否能触发其他workflow；支持手动从main重跑。无新权限/密钥，不写main。线上验证比对 index.html、app.js、standalone.html SHA-256，三宽实际3D Title/餐厅/继续/存档隔离和旧入口，生成截图、manifest；不劫持CDN请求。现有20组测试移至统一核心+19并行suite，历史工作流保留manual/旧分支trigger，专项path工作流不改。尚待真实CI与Pages验证。

## 所有者一次性设置（待迁移门禁真实验证成功后）
1. Settings → General → Pull Requests → Allow auto-merge。保持 merge commit 支持。
2. Settings → Rules → Rulesets（或 Settings → Branches 现有保护规则）：main；Require a pull request before merging，Require status checks to pass，选择实际出现的唯一 Release Gate（GitHub Actions）；Require branches to be up to date before merging；禁止 force push/delete，若可用关闭 bypass。保留任何现有更严格保护，不擅自减少 review。迁移成功后再替换旧常规检查，避免旧路径工作流不再触发时永久卡住。
3. 核实已启用且实际 required；只有开发者明确授权的当前PR开启原生auto-merge。无需提供PAT或Secrets。
4. Actions → Oddpot published release verification → Run workflow (main) 可手动复核当前部署，artifact published-release-evidence-<attempt>。若需要重跑CI gate，使用 Re-run all jobs（保持单attempt完整证据），不以旧attempt混入。
当前连接无仓库设置修改工具，且 branch protection读取403；未开启auto-merge，不冒称生效。官方说明：https://docs.github.com/en/pull-requests/how-tos/merge-and-close-pull-requests/automatically-merging-a-pull-request 。

## 候选测试证据
V8执行新门禁2项测试（含失败、取消、缺失、重复、跳过）通过，20个唯一名称与矩阵匹配；线上脚本语法编译通过。CI及实际公网尚未执行。没有生产文件修改，不增版本号，不改变存档/引擎/经济。完整CI后核对合并树和发布验证。

## 正式迁移证据
DEVOPS-01 PR184 head 39cfc351 21/21；main c6efc622 tree 6df4cd1a 一致；Pages 46398498283 success；真实公网验证 46398498949 success（SHA-256、3宽3D、存档、旧入口，artifact 15369451688）；main CI 46398498951 success。用户完成 Auto-merge，API确认 allow_auto_merge=true、main protected、required Release Gate / everyone。更细保护配置读取403；native auto-merge首次实战由 T2 验证。
