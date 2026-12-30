# Oddpot Kitchen · START_HERE

## v0.16-CB3-CLOUD02 · 候风亭的末班船
[首章与第二章](https://mastercook777.github.io/Oddpot-Kitchen/?render=3d&cb3=1&build=cb3-cloud02) · [直接赴约](https://mastercook777.github.io/Oddpot-Kitchen/?render=3d&cb3=1&build=cb3-cloud02&sample=harbor) · [连续实玩与改动](CB3_CLOUD02_SPEC.md)。试玩沿用首章收笔的独立槽，继续会回到原进度。正式进度从首章手记过门。建议用新浏览器环境从标题赴约，留意传菜索、蓝帆、夜航回执和灯塔。发布状态以同批 PR 和同 SHA 的 Pages 实测为准。

## v0.16-CB3-ART25 · 炉火旅记
[炉火旅记 · 试玩候选](CB3_HEARTHLIGHT_SPEC.md) · [CB3 入口](https://mastercook777.github.io/Oddpot-Kitchen/?render=3d&cb3=1&build=cb3-art25)。先测森林红针与擦身、听火手记、第二夜奉茶。正式发布状态见本批 PR 及同 SHA 验收。


## ART24 · 炉边的山谷
[标题升级与验证](ART24_TITLE_SPEC.md) · [主游戏](https://mastercook777.github.io/Oddpot-Kitchen/?render=3d&cb3=1&build=cb3-art24)。合并与公网结果见同 SHA Actions。后续回到首章经营回归。

**美术生产入口：** [Art Pipeline 2.0](art/README.md) · [首批料理需求](art/production/PRODUCTION_QUEUE.md)。2D/3D/技术美术分工、沿用Drive中转；仅L0文档治理，不代表游戏版本或资产变更。

## ART23 · 第一章探索模型
[批次规格与验收](ART23_CHAPTER_ONE_ASSETS_SPEC.md)。孢子怪、菌王、神秘商人、采蜜旅人和温泉晶簇使用专属 3D 模型。正式发布状态见本批 PR 与同 SHA 验证。下一阶段回到 Narrative Foundation 与 Chapter 1A。

## ART22E · 首章标准菜品插画（已发布）
P5–P10 已接入首章 42 道标准料理。[规格](ART22E_HEARTH_DISH_ART_SPEC.md) · [PR #330](https://github.com/mastercook777/Oddpot-Kitchen/pull/330) · [公网验证](https://github.com/mastercook777/Oddpot-Kitchen/actions/runs/48947402298)。

## ART22D · 20 张料理插画（main / Pages）
[规格](ART22D_DISH_INTEGRATION_SPEC.md) · [PR #329](https://github.com/mastercook777/Oddpot-Kitchen/pull/329) 已合入 main d9ac47f9。20 张已接入，Pages 和[同 SHA 公网验证](https://github.com/mastercook777/Oddpot-Kitchen/actions/runs/48707153803)成功。[main CI](https://github.com/mastercook777/Oddpot-Kitchen/actions/runs/48707153716)的蒸笼 WebGL 断言失败，L2 尚未完成。ART22C 已获玩家验收。

## ART22C · 正式菜牌与品质卡精修（候选）
[规格](ART22C_MENU_CARD_SPEC.md)：用户认可 C 版料理图片，统一正式菜单和候选卡的五档色材、全宽品质抬头，正式菜牌恢复真实网格，保留规则和已批准图片。待完整 L2/实机验收。

## ART22B · 料理插画与品质渲染（已发布）
[规格](ART22B_DISH_QUALITY_SPEC.md)：四张批准 Base 接入菜单/替换，三档基础品质与五档稀有度独立表现，保留 SVG 回退和原规则。main c5e0f0f、CI 48238895301、公网验证 48238895313 均已成功，玩家确认料理素材方向成立。

## ART22A · ART22 玩家反馈修复（候选）
[规格](ART22A_MENU_PREP_REPORT_SPEC.md)：菜单熟制成品图与真实品级、备餐文字对比、恢复紧凑结算布局。仅正式 CB3 表现；无规则/存档变化。候选需完整 L2 同 SHA 发布及主观验收。

## ART22 · 功能界面场景化（发布候选）
[规格](ART22_FUNCTIONAL_SURFACES_SPEC.md)：真实菜牌/手记/木架与伙伴名册/营业账本、成长页材料化，正式 CB3 范围；保留实际 Cost、菜位、工艺、库存、交易、解锁与旧入口。ART20/21 料理研发已获阶段验收冻结。候选等待完整 L2 同 SHA 发布验证及玩家主观美术验收。通过后按 ROADMAP 核查剩余角色、怪物与资产，不扩章节。

## DEVOPS-04 · DevOps 2.0（设计稿，待实施）
[规格：风险分级测试与快速交付](DEVOPS_04_DEVOPS_2_0_SPEC.md)。玩家已看到 ART21 顶对齐补丁；#310 已合并，公网验证 48074496270 success，main CI 48074496562 撰写时仍运行，以实际 Actions 为准。下一工程候选：拆 WebGL、快速专项、保守风险分流、可追踪构建身份；尚未切换现行 AGENTS / DEVOPS-03，不改游戏或 CI。

## ART21 · 首启体验与资源管线（发布候选）
[规格](ART21_FIRST_IMPRESSION_SPEC.md)：玩家确认 ART20 作为美术基线；采用原始三人主视觉、双尺寸 WebP、同源 Three.js r170、实际首帧后淡出 Loading、异常静态标题、真实角色立绘解码复用。原玩法、存档和 ART20 外景不变。PR #309，完整 L2 及玩家真机/国内网络实际体验待验证。

## ART20 · 厨具结构校正与奇幻食材美术统一（正式发布候选）
[规格](ART20_INGREDIENT_ART_SPEC.md)：四厨具炉台接触及轴线修正、17 种共享 3D 食材与透明 WebP 图标、切配与火候表现统一；玩法、库存、存档不变。候选 41caad3 [专项 CI 48025904948](https://github.com/mastercook777/Oddpot-Kitchen/actions/runs/48025904948) 成功：916/916 Node、生产构建、真实 WebGL 四厨具及 320/375/390/430 布局；截图制品 16152567013。L2 PR/main、Pages 和同 SHA 公网待实际成功，玩家真机与主观美术待验。


## ART19 · 料理体验重构（候选）
[规格](ART19_COOKING_EXPERIENCE_SPEC.md)。ART19 正式 CB3 料理研发：连续备料空间、收敛镜头、切配食材、锅内落位与成品色泽；原锅具形态、库存、玩法、存档及旧入口不变。真实专项 48004492191 通过（320/375/390/430 备料，375 炒锅，三宽出品，实际可见食材径向包络 0.705，收录一次）。四厨具完整回归、主分支 CI、同 SHA 公网及玩家真机体验分别待验证。
2026-12-08。

## ART18R · 沉浸式料理工作台重构（候选，未发布）
[规格](ART18R_RESEARCH_REBUILD_SPEC.md)：连续室内空间、真实方向阴影、实体备料盘、四列纵向食材柜、明确选择顺序、同源非像素食材及烹饪/出品视觉。保留原规则与存档；当前候选需实际画面、小屏操作验证及 L2 正式发布。

## ART18 · 料理研发 UI 去菜单化（候选）
[规格](ART18_RESEARCH_UI_SPEC.md)：备料架、实时火候 HUD 与出品收录采用统一木质/手记表达；保留 ART17C 真实转移及原有规则。候选待完整 L2 与真机。

## ART17C · 实体食材连续性（候选）
[规格](ART17C_RESEARCH_TRAY_SPEC.md)：开锅后待用食材保留于真实托盘原槽，实际下料/穿串时使用同一食材 mesh 转移；直接恢复及减少动态效果不新增转移动画。保持库存、火候、操作与存档。ART17B 玩家认可；ART17C 候选待 L2 与实机。下一步功能界面去 App 化与资产统一，按实际画面反馈推进。

## ART17B · 研发连续镜头与备料反馈（候选）
[规格](ART17B_RESEARCH_FLOW_SPEC.md)：正式 CB3 3D 备料→开锅及返回备料在同一工作台平滑运镜（650ms），真实托盘食材落位及重排反馈；原玩法、库存、计时、旧入口不变。ART17A 视觉方向玩家认可；17B 候选，待完整 L2 与真机验收。

## ART17 · 料理研发场景化 A（候选）
[规格](ART17_RESEARCH_ROOM_SPEC.md)：正式 CB3 3D 研发采用实体窗景、暖色厨房空间、完整工作台、备料/实时烹饪分别取景；原操作、库存及收录不变。候选待完整 L2、三宽截图及玩家实机。探索 ART16 已完成技术发布；下一步按研发实机反馈推进，不扩探索玩法。



**ART16 已发布基线：** [探索生态升级](ART16_FIELD_ECOLOGY_SPEC.md)。ART16：正式 CB3 默认 C；新生成首章地图 14×19、可达随机采集点、独立怪物领地、可选守卫/支路奇遇，危险后段头领扇形弹或长冲锋；地表自然色层、短影与随镜头阴影覆盖。旧档当前段、旧入口及经济结算兼容。技术发布验证通过，真机体验单列。
先读 [AGENTS](../AGENTS.md)（DEVOPS-03 分级流程），无需遍历历史。

**正式美术基线（玩家确认 2026-12-07）：** [Art Bible v1.0](ODDPOT_3D_STYLE_STANDARD.md) · v0.16-CB3-ART09 Title；冻结非关键 Title 精修，后续按 Scene First 推广至其他模块。视觉方向确认不替代 L2 或真机性能证明。

**最近已验证正式基线（提交 PR 时）：** ART19 / 56a9028；main CI 48009543784、公网 48009543801 success。ART20 合并与公网以同 SHA Actions 为准。
**前一批次：** [NF07 · 连续成长回归](NF07_PROGRESSION_AUDIT_SPEC.md)，正式状态以 L2 完整证据为准。
**前批次：** [NF09 · 食堂生机与经营真实性](NF09_LIVING_RESTAURANT_SPEC.md)，候选待 L2 证据；前批 [NF08](NF08_CREW_INTEGRATION_SPEC.md)。
**此前批次：** [NF13 · 经营毕业回归与立绘按需预热](NF13_GRADUATION_PORTRAIT_SPEC.md)，候选待 L2；[NF12 会宴备战](NF12_APPRAISAL_READINESS_SPEC.md) 已合入 main，1B 遗迹独立专项后置。
**当前开发批次：** [ART14B · 世界时钟校准](ART14B_WORLD_CLOCK_SPEC.md)，内部 19:00 开业，营业存档随模拟进度推进，HUD 使用自然阶段词；候选待 L2。上一批 [ART14A](ART14A_DUSK_LIGHT_CTA_SPEC.md)。
**上一批次：** [ART13A · 可视范围与夜间修复](ART13A_VIEWPORT_NIGHT_SPEC.md)，原 D 角度不变，适度留白、近墙植被、冷蓝环境与明亮暖光、可视萤火虫断言。候选待 L2。上一批： [ART13 · 夜间餐馆精修](ART13_NIGHT_DINER_SPEC.md)，按玩家反馈修复厨位边缘穿模、桌布、真窗、侧墙、自然装饰与夜间氛围。保留 ART12 的 D 镜头及核心玩法；候选待完整 L2，视觉与真机另验。
试玩：[正式 CB3](https://mastercook777.github.io/Oddpot-Kitchen/?render=3d&cb3=1&build=cb3-art20) / [旧入口](https://mastercook777.github.io/Oddpot-Kitchen/?render=3d)，不清旧存档。
按需：[当前实现](PROJECT_STATE.md) · [开发路线](ROADMAP.md) · [叙事 Bible](NARRATIVE_BIBLE.md) · [美术生产入口](art/README.md) · [规格模板](FEATURE_SPEC_TEMPLATE.md) · [发布历史](../CHANGELOG.md) · [旧主文档完整快照](archive/README.md)。产品事实以实际 main 和代码为准，历史规格按相关模块读取。

- ART01-A 森林美术切片：[规格](ART01A_PROCEDURAL_FOREST_SPEC.md)。本轮只做程序化森林；候选专项已通过，正式状态以 L2 公网证据为准；视觉与真机待试玩。后续优先美术验证，不进入 Chapter 1B。

- [ART01B 森林叶片规格](ART01B_LEAF_FOREST_SPEC.md)：基于 ART01A 实际玩家拒收反馈，重建可辨叶片；正式状态以 L2 公网同 SHA 证据为准。仅 herb_path 切片，后续地图扩展需玩家验收。

- [ART01C 森林统一与对白连续性](ART01C_FOREST_UNIFICATION_SPEC.md)：ART01B 已获玩家视觉认可；将共享叶片语言推广至其他探索森林及出发景观，修复对白时钟；发布状态待 L2，标题/其他模块继续按标准精修。

- [ART02A](ART02_WORLD_ART_SPEC.md) 候选：标题/整装/探索同源叶冠、灌木与雕塑岩石；L2 证据待核，餐馆与料理台后续专项。

- [ART02A.1 植被与景观](ART02A1_VEGETATION_SPEC.md)：候选，实际 L2 证据及玩家真机画面待核。

- [ART02A.2 遮挡与纵深地景](ART02A2_DEPTH_LANDSCAPE_SPEC.md)：本轮候选，须通过 L2 和发布验证。

- [ART02B 自然环境精修](ART02B_NATURAL_LANDSCAPE_SPEC.md)：用户验收 ART02A.2 Title 方向，候选加入手绘式地面纹理、连续土路、草叶群落与天空轨迹调整；待 L2 和玩家真机观感。

- [ART03 室外光影与生态](ART03_OUTDOOR_LIGHTING_SPEC.md)：候选，去除草地纹理、增强自然光影和远林生态；正式状态以 L2 公网证据为准。

- [ART03A · Logo 3.0 正式资源](ART03A_TITLE_BRAND_SPEC.md)：玩家选定的完整底板美术，透明 WebP 替换标题 SVG；基于 ART03 室外光影正式合并版本，真实 CI / 公网验收待完成。

- [ART04 Title 氛围](ART04_TITLE_ATMOSPHERE_SPEC.md)：候选，正式状态以 L2 同 SHA 公网证据为准。

- [ART05 · 自然世界重构](ART05_NATURAL_WORLD_SPEC.md)：基于玩家 ART04 实机反馈；连续河谷、独立水面、真实云体；L2 与真机观感待验证。
