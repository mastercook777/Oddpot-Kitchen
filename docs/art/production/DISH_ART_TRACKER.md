# Dish Art Tracker · 料理资产生产总表
2026-12-09 · 2D Studio 与 Development 共用的现行逐菜状态真源；[生产规范](../2d/DISH_ART_SPEC.md) · [生产队列](PRODUCTION_QUEUE.md) · [资产登记/哈希](ASSET_REGISTRY.md)。按每个真实标准 recipeId 一张 Base 统计；此表不是新菜谱或玩法需求。

## Dashboard
| 范围 | 总数 | 母版批准 | staged 及以上 | published | 玩家实机确认 | 本批重制/排期 | 未排期 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| hearth（首章） | 42 | 4 | 4 | 4 | 4 | 4 | 34 |
| cloud（后续章节） | 13 | 0 | 0 | 0 | 0 | 0 | 13 |
| 合计 | 55 | 4 | 4 | 4 | 4 | 4 | 47 |

批准/发布覆盖率 4/55 = 7.3%；首章 4/42 = 9.5%。重制/排期 4 含 2 个原候选退回、2 个改配方重排；不计为完成。cloud 是现有源码配方盘点，不代表后续章节产品化或授权启动。首章优先。

## 统计口径与更新责任
- 从实际 main `src/cooking_formulas_p1.js`（blob 7501fb936ab5c0d6eb14eccd00b4f0f0c3cb4084）提取 kind=standard 的55条，逐一对应 `src/data.js`（blob 794d3d19bf417921462a0513061a5e3080058a8f）的 RECIPES/name 及生成菜谱 NAMED_LOOKUP；厨具/世界取 CB_FORMULAS 的 vessel/world，而非旧数据 station（蒸菜仍取 STEAM）。不计 alternate/add/其他旧动态菜谱为独立 Base，必须按实际配方相容性保留 SVG fallback，不能用标准 Base 隐瞒主料差异。这里是源码标准配方库存，不代表所有菜已在玩家当前进度解锁。
- 资产状态：requested（待生产）→ wip（已领/制图）→ approved（用户明确批准并冻结）→ staged（Drive/运行资源真实回读）。rework（需重制）/blocked（技术阻塞）另记原因；backlog 为未排期，非 approved。开发状态独立为 — / integrated / published，published 需实际 L2 同 SHA 验证；玩家实机反馈独立列，不能用 CI 替代。
- 2D Studio 每批领单前核对源码、更新本表；退回、批准、入库时记录实际证据；开发端接入/上线后补实际 commit/CI/公网证据；实机确认后补玩家反馈。总数和 Dashboard 随每次状态变化重算。仅此 tracker 维护逐菜进度，Queue 只排下一批及依赖，Registry 保存不可变来源/字节/哈希。跨聊天读取 main 最新文档；未合入候选只记分支证据，不称 main 已同步。新增/删除真实标准配方先核对源码，保留历史。
- 批次命名 P0-C、P1-C 等；每批默认最多四张，先审图再中转，入库不替代发布。下一批先完成上一批风格返工及实际接入验证；不因 tracker 列出 55 道而自动启动全量生产。

