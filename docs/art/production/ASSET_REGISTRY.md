# Asset Registry
每项登记 asset ID/type、逻辑ID、源模型ref/配方/prompt、Drive file ID/哈希、运行路径/哈希/字节/格式/尺寸（3D另记原点/包络/面数/材质/骨骼/clip）、许可、衍生关系、审核状态、消费者、staging/合并/发布/玩家证据；未知写未验证。原图不可覆盖。
| 资产组 | 已知来源/状态 |
| --- | --- |
| Cozy V1 Logo | [3D基线](../../ODDPOT_3D_STYLE_STANDARD.md) / ART07，已确认母版冻结 |
| Kett/阿米/伯罗/啵啵 | [角色SOP](../../ODDPOT_CHARACTER_ART_PIPELINE.md) 历史证据 |
| 阿火/小芽/小炭 | [NF03A1](../../NF03A1_CORE_CREW_PORTRAITS.md) 批准素材来源/staging |
| 17种食材 | [ART20](../../ART20_INGREDIENT_ART_SPEC.md) 同源生成记录 |
| 四张料理Base | [队列](PRODUCTION_QUEUE.md) wip，四道各一候选；见下方本地预检，未批准/中转/入库 |
本表为现有资产索引及新资产登记模板，不替代既有manifest；本L0不重新核实历史逐项上线状态。

## P0 Dish Base · 2026-12-09 · WIP
源：ImageGen 四宫格第二套（gen_id 92f51f75-c0ec-4e0a-889f-84b80763c2be），真实 RGBA PNG 1312×1199，SHA-256 745685c164e1da179464b421bd7edc9b49b956ca04a70b9f9628aca06ed80bf1。其他三套不登记为生产资产。参考 ART20/ART22A 及 Art Bible 文字，未使用实际模型参考像素。提示要点：45°斜俯视、左上暖软光、半厚涂、手作奶油陶器、炒菜浅盘/炖菜深碗、食材依标准配方、透明背景、无文字/额外特效。生成来源已记录，独立许可审查未验证。
本地预检：四等分后保留各主体连通区域及软边、清理外围杂点、等比居中；1024 PNG 是从约600px 原裁块重采样的审图候选，非原生1024单图；512 WebP 质量90，实际重新解码RGBA、alpha极值0/255，长边占83.6%，深浅底及32/48/64px对照已人工查看；未实机验证。

| Recipe ID / 标准 formulaId | 候选运行路径（尚不存在） | 原裁块 | 512 WebP bytes | SHA-256 WebP |
| --- | --- | --- | ---: | --- |
| mix_wok_chicken_garlic / mix_wok_chicken_garlic@chicken,garlic | assets/dishes/mix_wok_chicken_garlic.webp | 609×445 | 50104 | 44da95a0402908dedc869e7c5f5e3a2f4ed718218337e48998b2f5018afe5c70 |
| chicken_stew / chicken_stew@chicken,mushroom | assets/dishes/chicken_stew.webp | 597×528 | 51930 | 3600aa39cc9d177a2974cee7be61487ced161c92c5a07671bf1d54baacd012da |
| mushroom_stir / mushroom_stir@garlic,mushroom | assets/dishes/mushroom_stir.webp | 612×461 | 48818 | 099005b2804ab35ae6de4851d095e973e4eecd917cf540560b63fa3c47cf36b8 |
| veg_stir / veg_stir@cabbage,mushroom | assets/dishes/veg_stir.webp | 617×461 | 47668 | ff3e6180bfaa90727b90481784733a2c8fa4225cfa758c112d220a0ab86903b1 |

状态：WIP/待玩家审图；Drive file ID、正式母版、运行资产回读、合并、上线、玩家验收均未发生。消费者计划为菜单/替换候选；仅标准配方确定相容，其他配方由开发端审查并保留真实装盘 SVG fallback。研发 3D 冻结。审批后按公共 SOP 归档原图及提示、处理并验证实际字节、暂存运行资产；不得用本地哈希冒充 GitHub 回读证据。
