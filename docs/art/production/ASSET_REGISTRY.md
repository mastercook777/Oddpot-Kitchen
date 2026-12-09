# Asset Registry
每项登记 asset ID/type、逻辑ID、源模型ref/配方/prompt、Drive file ID/哈希、运行路径/哈希/字节/格式/尺寸（3D另记原点/包络/面数/材质/骨骼/clip）、许可、衍生关系、审核状态、消费者、staging/合并/发布/玩家证据；未知写未验证。原图不可覆盖。
| 资产组 | 已知来源/状态 |
| --- | --- |
| Cozy V1 Logo | [3D基线](../../ODDPOT_3D_STYLE_STANDARD.md) / ART07，已确认母版冻结 |
| Kett/阿米/伯罗/啵啵 | [角色SOP](../../ODDPOT_CHARACTER_ART_PIPELINE.md) 历史证据 |
| 阿火/小芽/小炭 | [NF03A1](../../NF03A1_CORE_CREW_PORTRAITS.md) 批准素材来源/staging |
| 17种食材 | [ART20](../../ART20_INGREDIENT_ART_SPEC.md) 同源生成记录 |
| 四张料理Base | [队列](PRODUCTION_QUEUE.md) A 版 WIP [历史候选](https://github.com/mastercook777/Oddpot-Kitchen/blob/art/p0-dish-base-20261209/docs/art/production/ASSET_REGISTRY.md)，未批准/未中转；C 方向获确认，正式 C 候选 WIP，四张已生成并本地预检，未批准/未入库 |
本表为现有资产索引及新资产登记模板，不替代既有manifest；本L0不重新核实历史逐项上线状态。

## P0 C · 2026-12-09 · WIP
遵循 main e653da7 的方向 C 规范；参考实际批准立绘 rabbit/boar artRevision 2（素材源 commit 7c32d2a125c63c59cb620ce2adfe3b3897cad37b，实际路径 assets/portraits/rabbit_bust_neutral_v1.webp、boar_bust_neutral_v1.webp；blob 491c51cd64038fb8d010944eee48b9bf7399be1a / 88ee0fca6f73f480b69293478ac06175b57bc5a1）及 main src/ingredient_icon_art20.js 中 chicken/garlic/mushroom/cabbage 的实际 WebP 像素。均已目视查阅；生成器是否直接像素条件化未验证。提示：方向 C 暖色厚涂大色块、克制纸感/油光、约45°、左上光、统一手作奶油釉陶器和真实标准配方；无额外食材/特效/文字。ImageGen 源 gen_id 6a32261d-0022-4346-8487-eabcc7a52495，文件 file_00000000d5788211821b2fc1bdd51523，1448×1086 RGBA PNG，2191031 bytes，SHA256 e7a3ed362c851b617a47070071d97dd004260f74191e572ae0bcc7ed2c68ed79。四宫格切分：alpha>20 最大四连通主体，各自扩边3px保留软边，清除孤立杂点，等比居中至1024 PNG，非原生1024单图；512 WebP quality90，解码 RGBA alpha 0/255，alpha>20 bbox 长边424px（82.8%）。实际深浅底及32/48/64px预览已查看；未实机测试。生成来源已记录，独立许可未核验。

| recipeId | 标准 formulaId 后缀 | 原裁块 | 512 WebP bytes | SHA256 WebP | SHA256 1024 PNG |
| --- | --- | --- | ---: | --- | --- |
| mix_wok_chicken_garlic | mix_wok_chicken_garlic@chicken,garlic | 631×494 | 53548 | 2cdd48ff355f754089a03a6e3d1a24fc58ee80c9c10eba84a56c306c176d05a1 | 15e7e00b5b3a1449b591bff7c5fe4ea0a5da672f6dd65b260c6c599eb54dd1a4 |
| chicken_stew | chicken_stew@chicken,mushroom | 596×519 | 56322 | 1d2c022c5af068e4bc5e49591b5ea34ce22b695bec853dfd55aa94f46fc9626b | 2ffcda3c51ea8c99378ea5ac308798c265860af0e58dcb2d973aa7b494d8917a |
| mushroom_stir | mushroom_stir@garlic,mushroom | 633×494 | 53568 | 85c325293c913478bb82c45aabcfbd8a70be343a8e78a347e77082692968edca | 499b77128c1b4e2cde0e33fe95add4bb12d4d7bb6f0abfdb894daa50ccfb646f |
| veg_stir | veg_stir@cabbage,mushroom | 641×497 | 53010 | cef34fe2a7e283427d54666e42cd9d1d385293e3c3f389d3988b0fe546e97176 | cb03ee05a7255f16d50809d32235cbad4eaa865b482db13a5f81f1847cc03b29 |

候选运行路径 assets/dishes/<recipeId>.webp，尚不存在。消费者计划为菜单/替换候选；配方不相容保留真实装盘 SVG fallback。A 版不替换、不复用。母版 WIP 待批准；Drive ID、GitHub 二进制回读、合并/发布及实机验收均未发生。批准后按 SOP 中转原图、母版、提示及运行文件并回读验证。游戏逻辑及研发3D冻结。
