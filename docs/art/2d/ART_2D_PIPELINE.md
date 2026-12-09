# 2D Art Pipeline
领取[需求](../production/PRODUCTION_QUEUE.md)，核对真实逻辑 ID、配方/角色、来源版本、用途和冻结项；获取批准参考。ImageGen 单张或小批量（建议最多四宫格，主体完整），标明实际参考像素与文字引导的区别。玩家审核母版，批准后不可覆盖。Drive 保存原图和 prompt，按[公共 SOP](../production/ASSET_TRANSFER_SOP.md)真实传输。切割、去底、等比缩放、WebP、重解码，核对 alpha/bbox/哈希/字节/边缘。GitHub 素材分支暂存、回读、登记；开发端接入实际游戏，验证在线离线及 fallback，按 AGENTS 正式发布。不承诺无人值守生图，不把暂存当上线。

料理批次必读 [逐菜 Tracker](../production/DISH_ART_TRACKER.md) 及 [料理永久风格锁](DISH_ART_SPEC.md)：领取真实 standard recipeId/配方，取得 P0-C 四张实际批准图像，记录参考输入与版本；生成后进行跨批同尺度/小尺寸实际像素对照和内部审图门禁，失败退回 rework、禁止提交批准或正式归档。领单、返工、批准、staged、integrated、published、实机反馈各阶段更新 tracker；原始母版、哈希、Drive 和运行字节证据留 Registry，Queue 仅负责批次优先级。不得把旧候选或虚构主料入库。
