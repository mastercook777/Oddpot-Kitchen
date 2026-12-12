# Oddpot 本地开发与 Codex / GPT 交接

适用于 Codex 本地目录 `D:\oddpot` 与使用 GitHub 的 ChatGPT 会话。项目入口为 [START_HERE](START_HERE.md)，变更分级和正式发布验收见 [AGENTS](../AGENTS.md)。

## 每轮怎么做

1. **从当前任务开始。** 核对 `git status --short --branch`、HEAD、现有 PR 和最近已验证版本。只读本任务规格、相关源码及现有测试。工作已经在分支上时接原分支。每轮以用户给的可验收目标为范围。美术按现行小批审图规则执行，验收达标可按玩家授权入库。下批按已确定的范围推进。
2. **先跑本地最有判别力的检查。** 已有测试足够时复用其入口与 fixture。同一提交、同一场景的已通过结果可复用。继续补图时复用批准锚点、转换工具和实际菜单 fixture，逐图核对配方、透明通道和哈希。
3. **有足够证据就推进。** 一个可玩批次用一个 dev 分支和一个发布 PR。小步骤可以本地提交。需要另一端接手或需要 Linux 专项时，推送这一个已有分支或既有 checkpoint。正式发布按现行 Gate 与同 SHA 公网验收推进。

| 改动 | 本地优先验证 |
| --- | --- |
| 普通 Markdown | `git diff --check`、改动链接及文档范围。正式入库走 L0。 |
| 单个静态图或菜品批次 | 解码、尺寸、真实配方或使用点、深浅底小图及字节指纹。跑相关资源映射专项，批次完成后用真实入口检查一轮。 |
| 局部 UI 或布局 | 实际受影响入口和关键视口。涉及响应式规则时补边界宽度。 |
| 游戏逻辑、共享模块或存档 | 关联规则回归与真实入口。依影响面补旧档、失败恢复或跨模块验证。 |

Windows 优先使用已装浏览器和仓库现有 Node 22 工具链。旧测试若因 Windows 文件 URL、`npm` 子进程或换行差异失败，记录首个证据，把该检查交给已有 Linux CI。开发端验证具体回归点，长期试玩和真机感受用一份短清单交给玩家。

## CI 怎么等

- PR 检查按 PR head 查。合并后的 main CI、Pages 和公网验证按合并 SHA 查。发布记录分别写候选、合并、部署和验证结果。
- 当前会话负责发布时，用长间隔的 `gh run watch <run-id> --repo mastercook777/Oddpot-Kitchen --interval 60 --exit-status` 等待已有运行。GitHub Actions 继续执行原任务。状态变化时更新一次，失败时读取失败 job 的必要日志。
- 玩家选择中途交接时，把分支、PR、head、run 和恢复点写入交接记录。下一会话先查这次运行和分支头，沿已验证结果续接。GitHub 原生事件负责触发后续检查。
- 这套流程先减少重复读、重复本地测试和查询。正式 CI 的关键路径由 [DEVOPS-04](DEVOPS_04_DEVOPS_2_0_SPEC.md) 处理。现有 [#312](https://github.com/mastercook777/Oddpot-Kitchen/pull/312) 涉及 WebGL 分组、严格的小改快通道和公网构建身份。它当前与 main 有冲突。恢复时先重新对齐当前 main 和核对现行断言。

## GPT 随时怎么接回去

GitHub 的分支和 PR 是共同交接点。Codex 在 `D:\oddpot` 执行本地改动、构建和测试。GPT 可从 GitHub 读取确切提交，继续产品设计、审查和诊断。普通 ChatGPT 的 GitHub 连接提供只读访问。实际写仓库的能力按接手会话可用的工具和授权核对。[ChatGPT 项目与聊天](https://learn.chatgpt.com/docs/projects) · [GitHub 连接说明](https://help.openai.com/en/articles/11145903-connecting-github-to-chatgpt)

- 有 PR 时，把以下记录维护在 PR 描述。尚未开 PR 时，用 dev 分支上现有的任务规格记录，并给接手者该分支或提交的链接。
- 切换工具时，把需交接的改动提交到对应 dev 分支，验证远端能读到该提交及所需素材。仅存于本机的文件附路径和可用性。对外传输沿用对应目的地的授权。
- 接手者先核对 head 和运行状态。Codex 与 GPT 在同一分支按顺序接续写入，审阅可以并行。历史聊天按需补上下文，交接记录中的 SHA、实际结果和下一步用于恢复工作。

```text
目标与授权范围：本轮要解决什么，是否包含正式发布
基线与当前项：已验证版本、main SHA、dev 分支、head SHA、PR 链接
已完成：具体改动和可复用的证据链接
验证：本地、CI、Pages、公网或玩家实机的实际结果
剩余与阻塞：首次失败、本机专有文件、待授权事项或未完的 run
下一步：一条可执行的命令或动作，以实际 head 为准
```

在 GPT 或 Codex 新会话说「接手 `mastercook777/Oddpot-Kitchen`，先读 `AGENTS.md` 和 `docs/START_HERE.md`，再看这个 PR 或分支的交接记录，从未完成项继续」。新会话能看到的内容以实际仓库访问和工具为准。

## ART22E 耗时记录

2026-12-12 的同批发布中，PR CI 24 分 36 秒，合并后 main CI 18 分 10 秒。两次的 `webgl-smoke` 分别用 24 分 01 秒和 17 分 15 秒。Pages 1 分 33 秒，公网验收 6 分钟，这些步骤与 main CI 并行。此记录用于定位发布等待，模型用量按会话工具与检查次数另行复盘。[PR CI](https://github.com/mastercook777/Oddpot-Kitchen/actions/runs/48945047283) · [main CI](https://github.com/mastercook777/Oddpot-Kitchen/actions/runs/48947402330) · [Pages](https://github.com/mastercook777/Oddpot-Kitchen/actions/runs/48947401390) · [公网验收](https://github.com/mastercook777/Oddpot-Kitchen/actions/runs/48947402298)
