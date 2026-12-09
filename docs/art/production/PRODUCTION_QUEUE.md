# Production Queue
requested → wip → approved → staged → integrated → published；玩家视觉验收单列；blocked/rejected写原因。2026-12-09，首批 A 版候选已在独立素材分支登记，玩家未批准母版；玩家已确认 C 方向，首批四道待按校准规范重新生产。
## P0 2D Studio
标准配方核对 main d56150e 的 src/cooking_formulas_p1.js 与 src/data.js，显示名以正式游戏为准。
| Recipe ID | 名称 | 厨具/标准食材 | 状态 |
| --- | --- | --- | --- |
| mix_wok_chicken_garlic | 蒜香炒鸡 | WOK chicken,garlic | staged（C版已批准） |
| chicken_stew | 咕噜菌雾鸡 | POT chicken,mushroom | staged（C版已批准） |
| mushroom_stir | 幽光菌锅舞 | WOK garlic,mushroom | staged（C版已批准） |
| veg_stir | 月光跳跳蔬 | WOK cabbage,mushroom | staged（C版已批准） |
按[料理规范](../2d/DISH_ART_SPEC.md)，每道一张Base，优先金棕鸡与蒜片、浓汤鸡与菌菇、紫蓝菌盖与蒜片、卷曲绿叶与菌菇。先母版审批再[中转](ASSET_TRANSFER_SOP.md)，候选路径 assets/dishes/<recipeId>.webp，以接入审查为准。配方相容性需核对；其余菜品待首批实景验收后提取实际可达配方排期。
## P0 Development
DISH-QUALITY 三档baseTier/五档rarity渲染，DISH-MENU 正式菜单/替换接入，均requested；保留现有逻辑、SVG回退、在线离线与L2验收。可先用同源SVG验证渲染。
## 3D Studio
当前无新增授权模型任务，保留既有基线；未来按真实缺口登记，外部GLB先明确导入试验。

### C 方向校准
旧 A 版 WIP 记录：[历史候选登记](https://github.com/mastercook777/Oddpot-Kitchen/blob/art/p0-dish-base-20261209/docs/art/production/ASSET_REGISTRY.md)。C 方向已由玩家确认，比较板仅为方向示意，不是可入库母版。先取得实际已批准立绘与食材图像，按 [C 料理规范](../2d/DISH_ART_SPEC.md) 重新制作四道各一张候选，再审核、Drive 中转及 GitHub 暂存。禁止把旧 A 图或比较板直接作为 C 母版入库；不扩菜品、不改品质渲染或研发 3D。

### P0 C 正式生产 · 2026-12-09
四道各一张母版于 2026-12-09 获玩家批准并冻结；已完成 Drive 归档、GitHub 素材暂存及逐字节回读，参见 [资产登记](ASSET_REGISTRY.md)。素材提交 8199ee55e6ffecdbc68f4e6c670b409e4bae7a8d。待开发端接入，不代表 integrated/published。32px 两道棕色鸡肉菜区分度需关注，48/64px 更清晰。实际菜单未验收。

### ART22B 接入候选
DISH-QUALITY、DISH-MENU 已进入开发候选，保留严格配方回退。待 L2 正式发布、玩家视觉确认；暂不批量生产。
