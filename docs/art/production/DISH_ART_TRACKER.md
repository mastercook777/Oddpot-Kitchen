# Dish Art Tracker · 料理资产生产总表
2026-12-09 · 2D Studio 与 Development 共用的现行逐菜状态真源；[生产规范](../2d/DISH_ART_SPEC.md) · [生产队列](PRODUCTION_QUEUE.md) · [资产登记/哈希](ASSET_REGISTRY.md)。按每个真实标准 recipeId 一张 Base 统计；此表不是新菜谱或玩法需求。

## Dashboard
| 范围 | 总数 | 母版批准 | staged 及以上 | published | 玩家实机确认 | 本批重制/排期 | 未排期 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| hearth（首章） | 42 | 42 | 20 | 4 | 4 | 22 | 0 |
| cloud（后续章节） | 13 | 0 | 0 | 0 | 0 | 0 | 13 |
| 合计 | 55 | 42 | 20 | 4 | 4 | 22 | 13 |

母版审图覆盖率 42/55（76.4%），首章 42/42。完成 Drive 归档后再推进 staged 计数。发布/实机确认仍为 4/55 = 7.3%，首章 4/42 = 9.5%。P1–P4 十六张已接入 main 和 Pages；正式 L2 口径的 published 仍为 4。GRILL 10/10 已接入。P5–P10 共 22 张通过代验，GitHub 运行图已逐张回读，集中接入 ART22E 发布候选。cloud 是现有源码配方盘点，不代表后续章节产品化或授权启动。首章优先。

