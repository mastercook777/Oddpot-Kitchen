# Production Queue
requested → wip → approved → staged → integrated → published；玩家视觉验收单列；blocked/rejected写原因。2026-12-09，首批四道试片已生成并完成本地透明资源预检，待玩家审核母版；未中转或入库。
## P0 2D Studio
标准配方核对 main d56150e 的 src/cooking_formulas_p1.js 与 src/data.js，显示名以正式游戏为准。
| Recipe ID | 名称 | 厨具/标准食材 | 状态 |
| --- | --- | --- | --- |
| mix_wok_chicken_garlic | 蒜香炒鸡 | WOK chicken,garlic | wip（待母版审图） |
| chicken_stew | 咕噜菌雾鸡 | POT chicken,mushroom | wip（待母版审图） |
| mushroom_stir | 幽光菌锅舞 | WOK garlic,mushroom | wip（待母版审图） |
| veg_stir | 月光跳跳蔬 | WOK cabbage,mushroom | wip（待母版审图） |
按[料理规范](../2d/DISH_ART_SPEC.md)，每道一张Base，优先金棕鸡与蒜片、浓汤鸡与菌菇、紫蓝菌盖与蒜片、卷曲绿叶与菌菇。先母版审批再[中转](ASSET_TRANSFER_SOP.md)，候选路径 assets/dishes/<recipeId>.webp，以接入审查为准。配方相容性需核对；其余菜品待首批实景验收后提取实际可达配方排期。
## P0 Development
DISH-QUALITY 三档baseTier/五档rarity渲染，DISH-MENU 正式菜单/替换接入，均requested；保留现有逻辑、SVG回退、在线离线与L2验收。可先用同源SVG验证渲染。
## 3D Studio
当前无新增授权模型任务，保留既有基线；未来按真实缺口登记，外部GLB先明确导入试验。

### 2026-12-09 · P0 首批试片
四道仅各选一张 Base 候选，见 [登记](ASSET_REGISTRY.md)。ImageGen 实际返回四套四宫格，选定第二套，其他三套不入库。玩家批准前不做 Drive 中转、运行资源提交或接入；研发 3D、游戏逻辑与品质渲染均未改。候选已在本地切割和预检；不等于 staged/approved。
