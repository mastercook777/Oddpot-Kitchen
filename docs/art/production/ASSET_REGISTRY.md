# Asset Registry
每项登记 asset ID/type、逻辑ID、源模型ref/配方/prompt、Drive file ID/哈希、运行路径/哈希/字节/格式/尺寸（3D另记原点/包络/面数/材质/骨骼/clip）、许可、衍生关系、审核状态、消费者、staging/合并/发布/玩家证据；未知写未验证。原图不可覆盖。
| 资产组 | 已知来源/状态 |
| --- | --- |
| Cozy V1 Logo | [3D基线](../../ODDPOT_3D_STYLE_STANDARD.md) / ART07，已确认母版冻结 |
| Kett/阿米/伯罗/啵啵 | [角色SOP](../../ODDPOT_CHARACTER_ART_PIPELINE.md) 历史证据 |
| 阿火/小芽/小炭 | [NF03A1](../../NF03A1_CORE_CREW_PORTRAITS.md) 批准素材来源/staging |
| 17种食材 | [ART20](../../ART20_INGREDIENT_ART_SPEC.md) 同源生成记录 |
| 四张料理Base | [队列](PRODUCTION_QUEUE.md) A 版 WIP [历史候选](https://github.com/mastercook777/Oddpot-Kitchen/blob/art/p0-dish-base-20261209/docs/art/production/ASSET_REGISTRY.md)，未批准/未中转；C 方向获确认，正式 C 四张母版获玩家批准，已归档并 staged；ART22B 已发布，最新状态见 Tracker |
| 终章炉庭 | [ART35](ART35_FINALE.md) 六幅剧情图、三处场地与守火陶兽，GPT Site 私测候选 |
| 回声炉庭与炉火彼岸 | [ART36](../../CB3_ART36_MAZE.md) 迷宫 10 个探索场景与守火大殿，沿用主厨和陶兽模型。three_maze、field_maze、three_finale、three_finale_props 原创场景、道具与麦粒表演，替换整屏插画。仅私测站第 13 版，待玩家验收 |
本表为现有资产索引及新资产登记模板，不替代既有manifest；本L0不重新核实历史逐项上线状态。

## P0 C · 2026-12-09 · APPROVED / STAGED
遵循 main e653da7 的方向 C 规范；参考实际批准立绘 rabbit/boar artRevision 2（素材源 commit 7c32d2a125c63c59cb620ce2adfe3b3897cad37b，实际路径 assets/portraits/rabbit_bust_neutral_v1.webp、boar_bust_neutral_v1.webp；blob 491c51cd64038fb8d010944eee48b9bf7399be1a / 88ee0fca6f73f480b69293478ac06175b57bc5a1）及 main src/ingredient_icon_art20.js 中 chicken/garlic/mushroom/cabbage 的实际 WebP 像素。均已目视查阅；生成器是否直接像素条件化未验证。提示：方向 C 暖色厚涂大色块、克制纸感/油光、约45°、左上光、统一手作奶油釉陶器和真实标准配方；无额外食材/特效/文字。ImageGen 源 gen_id 6a32261d-0022-4346-8487-eabcc7a52495，文件 file_00000000d5788211821b2fc1bdd51523，1448×1086 RGBA PNG，2191031 bytes，SHA256 e7a3ed362c851b617a47070071d97dd004260f74191e572ae0bcc7ed2c68ed79。四宫格切分：alpha>20 最大四连通主体，各自扩边3px保留软边，清除孤立杂点，等比居中至1024 PNG，非原生1024单图；512 WebP quality90，解码 RGBA alpha 0/255，alpha>20 bbox 长边424px（82.8%）。实际深浅底及32/48/64px预览已查看；未实机测试。生成来源已记录，独立许可未核验。

| recipeId | 标准 formulaId 后缀 | 原裁块 | 512 WebP bytes | SHA256 WebP | SHA256 1024 PNG |
| --- | --- | --- | ---: | --- | --- |
| mix_wok_chicken_garlic | mix_wok_chicken_garlic@chicken,garlic | 631×494 | 53548 | 2cdd48ff355f754089a03a6e3d1a24fc58ee80c9c10eba84a56c306c176d05a1 | 15e7e00b5b3a1449b591bff7c5fe4ea0a5da672f6dd65b260c6c599eb54dd1a4 |
| chicken_stew | chicken_stew@chicken,mushroom | 596×519 | 56322 | 1d2c022c5af068e4bc5e49591b5ea34ce22b695bec853dfd55aa94f46fc9626b | 2ffcda3c51ea8c99378ea5ac308798c265860af0e58dcb2d973aa7b494d8917a |
| mushroom_stir | mushroom_stir@garlic,mushroom | 633×494 | 53568 | 85c325293c913478bb82c45aabcfbd8a70be343a8e78a347e77082692968edca | 499b77128c1b4e2cde0e33fe95add4bb12d4d7bb6f0abfdb894daa50ccfb646f |
| veg_stir | veg_stir@cabbage,mushroom | 641×497 | 53010 | cef34fe2a7e283427d54666e42cd9d1d385293e3c3f389d3988b0fe546e97176 | cb03ee05a7255f16d50809d32235cbad4eaa865b482db13a5f81f1847cc03b29 |

运行路径 assets/dishes/<recipeId>.webp，已存在于素材分支。消费者计划为菜单/替换候选；配方不相容保留真实装盘 SVG fallback。A 版不替换、不复用。玩家于 2026-12-09 明确批准本批四张母版，全部冻结；已完成以下 Drive 中转及 GitHub 真实二进制回读。未合入 main、未接入/发布、未实机验收。游戏逻辑及研发3D冻结。

### P0 C 批次 · 批准和暂存证据（2026-12-09）
- 玩家批准：「这版可以，我觉得可以通过了」。沿用 C 版候选原始字节，不重新生成、不覆盖批准母版。素材分支 `art/p0-dish-base-c-20261209`；资产提交 [8199ee5](https://github.com/mastercook777/Oddpot-Kitchen/commit/8199ee55e6ffecdbc68f4e6c670b409e4bae7a8d)，tree 7381761c28cd417bfc2b4edff8c6cc1d49aa5e5d。
- Drive 原图 [source.png](https://drive.google.com/file/d/1Ky9fZwGwRCrtJ0kSQdVGABTKKroFrxPK/view)；[PROMPTS.md](https://drive.google.com/file/d/1_e8pFiO5_E0cebTZCWD36gcyuo77ZETK/view)（实际生产指导，非可验证隐藏生成器 prompt；SHA256 3925475b4af384f19814fd5b987b965e52defd229ee5014b35448c8a8ac7db8f）。所有文件位于原 [项目目录](https://drive.google.com/drive/folders/1ov27TtoRSNvxLe7C8RDsKqJYOkzN7_oe)，唯一命名 Oddpot_P0C_20261209_*；未创建子目录、未变更权限。

| Recipe ID | 1024 PNG Drive ID | 512 WebP Drive ID | Git blob SHA-1 |
| --- | --- | --- | --- |
| mix_wok_chicken_garlic | 1pkSrCWLE2VE9r8s8AhpOcIbYlvM-fAxU | 1ZPPcy2pBfjsKSesUmOqb-w-rhxSHQZPV | 8bf99ef4105ea989adc742aaa0bb4f2cfd4c69c3 |
| chicken_stew | 11-UiCSZ0mrIGz8XizrTM4n0iJntI3HAJ | 13amhSg6h3QqmW5RrhSM4dq9yzJ8VUmmR | 2cff572ea038021a8a0aefd3e6a1ff148f6534ce |
| mushroom_stir | 197ZRkRvB9DjaTUxqjo3Gc1rG0CjpTYHy | 1_oNDIeaI0cj8fjBVCSAajeVZUD8yLczJ | be44848e2096ce6ada13917e34735530748b0e7f |
| veg_stir | 1GixlhZ3tkg5SinGaMV9e815aw7dDZiEE | 1zg_PzXpUakXF_X5SGbzH1iXbOQQxsxzh | ccf1d63bc16b3e1858bde60ee96795406897ad46 |

- 传输核验：10/10 Drive 原始回读与本地批准文件逐字节相同；四张 Drive WebP 实际解码 512×512 RGBA、alpha 0/255，SHA256 与上表相同，Git blob SHA-1 与本地计算一致。GitHub 四个路径实际 base64 回读与各 Drive 原始 base64 完全一致（4/4），总运行资产 216448 bytes。状态 staged；消费者接入、fallback、离线同步、实际视口和正式发布由开发端验证。32px 鸡肉菜辨识问题仍保留为实机关注项。无游戏逻辑、研发 3D 或品质渲染改动。

### ART22B 开发候选
四张 C 版原始 WebP blob 已精确复用到游戏候选；待完整 L2 与实际玩家验收，不标记 published。

### 最新状态（2026-12-09）
P0-C 四张批准图已通过 ART22B PR #318 合入 main，正式公网验证 run 48238895313 success，玩家确认游戏效果。四张原始母版冻结为永久风格锚点。此前未发布记述是历史记录。逐菜状态及发布证据以 [Dish Art Tracker](DISH_ART_TRACKER.md) 为准；P1 首轮未批准、未入库。

## P1-C R2 · 2026-12-09 · APPROVED / STAGED
玩家明确批准：「通过审核，可以入库了」。四张母版冻结；不重新生成或修改。沿用 P0-C 实际批准 PNG 风格锚点（已核对实际像素及哈希，生成器直接像素条件化未验证）；真实标准配方、源图与处理记录见 [Tracker](DISH_ART_TRACKER.md)。生成 ID 00018455-e4cb-4cc1-8960-8c8efc3b6e6a；源 RGBA 1448×1086，四宫格切分/重采样的 1024 PNG（非原生单图），512 WebP q90；透明边缘、深浅底和32/48/64px实际比较已查看。未修改 P0。独立许可审查未验证。
素材分支 art/p1-c-r2-approved-20261209；[提交 48fdb74](https://github.com/mastercook777/Oddpot-Kitchen/commit/48fdb74e2e2ebbc2a217766db70c140d43d19192)，tree 1d4bef64ec23e5496b66ee6aeb92f61d4d8f7158。运行路径 assets/dishes/<recipeId>.webp；仅严格匹配标准配方及厨具，其他配方保留 SVG fallback。

| recipeId | 厨具 / formulaId | 1024 PNG Drive ID | 512 WebP Drive ID | Git blob SHA-1 | bytes |
| --- | --- | --- | --- | --- | ---: |
| pot_beef_potato | POT / pot_beef_potato@beef,potato | 1NcUZWOMbHLuKPISDlmnk_LSKG2EjDM11 | 1zi3wcbgbvh6XSJS6SEwZSn_Lir20tBrj | 3c5aa1cfec88190568a8da7ccb17b9494db13f8b | 50092 |
| mix_wok_mushroom_potato | WOK / mix_wok_mushroom_potato@mushroom,potato | 1HkhzkkZc7M6GzlucWS-3hnGuWMZeICEt | 18JALGQ6q76qstW4XTV2kvoO-vk3aox3k | 1fa79efd27a7fa7ac6167937b9ee7ad4b32289d2 | 45164 |
| onion_chicken | POT / onion_chicken@chicken,onion | 1aC1_sPUsr_X1KC5oWk5aq4RICbittGzg | 1ZkiUWNWv8TqLURhSbaoF533InQD29jGb | 6ddff8a3453fbeb99d16a7829af7746ae21a226d | 50950 |
| flame_beef | WOK / flame_beef@beef,chili,garlic | 1TxZIZa7nbYU70TN9lZjp5qyk9DdKgFwA | 1oGxfcoG6AzhVtMTjRnwcfcMJBiGR1ikN | df3fef6ab1e35a890ac0372b1a17507e95b9b059 | 45688 |

| recipeId | SHA-256 WebP | SHA-256 PNG |
| --- | --- | --- |
| pot_beef_potato | 9bb5bcc1ebb4894e9bdf08765ee5e42b9a9379f5c10fb8cda87a6aa520cf079a | 6e751f52c516fb8230e24c66719d90f200612f2153c1f1a7512d82f80cfaebd3 |
| mix_wok_mushroom_potato | ea24f1c9a0e15b5d15937e5dec803b3216285d089a8594faa45d75432bfa773d | 6f6a521b26e3308a4d6405a64327420ad1bb57f070d477229b052bfc72509c98 |
| onion_chicken | 1112c1ba22a9eb5143e569740520ad1a0eb9c8a3b7d5957f63de19c1ba50ea94 | 7112e99b78c86923e08c1029b671f6d20fdabd19d3d4017104edc645c3e62c12 |
| flame_beef | 54b739ba6ad26729a1f6fe238fcd57cc354b6244e86d6b6bac8d6079c4618e1e | 75ae6f30e4a1939addd1a7846ddc59a7d082ee84f08d3fb3308874e5fd0fc8f1 |

Drive 原项目目录，不创建子目录、不改权限；唯一前缀 Oddpot_P1CR2_20261209_。归档源图、实际生产指导（不是隐藏生成器 prompt）、manifest、跨批审图板及八张衍生图。
| 文件 | Drive ID | SHA-256 |
| --- | --- | --- |
| source.png | 1lU_TUPMXC_nCsLte5Ejao1nZon1vGepz | 9bac14cc005aba7defe0bdb38a721797e5cefde734776eba90bf79aee0a37c4d |
| PROMPTS.md | 1v9z8-k-5TGQQbddwvo3rBj7YK_MP6vrf | 38dd2a090489e5211d64696006511b218a30899423ab05f5d20146c0401c7455 |
| manifest.json | 1wJaqO1fP927vIe7--lk1N1JwDMjvZZM3 | 6be7f67cd048a375e20f5ebad74f623529fb4dd9cf9e9ee9867e175549344f6f |
| cross_batch_review.png | 1d4w7KRC0BQliFFKhjo_0vbRVJhqjtIEZ | 8ece6f6181f0ca860be54878da7220ed6b257ea17342a3851af855e9ba7ab228 |

实际验证：Drive 12/12 原始文件逐字节与批准本地文件相同；4/4 回读 WebP 解码为 512×512 RGBA、alpha 0/255，实际 Git blob SHA-1 与本地计算相同；GitHub 四路径回读 base64 去空白后与 Drive 完全相同。总191894 bytes。未接入游戏或发布，32px 两炖菜辨识度待开发实际视口验证；不改游戏逻辑、研发3D、品质渲染。开发端应精确复用上述素材提交，验证严格配方回退、在线/离线与 L2 后更新 Tracker。

## P2-C R2 · APPROVED / STAGED · GRILL 补充锚点
玩家明确批准回退至低油光 R2（gen_id 02081ecb-93e2-4edd-8649-c41775a1892a），拒绝后续蘑菇重复感修订 46fa7d01-52c0-458a-a068-4d20760ee820。未再次生成或整体调色；原图 1448×1086 RGBA、1880188 bytes，SHA-256 b386e7d657a1fe3e18e7d54673ddde2c0e08054e901bc59e9d7695f279cf0b87。切分等比居中至1024 PNG（非原生独立图），512 WebP，回读实际解码 RGBA、alpha 0/255、主体长边81.64–81.84%。P0-C 实际参考及跨批对照已查看，生成器直接像素条件化未验证。保留用户接受的轻微蘑菇重复感，深底盘缘与小图辨识仍待实机验证。Drive 12/12 回读文件与本地逐字节相同，GitHub 4/4 运行文件回读与 Drive base64 完全相同。运行图共145284 bytes；素材提交 [a57e741](https://github.com/mastercook777/Oddpot-Kitchen/tree/a57e7415abf9ec5dd7fdfc6d90d84995271ac352/assets/dishes)，未接入/发布。独立许可审查未验证。
玩家明确要求定稿并更新流程和参考；P0/P1 未修改。素材分支 art/p2-c-r2-approved-20261209，tree f27d4e76850c28ab00585362adce0e77c3d2f792。仅标准配方匹配，其他配方继续 SVG fallback。

| recipeId | GRILL formulaId | 原裁块 | bytes | SHA-256 WebP | SHA-256 PNG |
| --- | --- | --- | ---: | --- | --- |
| grill_beef | grill_beef@beef,garlic | 690×450 | 35506 | f29ed756f91bbab1b0b880904f28ee0d5b55c77caf27b26291e82e86baab30a9 | 7fc8636117bfd3ec571f2b0dd2ea9e3b4c5166a2cac539b23a4d3c38ea3fc7b9 |
| grill_chicken | grill_chicken@chicken,chili | 689×452 | 35478 | 6c6e69962506200b4ddc1a6848c6663127979a4faa38900172fe1f1fd6b75c28 | 7f1258649da42f00abdaec153eb1d75e3a7acd7584e2c1d7b6f4a68cd1c75977 |
| grill_garlic_mushroom | grill_garlic_mushroom@garlic,mushroom | 689×465 | 36568 | 557befee72239ec7ee5e9f9fff397d00dfac21cb1c0ae062214ba72316da5103 | aeac757145dc8d7b5e4aed4aeb422ff964d55df222743c1f6224f771e5e79c9f |
| grill_vegetable | grill_vegetable@cabbage,mushroom,onion | 696×460 | 37732 | a33a2ed9d75bc3068a8430da5d1c992e1f1053a8a9d5b2e9f7c163ce46c1ed1a | d0afd29f2c92666149f4cf508d273ecaac958dd1a018b4576ba1dce8cdeb0b44 |

| recipeId | PNG Drive ID | WebP Drive ID | Git blob SHA-1 |
| --- | --- | --- | --- |
| grill_beef | 1bTLd_a-pjZ1tEadFaV5vZXADv-UILta2 | 1khjMpMRYGpf0DTMfjmdKqQNZZTmqxESg | b73928d48fda3cdcb839bcdef098a51de15cf725 |
| grill_chicken | 1t5_9xSXub2kCRH8FfG-lSmU4E4--TPAI | 13I-CBSKZc0CSWYO7sJoOJKXmDOTBlfPL | 3c412aac6b1317cf0cf78b3660d520e4a8e55ba9 |
| grill_garlic_mushroom | 1I-OQaBWhY_XsSQcVsfa6FwHjgRzdC9vk | 1fK-tZuCK_Ts_0_C9I3J7urW9nVYA2Tk1 | 26be27f79c25e6fb66a1d222d1683baf56c3714d |
| grill_vegetable | 16D4DnZZazfydy3xvYVeMnuCLAvkZ0Lt_ | 12b-oUvNw00ymCV93vO50xLfuNkxFFjM6 | 3b0b181b2d981341115c9810d7d488753025bacd |

Drive 原项目目录，唯一前缀 Oddpot_P2CR2_20261209_，不变更权限。
| 文件 | Drive ID | SHA-256 |
| --- | --- | --- |
| source.png | 1encyTpKAkokRjuySOEE0ipo-5n9_PVdj | b386e7d657a1fe3e18e7d54673ddde2c0e08054e901bc59e9d7695f279cf0b87 |
| PROMPTS.md | 18AP5-i6RI8cif2c2AR8V6_vKHiE6Z8Z6 | d7527f0b0d59e26ecaf83b0177c6faedd36b9c9faf148ae6d24d2f09758e208d |
| manifest.json | 1-rtTCvWJTYodngYVokwQ2EaGFrq4dYkG | ce701a111bb56aee106c49550ff0d26d7f5848a60cceca9a260f65c16a7be49d |
| cross_batch_review.png | 1brY4RmeoHvKJsJnLwKufTg3jqBAda_0K | d549dc96e121f7201ac92534eaca0e00e4af5876243a3ab19232441b10198caa |

PROMPTS.md 为实际制作指导，并非隐藏生成器 prompt。开发端待 P1–P4 集中接入后验证并更新 Tracker。

## P3-C · APPROVED / STAGED · 独立生图哑光批次
2026-12-10 玩家上传独立生图聊天产出的四张 WebP 并明确授权入库；全批通过美术审图。源文件均为1254×1254 RGBA WebP（非原生PNG），源字节原样归档，实际执行主体 alpha>20 连通区域清理、等比居中1024 PNG、512 WebP q90；未生成式编辑、未调色。四张运行图实际解码 alpha 0/255、主体长边420px（82.03%）；P0/P2 八张实际批准PNG哈希与 Registry 一致，已进行同尺度、深浅底、32/48/64px并排审查。低油光与风格一致性成立；菌菇及洋葱排列稍规整属已接受小瑕疵，深底与小尺寸仍待实机验证。新聊天+哑光指导的组合经本批实际产出验证可用，但未进行有效独立控制变量实验，无法归因单个因素；外部生图聊天真实生成ID、隐藏提示词及参考图实际条件化不可核验。Drive 15/15 文件实际回读与本地逐字节一致；GitHub 4/4 运行图回读与Drive base64一致且blob哈希匹配。总157904 bytes。素材提交 [fc715e0](https://github.com/mastercook777/Oddpot-Kitchen/commit/fc715e033d985705f214ed308169c751c499d091)，未接入/发布；独立许可审查未验证。
素材分支 art/p3-c-approved-20261210；tree 9c8d65a3e1015f11b0c6d45ac2da92253ccd30d4。运行路径 assets/dishes/<recipeId>.webp，仅标准配方匹配，其他配方保持 SVG fallback。原始输入为用户上传的独立WebP，不冒称原生PNG或已知gen_id。

| recipeId | GRILL formulaId | 源 WebP Drive ID | 1024 PNG Drive ID | 512 WebP Drive ID | bytes |
| --- | --- | --- | --- | --- | ---: |
| grill_fire_beef | grill_fire_beef@beef,chili | 1Jwacavpi1xQL6g_wcQFGaYo1f1D69_Dx | 1xgdUAUFJ2QEs5l3qXc_iLQaN8LKzEiD1 | 1KF5LsGNt57ts8YT0VZEqtzOfAZxCeBqL | 39648 |
| grill_sweet_chicken | grill_sweet_chicken@chicken,onion | 1AZYfJaa1N4vna6ZU7tWDCHRTwJE2aLf1 | 1IFK5n3VPBrEZ9oyU3iCJqfvk1wpjA5qe | 1DPmhbXQHzNi1FdrPnkkN0dz5VDTaYZ2p | 38038 |
| grill_forest_beef | grill_forest_beef@beef,mushroom | 1-4soBBcBWD4otjqZ5-VU-en9UiQ1r8rC | 1o8FQVvxzACmXpIjGDLKYZVRn2wbyN1H0 | 1jCo06jxbVdzChRLgWf-IJEepeKT76ebD | 38048 |
| grill_garlic_cabbage | grill_garlic_cabbage@cabbage,garlic | 1m4Q_YH7K0QOZq3ayQrxhFmdi5qgU0dfG | 1OOGhBh3im_OOBqbLjwYLk-8oYqPCzrN4 | 1YIUraK-wLGgko5iM1sds-r9eKgsxpQw- | 42170 |

| recipeId | SHA-256 源 WebP | SHA-256 PNG | SHA-256 运行 WebP | Git blob SHA-1 |
| --- | --- | --- | --- | --- |
| grill_fire_beef | 998ac94c9771aa96f42dcc3e93d87d8171d069776561792b0bad3edeb06dbff3 | e839ad27c1b4fe52bbab256cf412ecae5dc08db354e45c8d35c7690aa220cccc | 52a45c3e58023a7469c7977d25111c15d1b9f38c2889c00218c75921782895e3 | f15801f62ce6d962445789c88cb91d2bfa4241cd |
| grill_sweet_chicken | 7fd08031e10efae84981d0a2278b8ba31b400b31aa953962cfb4e83b4a443533 | 915986e199d07c82b0ba00c7f9b0ba8cc023cace0a789e2133ae50e8cb625078 | 55321eea766c8e5f2c846fab79fb1a0ef7fc42101415dec4ad8ab66ce78b84b1 | 55cbd010bce5800ad2c96921e2b1c072febfa7d4 |
| grill_forest_beef | 01fec25d6c6532cfa45712395f472241d4ee3a61a9c0f89be4c7bb0ecd0516d9 | f58c5d73a7bade7554457f439abbf1efd9e6745c45a419d7c5c1f486b2cc2cc0 | a8824738bd5e9189fa11548075320c07157ca315c0070c1857ea517f16257ad6 | 46c574af72a9155bde761ee2e61ca635b4fe7ced |
| grill_garlic_cabbage | 9914666764a459365bf7fc308d4059f41564780500b29ca1b8509038ac6ef58b | 6d67f188524fa1d7efbd5d94f40c370b6e03ed98653eee1dc0abd7907ae6ad99 | 2f44944d3bb2791a7291bd1310d79f18b6ad9971ba40190dd3e4e3a2f1dacb2c | 83475650f16a6847acdcaeead054a934cc8639fd |

Drive 原项目目录，唯一前缀 Oddpot_P3C_20261210_，未变更权限。辅助归档：
| 文件 | Drive ID | SHA-256 |
| --- | --- | --- |
| PROMPTS.md | 1tejCYMui30jqESNk16Rzg1YgEMbXbGbB | c19dfd1b0da9d642816721327d8529c12655942b9ebe80c51fe6fb1f53336a46 |
| manifest.json | 19NTFrG-D5A7ilB00KfrqFyYx49daudWK | 7b1673970dffd36f7330b4689cefdc6c9f9d1796bdb3abaffce413a0df575bcd |
| cross_batch_review.png | 1yA44951tjYPtkQVylORMXtymIxHgBT1C | 8a5a5c2fcea4fa70ca3166693fd7f9f7b4d532fc2c38064a652df574b9fb76ed |

PROMPTS.md 仅记录提供给用户的制作指导，而非外部生成器隐藏提示词。P0–P2 未变更；P3批准图可作为后续哑光补充参考，开发接入后补实机证据。

## P4-C · APPROVED / STAGED · 首轮集中接入素材齐备
玩家 2026-12-10 明确批准四张并授权入库。2026-12-11 续接核验：沿用现有素材提交 [0eeb40d](https://github.com/mastercook777/Oddpot-Kitchen/commit/0eeb40d2d53fe6cf96e28adce8eb75a13596d0ee)，不重新生成、调色或重复提交。独立生图原始1254×1254 RGBA WebP保留，按归档制作记录做主体alpha连通区清理、等比居中1024 PNG及512 WebP q90；实际回读12张图解码均RGBA、alpha 0/255，运行图主体长边420px（82.03%）。Drive 15个归档文件全部回读；四张源图SHA-256与用户原上传一致、12张图和两份辅助文件SHA-256与manifest一致，manifest自身SHA-256已登记；8张审图参考母版及两张提供的参考图集SHA-256与manifest一致。实际查看跨批对照板（深浅底、32/48/64px），哑光、器皿及食材身份符合要求；牛肉数量、蒜片排列及烧烤节奏稍规整属已批准小瑕疵，实机辨识仍待验证。GitHub四张运行图回读与Drive base64逐字节一致，blob SHA-1与本地计算一致，共174766 bytes。隐藏生成提示词、生成ID、参考实际条件化及独立许可审查未验证。未接入/发布。
素材分支 art/p4-c-approved-20261210；运行路径 assets/dishes/<recipeId>.webp，仅标准配方匹配，其他配方保持 SVG fallback。P0–P3 未变更。

| recipeId | 厨具 / formulaId | 源 WebP Drive ID | 1024 PNG Drive ID | 512 WebP Drive ID | bytes |
| --- | --- | --- | --- | --- | ---: |
| mix_wok_beef_mushroom | WOK / mix_wok_beef_mushroom@beef,mushroom | 1KpD78NgbetcaQfSaUj9dxc4zTNHVvx2Y | 1VO7jJ7Y9nTeWOWypQ8kckbTGp5xNqNWe | 1BfcaOfjtjdloC1p5qVrdouoERLCBUKHE | 47272 |
| garlic_beef | WOK / garlic_beef@beef,garlic | 1mNy_zrg5C0uGdvhJV4ZFc26M-huaMCpN | 1ZTFULH4WU5F_geOZOTZg_ndrtbpgQ3LK | 1PuMXgZCzoARtVWxoQgMupTjgtKjV9pHR | 50732 |
| grill_fire_potato | GRILL / grill_fire_potato@chili,potato | 1pOCSxhYiay7zCGZkNX07XZHLH2ZkOzYD | 15UUn2oMPqWtGOCiOKdSo5-86OzInKkhd | 1HEun4e-Y-vbo6C6Fh-H7sRzqqy3JcjLe | 35976 |
| grill_hearty_chicken | GRILL / grill_hearty_chicken@chicken,potato | 1lGn-6HUcl6N0uSIl0vIpi2VYrpcxbQjK | 1tP_jjK1lX4aA5gpFHoukyVREh5jXw5tN | 1I8SeIGKvEhpxjaZvR3Bu_nwHjhxVZFMr | 40786 |

| recipeId | SHA-256 源 WebP | SHA-256 PNG | SHA-256 运行 WebP | Git blob SHA-1 |
| --- | --- | --- | --- | --- |
| mix_wok_beef_mushroom | 071c0a7ffd92a92431a2d17efd2f16645a0182fb54337eb08bc23d1e73f15bd0 | 208d41658ab4ebb0adb0880c6d8dee9195be1f6389346faebf2668dbd59930f2 | 2fb1522a450bffdeb00c7d8122a763de0d316dc24868cc6b6ed770441672a406 | 25667b4294bb1d25d816a1d5c7ff72897c7d1c69 |
| garlic_beef | 4783f66545974c814fc2c6f4711e3f558e34b952034d598c3fdd198e74d17c66 | 743ab8efe0e64b4d1a5cd4ef201e1cd468dcb4ad167021d8c64115b5f2ea94c5 | a26fea07d24267b1567411b1fd403c7d1fa7dd60ee93753a59cddd41349dc33f | 72342fdf0e60fca67649a78757c99eec8c403e57 |
| grill_fire_potato | 0e36980c7bcdd637a60e739f604169134f0ba83d3e407913b0957ee219e042e3 | 0b86163ce43e5e198c49e95a723c0858018ec5bb7fc272623b1d843084c4bddb | c682fe637771f9058732d5c1f5a951a1886f5030e3e8ba0dcb29ddf2a7e7f1e3 | 74e35911aa1d467b0bb199c3d147b217be7d30c9 |
| grill_hearty_chicken | 1fd9dd88853f8cfd8431c5bd9a514fe5761c9f27d621f1f3bfd6f0ce07a82d8a | 9c2ec193c81d92215a2c65d9223a2755abdc48df78d1e95a5033557c4034391b | 9c2c8bb6265cf5d4815652f6367a0089d82c9f01656e0094281e345f6f5e026f | 98d69bb65ee77c4873f8b27a4b6c996702dd71e5 |

Drive 原项目目录，唯一前缀 Oddpot_P4C_20261210_；续接未改变权限或上传新文件。辅助归档：
| 文件 | Drive ID | SHA-256 |
| --- | --- | --- |
| PROMPTS.md | 12JMZ4wdj58tPDO09GeN2LW9jn8ZBxZ_b | ef76d6a968bf9e11ee337849de87a53c8554910bcf008fa758f3c4485ee1fbbb |
| manifest.json | 17zqK-6rsCHBASr2veNJPRLO4XSoSyJE0 | 8b736133d69b934ef2fddcbe92c94e71f98223b2c2af5b4204c469bcfbc35219 |
| cross_batch_review.png | 1U_4XX4J32nPmM5yQfcN2SFHGO81WughN | 886a0c5766f50d6eb0a2d7af264c1b52b1e0ac967afa3ef312ef786a808ab124 |

PROMPTS.md 为已知制作指导，不是隐藏生成器提示词。开发端待统一接入后补发布及实机证据。

## ART22E · P5–P10 首章标准料理

2026-12-12 按玩家授权代验。真实配方、透明边缘、批准锚点及深浅底小图对照通过。内置 ImageGen 生成独立源图，按主体等比居中并输出 512 WebP q90。归档原图、母版、提示词、审图板和完整 SHA-256 在制作机按批次保存。Drive 传输仍待授权。

| 批次 | recipeId | WebP bytes | SHA-256（运行 WebP） | Git blob |
| --- | --- | ---: | --- | --- |
| P5-C | chili_meat | 45692 | aef5e90cdb6c6a658cfe1fb9596f43153ea2cdeb8a90a2bf35e92fc6caae0219 | 543dc3ee87f49ace844e3b23b5a2ab58ac88187a |
| P5-C | wok_garlic_cabbage | 44280 | dd17eb85ff5f07763f00a2e5b19c91c09c02c17cbe6bf1310163c9857ae9a0c0 | 71b769989388d5b8c5ff6f05003343d2ef3d88bf |
| P5-C | wok_beef_onion | 44124 | 95dc6f407d6da3ba0c14ef3c98bf956977acac533cfdcf94a630351b01c02f64 | 439e89595811ecafe3c180effdf35fc088d1f93b |
| P5-C | potato_stew | 40612 | 30ea84033b0a4688ad041f317515cbcf073b205e5bc4d055befdb2a68ab47f3e | 5de9d9eaf244595792aa814ef30281bdacb5387e |
| P6-C | wok_chicken_mushroom | 45624 | 52046ae483e44c9ca34815240c77da1743c28b818623c282eaae8bb0a3d7df95 | 8dacef3d291e52dc46f09ffd1cae49738a65a95c |
| P6-C | spicy_mushroom | 44764 | 9fd2f806bb091a8dbb620db8329a215eda0d694e0003e341b09b8863243db35a | fcf52c343f74b10ffde285032b1c9225b39b770a |
| P6-C | chili_potato | 41328 | 65b439cedf8f0da755d18d6c1df7593c88c34cc2a878f88226257798c822345b | a5dc430bf2d58fbcae15f3a578cadf7a98f0515a |
| P6-C | woodland_pot | 48612 | 010bee8a268b6e6ee44f7b7fe0c3f0b3b45753ace2fd05a9189068366a805eae | f4a6df9c4f7654c87f3dd114c1cb1575200bd150 |
| P7-C | mix_pot_beef_mushroom | 49350 | 6926a108105b9af4024a2c990e1efb5ed42c30ed24e181de48ed86cb5e701bd4 | f6cebccbd48a922e16d16972232a9e7f11470525 |
| P7-C | pot_beef_onion | 49922 | a71414d54ca633e8df53f2ca77e527a7a3f5e8ae4c9bf0a07b4a1f8c6e4771db | fbb94dc10141a3281b8c78fb417c4ce826759914 |
| P7-C | pot_mushroom_onion | 45540 | c772fa3ba6c882bc4649845af0dee3ea7daac10c45596256787881fc18a399dd | 631cd00533fc99ceb5396c37b56514cb69133269 |
| P7-C | mix_pot_chicken_potato | 45928 | 262b112b3c8f18b3828a1c156a8c163c759f66265c6fa169c72a694f11378078 | f504d69195be54bf78bc8930874bd058419e7b6f |
| P8-C | harvest_stir | 43822 | 4c1a52e887d00a6da7d8307e50d1888148829e98a59fcbe6e916fb744c600676 | 2b9919250fc9a0e9e690138c4972ca15822cb5e8 |
| P8-C | mix_pot_garlic_cabbage | 48036 | b9929dedeb047b2776b698ce478cd467201e2e35046629c0aeeb95c351f43ce6 | 285dbeec22e5b9ac88001cf21f69bd1b6aee2cee |
| P8-C | ember_pepper_wok | 42280 | 748df7603c0d14e902fb542cef2bb27d4ed77742991e118d96eb704df00113a5 | 12a802e1d733eea0afbc0289700abafe00fc8768 |
| P8-C | ember_pepper_pot | 45100 | 99bf15e07d740b8f15dfa52b7409c9dcf8b4e29a35b93d1a3f1738411d7c5d28 | 1feee633e279b4023d2f589df59de6eb6fee90c4 |
| P9-C | nectar_cabbage_wok | 40624 | 7aec0826822e8740b7ef086c5496c4b41a0bdcefb38798c97b6e927458a3df1e | e330c6d283ce22d297297e5c65747ba328e5865b |
| P9-C | nectar_chicken_pot | 45648 | 66bd646c86046cf5fdb2a1d03ef29ad7d5fc830d04623f5c86b68f2af0f20c1d | 543e18a526da7293360344c78bda56d1d53580c8 |
| P9-C | sour_chicken_wok | 42366 | aeea9e096b326abb504b987e9aeb4b14e8b8d94b83b4f3b64a4436b484393a9d | 03ce9f30ad809eddc2d2498061864ef6997a6628 |
| P9-C | sour_potato_pot | 44712 | a5318f3e8bd55c1e659eb3d97ff6be687c56c5a17b768dbfb9e9a237119a6ad5 | be6fa6740de1f1beb1b6da53ca5113e964c36345 |
| P10-C | mushroom_heart_wok | 39498 | 44eb39ddd214a9499d43ecd44cf8c2cb0c7753090202d59afae8b45b3f293c1d | 39ffad69d32f8655a0c28216465f9b7f6869c26d |
| P10-C | mushroom_heart_pot | 48432 | 22d0b4a7ca1c815726ee6068c6c4623853e6289365010141e29090498961357d | 017104277b6c623798e09e9931779dd87ab385d7 |

GitHub 运行资源提交已逐批回读。P5 [8d2475d3](https://github.com/mastercook777/Oddpot-Kitchen/commit/8d2475d32b430c2423ddb74f9e00000cb3f85694)、P6 [578b0496](https://github.com/mastercook777/Oddpot-Kitchen/commit/578b049623c31cb1b1814ef716d9930cbe5ffc0a)、P7 [85943bc4](https://github.com/mastercook777/Oddpot-Kitchen/commit/85943bc486a05ab937e81f9e1e79aa74ea271d65)、P8 [97a9efbf](https://github.com/mastercook777/Oddpot-Kitchen/commit/97a9efbffc68c1bb70a5aed0db060eab8ea730fb)、P9 [f5823214](https://github.com/mastercook777/Oddpot-Kitchen/commit/f58232147c7c69b7ca617588d36150711d8c9298)、P10 [fdcbc16a](https://github.com/mastercook777/Oddpot-Kitchen/commit/fdcbc16a8edddcf09848a6c85eb5b696603d14f9)。

### HL1 · 炉火旅记（候选）
- hearth-valley，原创 ImageGen 输出 1672×941 PNG。生成任务 exec-6fe6ae5b-dd40-402a-bb50-87ca2d25a431，林下橡果灯、蘑菇、谷地溪桥、风车与蓝铃花，留出中间竖屏。母版 SHA256 9C5DBB758D17A3FDB4050C1AD975DACD365CC37A964E05B23FCB2E013D749784。运行版为原尺寸 WebP，assets/brand/hearth-valley.webp，405960 字节，SHA256 C7987459420015776079146C80BC2A6832A6C69EF1A1B2192EA7EFAADC056898。仅 CB3 宽屏框景使用，夜晚由 CSS 调光。母版在本机，未做 Drive 中转。无第三方原画引入，未作独立许可审核，待玩家验收。
- 3D 新增场景资产为代码生成，见 src/three_hearth_trailhead.js、three_hearth_diner.js、three_hearth_cover.js 及相应场景模块。无新增外部模型和骨骼。时段、指南针、路线及铜勺茶杯图标为内联 SVG。沿用旧 Logo、角色和已批准料理原文件。桌面与小屏浏览器已核验，真机与长时资源开销未测。

## ART37 · 驿站与云港

- 新增主厨两张与麦粒三张透明表情、七类遗迹守卫、驿站与云港实时场景。运行图、来源、原始提示词、文件指纹与机位检查见 [终章美术记录](ART37_CLOUDGATE.md)。原站私测候选，真机、画风和节奏待玩家验收。

## ART39 · 明早见

- 主厨与阿火各三张表情，20 个首日实时镜头，四段器乐和主厨试录。见[制作记录与指纹](ART39_STORYBOOK.md)。ART39A 已撤回主厨试录。阿火未录，当前角色均以文字与动作演出。

## CLOUD01 · 候风亭

- 餐厅与人物均为项目内程序建模，未引入外部模型、纹理或骨骼。见 `src/three_cloud_diner.js`、`src/three_cloud_people.js`。沿用 ART37 云港浮岛、飞艇、麦粒和面包，新增候船木台、招牌与风帆、货梯、归航灯、八人长桌和竹编蒸笼。六位本地角色接入既有步态、表情与工作动作，卸货工和织工沿用真实用餐过程。
- 仅新章使用该场景，二维回退在 `src/cloud_diner_assets_v015e.js` 与 `src/pixels_v041.js`。两种视图共用角色与进度，归航聚餐不新增座位、订单或雇佣。专项见 `tests/cloud_diner_scene.test.js`。本地浏览器已核验横竖屏剧情、升级、营业和末宴构图，真机性能与观感待验。
- 航路沿用项目云港码头图与现有厨具，程序生成高空稻田、浮岛水渠、驳船残骸、三翼风暴灯塔和两种头领。三维场景在 src/three_cloud_voyage.js、src/three_y3_forest.js 和 src/three_y3_enemy_models.js，航帆、机关、碰撞与二维提示共用 src/cloud_navigation.js、src/cloud_voyage.js 的坐标，不引入其他地图或角色原画。