## 已完成证据 · P0-C
4 张已批准母版冻结，Drive/素材提交 [8199ee5](https://github.com/mastercook777/Oddpot-Kitchen/commit/8199ee55e6ffecdbc68f4e6c670b409e4bae7a8d)，完整 [Registry](ASSET_REGISTRY.md)。[ART22B PR #318](https://github.com/mastercook777/Oddpot-Kitchen/pull/318) 实际合并 c5e0f0ff3529eeea80bcefac53c96da1758b00ab；本次逐一回读 main 四个 WebP blob 与批准记录相同；[main CI 48238895301](https://github.com/mastercook777/Oddpot-Kitchen/actions/runs/48238895301)、[公网验证 48238895313](https://github.com/mastercook777/Oddpot-Kitchen/actions/runs/48238895313) 均 success。2026-12-09 玩家确认实际效果无问题并授权下一批。具体主观验收不冒称设备/视口覆盖。

## P1-C · 下一批修正
第二批四张未经批准/入库，玩家指出更写实；同尺寸横向对照确认高光、肉纤维、反差偏移。两张配方相容但需风格返工：牛肉土豆煲（POT）、煎菌菇土豆（WOK）。洋葱炒鸡的旧浅盘试片不属于正式 CB3 standard WOK，改为洋葱烩鸡（POT:chicken,onion，深碗）；红椒牛肉浅盘试片对应 WOK:beef,chili 的 alternate（chili_meat 标准是 chicken,chili），不能冒充标准 Base，改为爆炎牛魔锅（WOK:beef,chili,garlic，必须画出蒜片）。后两项为本轮按真实标准配方重新排期的制作决定；旧试片不注册运行资产、不覆盖 P0。四张均须按新增像素锚点与跨批对照门禁制作。

## 逐菜追踪
状态为 2026-12-09 快照。标准 formulaId = recipeId + @ + 下表标准食材（源码排序）。计划运行路径 assets/dishes/<recipeId>.webp；未入库者不宣称该文件存在。

### hearth · WOK（18）
| Recipe ID | 菜名 | 标准食材 | 批次 | 美术 | 开发 | 实机 |
| --- | --- | --- | --- | --- | --- | --- |
| flame_beef | 爆炎牛魔锅 | beef,chili,garlic | P1-C | requested | — | — |
| ember_pepper_wok | 熔心喷火牛 | beef,ember_pepper,garlic | — | backlog | — | — |
| garlic_beef | 焦香蒜牛 | beef,garlic | — | backlog | — | — |
| mix_wok_beef_mushroom | 菌香牛肉 | beef,mushroom | — | backlog | — | — |
| wok_beef_onion | 葱爆牛肉 | beef,onion | — | backlog | — | — |
| wok_garlic_cabbage | 蒜香包菜 | cabbage,garlic | — | backlog | — | — |
| veg_stir | 月光跳跳蔬 | cabbage,mushroom | P0-C | staged | published | 玩家确认 |
| harvest_stir | 丰收三拼 | cabbage,onion,potato | — | backlog | — | — |
| nectar_cabbage_wok | 星蜜卷卷脆蔬 | cabbage,starlit_nectar | — | backlog | — | — |
| chili_meat | 火椒噼啪肉 | chicken,chili | — | backlog | — | — |
| mix_wok_chicken_garlic | 蒜香炒鸡 | chicken,garlic | P0-C | staged | published | 玩家确认 |
| sour_chicken_wok | 逆潮酸爆鸡 | chicken,garlic,tide_sour_pulp | — | backlog | — | — |
| wok_chicken_mushroom | 山菌炒鸡 | chicken,mushroom | — | backlog | — | — |
| spicy_mushroom | 火山菌菇 | chili,mushroom | — | backlog | — | — |
| chili_potato | 爆辣脆薯 | chili,potato | — | backlog | — | — |
| mushroom_stir | 幽光菌锅舞 | garlic,mushroom | P0-C | staged | published | 玩家确认 |
| mushroom_heart_wok | 菌心爆香 | garlic,mushroom_heart | — | backlog | — | — |
| mix_wok_mushroom_potato | 煎菌菇土豆 | mushroom,potato | P1-C | rework | — | — |

### hearth · POT（14）
| Recipe ID | 菜名 | 标准食材 | 批次 | 美术 | 开发 | 实机 |
| --- | --- | --- | --- | --- | --- | --- |
| mix_pot_beef_mushroom | 菌香炖牛肉 | beef,mushroom | — | backlog | — | — |
| pot_beef_onion | 洋葱炖牛肉 | beef,onion | — | backlog | — | — |
| pot_beef_potato | 牛肉土豆煲 | beef,potato | P1-C | rework | — | — |
| mix_pot_garlic_cabbage | 蒜香菜汤 | cabbage,garlic | — | backlog | — | — |
| ember_pepper_pot | 火山焖鸡 | chicken,ember_pepper,potato | — | backlog | — | — |
| chicken_stew | 咕噜菌雾鸡 | chicken,mushroom | P0-C | staged | published | 玩家确认 |
| mushroom_heart_pot | 菌王吐息浓汤 | chicken,mushroom,mushroom_heart | — | backlog | — | — |
| onion_chicken | 洋葱烩鸡 | chicken,onion | P1-C | requested | — | — |
| nectar_chicken_pot | 星露蜜焖鸡 | chicken,onion,starlit_nectar | — | backlog | — | — |
| mix_pot_chicken_potato | 鸡肉土豆煲 | chicken,potato | — | backlog | — | — |
| pot_mushroom_onion | 洋葱菌菇汤 | mushroom,onion | — | backlog | — | — |
| woodland_pot | 森林浓汤 | mushroom,potato | — | backlog | — | — |
| potato_stew | 地精咕噜土豆煲 | onion,potato | — | backlog | — | — |
| sour_potato_pot | 潮酸焖薯 | onion,potato,tide_sour_pulp | — | backlog | — | — |

### hearth · GRILL（10）
| Recipe ID | 菜名 | 标准食材 | 批次 | 美术 | 开发 | 实机 |
| --- | --- | --- | --- | --- | --- | --- |
| grill_fire_beef | 炭火椒牛串 | beef,chili | — | backlog | — | — |
| grill_beef | 野牛蒜香串 | beef,garlic | — | backlog | — | — |
| grill_forest_beef | 幽光牛菌串 | beef,mushroom | — | backlog | — | — |
| grill_garlic_cabbage | 蒜香卷卷串 | cabbage,garlic | — | backlog | — | — |
| grill_vegetable | 林野菌蔬串 | cabbage,mushroom,onion | — | backlog | — | — |
| grill_chicken | 火椒烤鸡串 | chicken,chili | — | backlog | — | — |
| grill_sweet_chicken | 琥珀烤鸡串 | chicken,onion | — | backlog | — | — |
| grill_hearty_chicken | 咕咕烤薯串 | chicken,potato | — | backlog | — | — |
| grill_fire_potato | 火椒烤薯串 | chili,potato | — | backlog | — | — |
| grill_garlic_mushroom | 蒜香菌菇串 | garlic,mushroom | — | backlog | — | — |

### cloud · WOK（4）
| Recipe ID | 菜名 | 标准食材 | 批次 | 美术 | 开发 | 实机 |
| --- | --- | --- | --- | --- | --- | --- |
| cloud_beef_sour | 酸铃炙牛 | beef,sour_bell | — | backlog | — | — |
| sky_egg_chicken | 雷羽金鸡 | chicken,onion,storm_egg | — | backlog | — | — |
| cloud_chili_rice | 火椒云谷饭 | chili,cloud_rice | — | backlog | — | — |
| sour_rice | 酸铃炒云米 | cloud_rice,sour_bell | — | backlog | — | — |

### cloud · POT（5）
| Recipe ID | 菜名 | 标准食材 | 批次 | 美术 | 开发 | 实机 |
| --- | --- | --- | --- | --- | --- | --- |
| cloud_rice_chicken | 云谷鸡香饭 | chicken,cloud_rice | — | backlog | — | — |
| cloud_potato_rice | 云米薯煲 | cloud_rice,potato | — | backlog | — | — |
| cloud_mushroom_moss | 浮苔菌香浓汤 | mushroom,sky_moss | — | backlog | — | — |
| moss_soup | 云苔清汤 | onion,sky_moss | — | backlog | — | — |
| moss_egg | 浮苔雷蛋羹 | sky_moss,storm_egg | — | backlog | — | — |

### cloud · STEAM（4）
| Recipe ID | 菜名 | 标准食材 | 批次 | 美术 | 开发 | 实机 |
| --- | --- | --- | --- | --- | --- | --- |
| steam_cloud_rice | 云汽鸡香饭 | chicken,cloud_rice | — | backlog | — | — |
| gale_core_steam | 风核云汽珍羹 | gale_core,sky_moss,storm_egg | — | backlog | — | — |
| cloud_garlic_egg | 蒜香雷羽蒸蛋 | garlic,storm_egg | — | backlog | — | — |
| steam_moss_egg | 雷羽浮苔蒸羹 | sky_moss,storm_egg | — | backlog | — | — |