## ART22D · main 接入
[PR #329](https://github.com/mastercook777/Oddpot-Kitchen/pull/329) 已合入 d9ac47f9，P1–P4 的 16 张批准 Git blob 原样接入，与 P0 共 20 张。[Pages](https://github.com/mastercook777/Oddpot-Kitchen/actions/runs/48707152358)与[公网验证](https://github.com/mastercook777/Oddpot-Kitchen/actions/runs/48707153803)通过，[同 SHA main CI](https://github.com/mastercook777/Oddpot-Kitchen/actions/runs/48707153716)在既有 STEAM WebGL 食物包络断言失败。P1–P4 记 integrated，正式 published 及玩家实机确认仍按对应门禁登记。

## ART22E · P5–P10 代验通过 / 发布候选
2026-12-12 按玩家本次授权代验，按现行配方、器皿、画风和深浅底 32/48/64 px 标准逐批审核。22 张独立 ImageGen 原图、1024 母版、512 透明 WebP、对照板和提示词已在生产机归档。GitHub 的 22 个运行资源已逐张回读，源与仓库的 Git blob 完全一致，合计 986,294 字节。已批准 P0 四张作为实际像素输入，按菜品补充相近批准图和 ART20 稀有食材原图。Drive 归档和最终 L2 发布证据另记。32 px 下部分同色食材依赖轮廓，实际菜单、换菜和备餐使用更大的图面。

## 统计口径与更新责任
- 从实际 main `src/cooking_formulas_p1.js`（blob 7501fb936ab5c0d6eb14eccd00b4f0f0c3cb4084）提取 kind=standard 的55条，逐一对应 `src/data.js`（blob 794d3d19bf417921462a0513061a5e3080058a8f）的 RECIPES/name 及生成菜谱 NAMED_LOOKUP；厨具/世界取 CB_FORMULAS 的 vessel/world，而非旧数据 station（蒸菜仍取 STEAM）。不计 alternate/add/其他旧动态菜谱为独立 Base，必须按实际配方相容性保留 SVG fallback，不能用标准 Base 隐瞒主料差异。这里是源码标准配方库存，不代表所有菜已在玩家当前进度解锁。
- 资产状态：requested（待生产）→ wip（已领/制图）→ approved（用户明确批准并冻结）→ staged（Drive/运行资源真实回读）。rework（需重制）/blocked（技术阻塞）另记原因；backlog 为未排期，非 approved。开发状态独立为 — / integrated / published，published 需实际 L2 同 SHA 验证；玩家实机反馈独立列，不能用 CI 替代。
- 2D Studio 每批领单前核对源码、更新本表；退回、批准、入库时记录实际证据；开发端接入/上线后补实际 commit/CI/公网证据；实机确认后补玩家反馈。总数和 Dashboard 随每次状态变化重算。仅此 tracker 维护逐菜进度，Queue 只排下一批及依赖，Registry 保存不可变来源/字节/哈希。跨聊天读取 main 最新文档；未合入候选只记分支证据，不称 main 已同步。新增/删除真实标准配方先核对源码，保留历史。
- 批次命名 P0-C、P1-C 等；每批默认最多四张，先审图再中转，入库不替代发布。任一候选审图不通过则整批从批准锚点重新生成，禁止微调或跨轮拼批；下一批先完成上一批必要返工、母版批准及暂存，不再要求逐批先上线；开发通常累计12–16道集中接入，当前目标 P1–P4 共16道，连同 P0 共20道。新器皿先审样，不因 tracker 列出 55 道而自动启动全量生产。

## 已完成证据 · P0-C
4 张已批准母版冻结，Drive/素材提交 [8199ee5](https://github.com/mastercook777/Oddpot-Kitchen/commit/8199ee55e6ffecdbc68f4e6c670b409e4bae7a8d)，完整 [Registry](ASSET_REGISTRY.md)。[ART22B PR #318](https://github.com/mastercook777/Oddpot-Kitchen/pull/318) 实际合并 c5e0f0ff3529eeea80bcefac53c96da1758b00ab；本次逐一回读 main 四个 WebP blob 与批准记录相同；[main CI 48238895301](https://github.com/mastercook777/Oddpot-Kitchen/actions/runs/48238895301)、[公网验证 48238895313](https://github.com/mastercook777/Oddpot-Kitchen/actions/runs/48238895313) 均 success。2026-12-09 玩家确认实际效果无问题并授权下一批。具体主观验收不冒称设备/视口覆盖。

## P1-C · 下一批修正
第二批四张未经批准/入库，玩家指出更写实；同尺寸横向对照确认高光、肉纤维、反差偏移。两张配方相容但需风格返工：牛肉土豆煲（POT）、煎菌菇土豆（WOK）。洋葱炒鸡的旧浅盘试片不属于正式 CB3 standard WOK，改为洋葱烩鸡（POT:chicken,onion，深碗）；红椒牛肉浅盘试片对应 WOK:beef,chili 的 alternate（chili_meat 标准是 chicken,chili），不能冒充标准 Base，改为爆炎牛魔锅（WOK:beef,chili,garlic，必须画出蒜片）。后两项为本轮按真实标准配方重新排期的制作决定；旧试片不注册运行资产、不覆盖 P0。四张均须按新增像素锚点与跨批对照门禁制作。

### P1-C R2 · 2026-12-09 已批准 / staged
核对正式 CB_FORMULAS 四个 standard：POT:beef,potato；WOK:mushroom,potato；POT:chicken,onion；WOK:beef,chili,garlic。实际取得并查看 P0-C 四张批准 1024 PNG，SHA-256 与 Registry 一致；生成器直接像素条件化未验证。参考以首批定稿为准，克制油光、简化肉纤维与洋葱层纹、保留暖色体积及陶器；无额外食材/文字/特效。
生成器返回两套四宫格和两张单图，仅选择 gen_id 00018455-e4cb-4cc1-8960-8c8efc3b6e6a 的完整四宫格，其他试片不登记为生产资产。源 RGBA PNG 1448×1086，2008171 bytes，SHA-256 9bac14cc005aba7defe0bdb38a721797e5cefde734776eba90bf79aee0a37c4d。四分区最大连通 alpha>20 主体扩边3px、清除孤立杂点，等比缩放居中至1024 PNG（非原生1024单图），再输出512 WebP quality90，实际重新解码 alpha 0/255，主体长边82.0–82.3%。同尺度四张定稿与四张候选实际深浅底、32/48/64px 对照已目视查看；未施加整体调色或模糊。内部判断风格与配方可进入玩家审核；两道暖棕色炖菜32px辨识需关注，未实机验证。
| recipeId | 原裁块 | WebP bytes | SHA-256 WebP | SHA-256 PNG |
| --- | --- | ---: | --- | --- |
| pot_beef_potato | 571×518 | 50092 | 9bb5bcc1ebb4894e9bdf08765ee5e42b9a9379f5c10fb8cda87a6aa520cf079a | 6e751f52c516fb8230e24c66719d90f200612f2153c1f1a7512d82f80cfaebd3 |
| mix_wok_mushroom_potato | 642×512 | 45164 | ea24f1c9a0e15b5d15937e5dec803b3216285d089a8594faa45d75432bfa773d | 6f6a521b26e3308a4d6405a64327420ad1bb57f070d477229b052bfc72509c98 |
| onion_chicken | 567×522 | 50950 | 1112c1ba22a9eb5143e569740520ad1a0eb9c8a3b7d5957f63de19c1ba50ea94 | 7112e99b78c86923e08c1029b671f6d20fdabd19d3d4017104edc645c3e62c12 |
| flame_beef | 644×518 | 45688 | 54b739ba6ad26729a1f6fe238fcd57cc354b6244e86d6b6bac8d6079c4618e1e | 75ae6f30e4a1939addd1a7846ddc59a7d082ee84f08d3fb3308874e5fd0fc8f1 |
玩家明确批准本批四张母版；保持原始字节。四张共191894 bytes，Drive 12/12 文件逐字节一致、GitHub 4/4 运行资源回读与 Drive 完全一致。素材提交 [48fdb74](https://github.com/mastercook777/Oddpot-Kitchen/commit/48fdb74e2e2ebbc2a217766db70c140d43d19192)；分支 art/p1-c-r2-approved-20261209；详见 [Registry](ASSET_REGISTRY.md)。未接入/发布、未实机验收，独立许可审查未验证。P0 不动。

## P2-C · GRILL 铁盘历史候选（R1 未批准） · 2026-12-09
玩家确认强化双耳铸铁托盘概念方向，未批准本批料理母版。四张按正式 standard GRILL 配方生产：grill_beef beef,garlic；grill_chicken chicken,chili；grill_garlic_mushroom garlic,mushroom；grill_vegetable cabbage,mushroom,onion（旧试片缺洋葱，已修正）。本轮四道以先前讨论的烤串类别为准，不扩范围。P0-C 四个实际批准 PNG 的 SHA-256 与 Registry 一致，目视查看实际对照；生成器直接像素条件化未验证。源 gen_id 90864cc6-83a6-4ec2-a2be-8a6e7ef6fb77，1491×1055 RGBA PNG，SHA-256 fae05fb233217363642270c1e5821b42083e6106d952583adcc812eb819161df。四宫格切分、alpha>20 最大连通主体扩边3px保留软边，等比居中至1024 PNG（非原生独立1024），再输出512 WebP q90；实际解码 alpha 0/255，长边420px（82.03%）。
同尺度、深浅底及32/48/64px 对照已查看；无花纹铁盘结构与配方符合方向，深底盘缘与32px识别略弱，烤痕及油光较强，列入玩家审图关注点，若不通过则返工，不提前定稿/入库。未做整体调色或模糊，未实机验证。四张合计174854 bytes；未批准、未正式Drive中转、未暂存/接入，独立许可审查未验证。

| recipeId | 原裁块 | WebP bytes | SHA-256 WebP | SHA-256 PNG |
| --- | --- | ---: | --- | --- |
| grill_beef | 688×428 | 42816 | a85a8a15b7026b1e738d4caba458302a9d400afe727527dfd51e362429440b55 | 84555fa99fc51c6e1944dab148cc891ff86c6bdb52a00651311811641a332e68 |
| grill_chicken | 694×433 | 43220 | 7625e70f91bab6c326b6dd8938069fda9c7360412b5632be506d2403c8363692 | 8a8930e26ba75330600516daa3fab2ebf39d395951854c259fa5a9f6c580d43f |
| grill_garlic_mushroom | 691×454 | 43284 | 76b1f3373ca9266b03b03cf1367488ba6868fb41e0f84c7541ace97330921750 | 0008e0d3c9dabc85a0645dc7cbd16e9f51efc8cef7ee7f6aa254329a080238cb |
| grill_vegetable | 695×445 | 45534 | 7c3dc13e444fabd41db95a154ecd541f9e0e12180395c7bfcc623a5e4db6ab47 | dd5ba33c94ce264c2832f5bbfa45f8739f050d25d419b50b461cd60312117116 |

### P2-C R2 · 正式批准 / staged
玩家明确批准回退至低油光 R2（gen_id 02081ecb-93e2-4edd-8649-c41775a1892a），拒绝后续蘑菇重复感修订 46fa7d01-52c0-458a-a068-4d20760ee820。未再次生成或整体调色；原图 1448×1086 RGBA、1880188 bytes，SHA-256 b386e7d657a1fe3e18e7d54673ddde2c0e08054e901bc59e9d7695f279cf0b87。切分等比居中至1024 PNG（非原生独立图），512 WebP，回读实际解码 RGBA、alpha 0/255、主体长边81.64–81.84%。P0-C 实际参考及跨批对照已查看，生成器直接像素条件化未验证。保留用户接受的轻微蘑菇重复感，深底盘缘与小图辨识仍待实机验证。Drive 12/12 回读文件与本地逐字节相同，GitHub 4/4 运行文件回读与 Drive base64 完全相同。运行图共145284 bytes；素材提交 [a57e741](https://github.com/mastercook777/Oddpot-Kitchen/tree/a57e7415abf9ec5dd7fdfc6d90d84995271ac352/assets/dishes)，未接入/发布。独立许可审查未验证。
详见 [Registry](ASSET_REGISTRY.md)；P2-C 四张冻结为 GRILL 类别补充锚点。

## P3-C · 历史失败批次（2026-12-10）
炭火椒牛串、幽光牛菌串、蒜香卷卷串、琥珀烤鸡串四张初版试片及随后两张局部重绘均未获母版批准。用户指出连续修图不成立，改为不满意即整批重新绘制。保留历史，不使用为生成参考、不跨轮拼批、不入库。以 P0-C/P2-C R2 实际批准图像为锚点，四张重新生成；注意油光、不同食材自然变形、摆盘节奏差异。P0–P2 已批准12张不动。

### P3-C · 独立生图批次 APPROVED / STAGED
2026-12-10 玩家上传独立生图聊天产出的四张 WebP 并明确授权入库；全批通过美术审图。源文件均为1254×1254 RGBA WebP（非原生PNG），源字节原样归档，实际执行主体 alpha>20 连通区域清理、等比居中1024 PNG、512 WebP q90；未生成式编辑、未调色。四张运行图实际解码 alpha 0/255、主体长边420px（82.03%）；P0/P2 八张实际批准PNG哈希与 Registry 一致，已进行同尺度、深浅底、32/48/64px并排审查。低油光与风格一致性成立；菌菇及洋葱排列稍规整属已接受小瑕疵，深底与小尺寸仍待实机验证。新聊天+哑光指导的组合经本批实际产出验证可用，但未进行有效独立控制变量实验，无法归因单个因素；外部生图聊天真实生成ID、隐藏提示词及参考图实际条件化不可核验。Drive 15/15 文件实际回读与本地逐字节一致；GitHub 4/4 运行图回读与Drive base64一致且blob哈希匹配。总157904 bytes。素材提交 [fc715e0](https://github.com/mastercook777/Oddpot-Kitchen/commit/fc715e033d985705f214ed308169c751c499d091)，未接入/发布；独立许可审查未验证。
完整来源、Drive ID与哈希见 [Registry](ASSET_REGISTRY.md)。

## P4-C · 2026-12-10 领单记录
用户授权继续生产。已核对 main CB_FORMULAS standard：GRILL:chicken,potato（grill_hearty_chicken）、GRILL:chili,potato（grill_fire_potato）、WOK:beef,garlic（garlic_beef）、WOK:beef,mushroom（mix_wok_beef_mushroom）。四张进入独立生图工作室待生成；管理端已制作 P0 四张+P1 两张炒菜、P2/P3 八张烧烤实际批准 PNG 的参考图集，14张源图哈希与批准记录一致；P3哑光为材质上限，按类别使用正式器皿，土豆与鸡肉靠形态色彩区分。仅提供批准参考和精炼生产指令，不使用失败图；未生成、未审核、未入库。四张批准并 staged 后达到 P1–P4 16道集中接入目标，烧烤美术10/10。

### P4-C · APPROVED / STAGED
玩家 2026-12-10 明确批准四张并授权入库。2026-12-11 续接核验：沿用现有素材提交 [0eeb40d](https://github.com/mastercook777/Oddpot-Kitchen/commit/0eeb40d2d53fe6cf96e28adce8eb75a13596d0ee)，不重新生成、调色或重复提交。独立生图原始1254×1254 RGBA WebP保留，按归档制作记录做主体alpha连通区清理、等比居中1024 PNG及512 WebP q90；实际回读12张图解码均RGBA、alpha 0/255，运行图主体长边420px（82.03%）。Drive 15个归档文件全部回读；四张源图SHA-256与用户原上传一致、12张图和两份辅助文件SHA-256与manifest一致，manifest自身SHA-256已登记；8张审图参考母版及两张提供的参考图集SHA-256与manifest一致。实际查看跨批对照板（深浅底、32/48/64px），哑光、器皿及食材身份符合要求；牛肉数量、蒜片排列及烧烤节奏稍规整属已批准小瑕疵，实机辨识仍待验证。GitHub四张运行图回读与Drive base64逐字节一致，blob SHA-1与本地计算一致，共174766 bytes。隐藏生成提示词、生成ID、参考实际条件化及独立许可审查未验证。未接入/发布。
完整来源、Drive ID及哈希见 [Registry](ASSET_REGISTRY.md)。

## 逐菜追踪
状态更新于 2026-12-12。标准 formulaId = recipeId + @ + 下表标准食材（源码排序）。计划运行路径 assets/dishes/<recipeId>.webp；未入库者不宣称该文件存在。

### hearth · WOK（18）
| Recipe ID | 菜名 | 标准食材 | 批次 | 美术 | 开发 | 实机 |
| --- | --- | --- | --- | --- | --- | --- |
| flame_beef | 爆炎牛魔锅 | beef,chili,garlic | P1-C | staged | integrated | — |
| ember_pepper_wok | 熔心喷火牛 | beef,ember_pepper,garlic | P8-C | approved | — | — |
| garlic_beef | 焦香蒜牛 | beef,garlic | P4-C | staged | integrated | — |
| mix_wok_beef_mushroom | 菌香牛肉 | beef,mushroom | P4-C | staged | integrated | — |
| wok_beef_onion | 葱爆牛肉 | beef,onion | P5-C | approved | — | — |
| wok_garlic_cabbage | 蒜香包菜 | cabbage,garlic | P5-C | approved | — | — |
| veg_stir | 月光跳跳蔬 | cabbage,mushroom | P0-C | staged | published | 玩家确认 |
| harvest_stir | 丰收三拼 | cabbage,onion,potato | P8-C | approved | — | — |
| nectar_cabbage_wok | 星蜜卷卷脆蔬 | cabbage,starlit_nectar | P9-C | approved | — | — |
| chili_meat | 火椒噼啪肉 | chicken,chili | P5-C | approved | — | — |
| mix_wok_chicken_garlic | 蒜香炒鸡 | chicken,garlic | P0-C | staged | published | 玩家确认 |
| sour_chicken_wok | 逆潮酸爆鸡 | chicken,garlic,tide_sour_pulp | P9-C | approved | — | — |
| wok_chicken_mushroom | 山菌炒鸡 | chicken,mushroom | P6-C | approved | — | — |
| spicy_mushroom | 火山菌菇 | chili,mushroom | P6-C | approved | — | — |
| chili_potato | 爆辣脆薯 | chili,potato | P6-C | approved | — | — |
| mushroom_stir | 幽光菌锅舞 | garlic,mushroom | P0-C | staged | published | 玩家确认 |
| mushroom_heart_wok | 菌心爆香 | garlic,mushroom_heart | P10-C | approved | — | — |
| mix_wok_mushroom_potato | 煎菌菇土豆 | mushroom,potato | P1-C | staged | integrated | — |

### hearth · POT（14）
| Recipe ID | 菜名 | 标准食材 | 批次 | 美术 | 开发 | 实机 |
| --- | --- | --- | --- | --- | --- | --- |
| mix_pot_beef_mushroom | 菌香炖牛肉 | beef,mushroom | P7-C | approved | — | — |
| pot_beef_onion | 洋葱炖牛肉 | beef,onion | P7-C | approved | — | — |
| pot_beef_potato | 牛肉土豆煲 | beef,potato | P1-C | staged | integrated | — |
| mix_pot_garlic_cabbage | 蒜香菜汤 | cabbage,garlic | P8-C | approved | — | — |
| ember_pepper_pot | 火山焖鸡 | chicken,ember_pepper,potato | P8-C | approved | — | — |
| chicken_stew | 咕噜菌雾鸡 | chicken,mushroom | P0-C | staged | published | 玩家确认 |
| mushroom_heart_pot | 菌王吐息浓汤 | chicken,mushroom,mushroom_heart | P10-C | approved | — | — |
| onion_chicken | 洋葱烩鸡 | chicken,onion | P1-C | staged | integrated | — |
| nectar_chicken_pot | 星露蜜焖鸡 | chicken,onion,starlit_nectar | P9-C | approved | — | — |
| mix_pot_chicken_potato | 鸡肉土豆煲 | chicken,potato | P7-C | approved | — | — |
| pot_mushroom_onion | 洋葱菌菇汤 | mushroom,onion | P7-C | approved | — | — |
| woodland_pot | 森林浓汤 | mushroom,potato | P6-C | approved | — | — |
| potato_stew | 地精咕噜土豆煲 | onion,potato | P5-C | approved | — | — |
| sour_potato_pot | 潮酸焖薯 | onion,potato,tide_sour_pulp | P9-C | approved | — | — |

### hearth · GRILL（10）
| Recipe ID | 菜名 | 标准食材 | 批次 | 美术 | 开发 | 实机 |
| --- | --- | --- | --- | --- | --- | --- |
| grill_fire_beef | 炭火椒牛串 | beef,chili | P3-C | staged | integrated | — |
| grill_beef | 野牛蒜香串 | beef,garlic | P2-C | staged | integrated | — |
| grill_forest_beef | 幽光牛菌串 | beef,mushroom | P3-C | staged | integrated | — |
| grill_garlic_cabbage | 蒜香卷卷串 | cabbage,garlic | P3-C | staged | integrated | — |
| grill_vegetable | 林野菌蔬串 | cabbage,mushroom,onion | P2-C | staged | integrated | — |
| grill_chicken | 火椒烤鸡串 | chicken,chili | P2-C | staged | integrated | — |
| grill_sweet_chicken | 琥珀烤鸡串 | chicken,onion | P3-C | staged | integrated | — |
| grill_hearty_chicken | 咕咕烤薯串 | chicken,potato | P4-C | staged | integrated | — |
| grill_fire_potato | 火椒烤薯串 | chili,potato | P4-C | staged | integrated | — |
| grill_garlic_mushroom | 蒜香菌菇串 | garlic,mushroom | P2-C | staged | integrated | — |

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
