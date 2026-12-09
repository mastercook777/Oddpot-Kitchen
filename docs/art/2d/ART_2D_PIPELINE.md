# 2D Art Pipeline
领取[需求](../production/PRODUCTION_QUEUE.md)，核对真实逻辑 ID、配方/角色、来源版本、用途和冻结项；获取批准参考。ImageGen 单张或小批量（建议最多四宫格，主体完整），标明实际参考像素与文字引导的区别。玩家审核母版，批准后不可覆盖。Drive 保存原图和 prompt，按[公共 SOP](../production/ASSET_TRANSFER_SOP.md)真实传输。切割、去底、等比缩放、WebP、重解码，核对 alpha/bbox/哈希/字节/边缘。GitHub 素材分支暂存、回读、登记；开发端接入实际游戏，验证在线离线及 fallback，按 AGENTS 正式发布。不承诺无人值守生图，不把暂存当上线。

料理批次必读 [逐菜 Tracker](../production/DISH_ART_TRACKER.md) 及 [料理永久风格锁](DISH_ART_SPEC.md)：领取真实 standard recipeId/配方，取得 P0-C 四张实际批准图像，记录参考输入与版本；生成后进行跨批同尺度/小尺寸实际像素对照和内部审图门禁，失败退回 rework、禁止提交批准或正式归档。领单、返工、批准、staged、integrated、published、实机反馈各阶段更新 tracker；原始母版、哈希、Drive 和运行字节证据留 Registry，Queue 仅负责批次优先级。不得把旧候选或虚构主料入库。

## 小批美术 / 集中开发（2026-12-09 玩家确认）
每批最多4道，仍独立进行内部对照、玩家母版批准、Drive归档、GitHub素材暂存及实际回读，随批更新 Tracker/Registry。上一批 staged 后即可领取下一批，不再要求逐批先上线；若有明显风格/配方/传输问题须先解决，新器皿类别先做样本。开发通常合并12–16道已暂存资产集中接入，完整执行现行 L2、在线离线及回退验证；当前目标 P1–P4 共16道新资产，连同已上线 P0 共20道。无游戏逻辑改动授权，不把 staged 视为 published，按实际发布证据更新。

## 版本控制与类别锚点
每批读取 P0-C 实际批准图像；GRILL 额外读取 P2-C R2 四张批准图像（见 [Registry](../production/ASSET_REGISTRY.md)），核对油光及自然食材形态差异。每张候选最多两轮生成式修改，保存独立源版本与审核记录；必要时回退上一版或从已批准锚点重新生成，避免连续修改累积画质退化。玩家明确接受的非关键瑕疵记录在 Tracker，正式母版冻结后不可覆盖。原有技术检查、真实配方、逐批审核/暂存及集中上线门禁不变。
