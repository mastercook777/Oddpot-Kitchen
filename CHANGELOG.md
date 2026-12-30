## v0.16-CB3-CLOUD02 · 船坞与避风灯
[连续实玩与验收](docs/CB3_CLOUD02_SPEC.md) · 候风亭改为临空船坞，重绘航图与十四座岛，补齐七位伙伴立绘和十三份港菜。加入传菜索、避风灯、云港便当、首碗回信与第十一日提前约评。

## v0.16-CB3-CLOUD01 · 候风亭的末班船
[章节规格与验证](docs/CB3_CLOUD_HARBOR_SPEC.md) · 首章收笔后跨门借灶。新开云港三次本地评鉴、船期订单、三翼灯塔、七位朋友与双港班船。含首章 ART25 至 ART48 之间的剧情、场景与声音积累。


## v0.16-CB3-ART25 · 炉火旅记
[炉火旅记](docs/CB3_HEARTHLIGHT_SPEC.md) · 首章四类掩体、技能回气、四厨具听火、炉边茶壶与宽屏山谷。

## v0.16-CB3-ART24 · 炉边的山谷
- 主游戏 Title 新增山谷层次、风车、花径和主厨与小怪的早餐互动。[实现与验证](docs/ART24_TITLE_SPEC.md)。

## v0.16-CB3-ART23 · 第一章探索模型
- 孢子怪、菌王、神秘商人、采蜜旅人和温泉晶簇使用专属 3D 模型。沿用现有探索规则与存档。[规格](docs/ART23_CHAPTER_ONE_ASSETS_SPEC.md)。

## v0.16-CB3-ART22E · 首章菜品插画（已发布）
- 新增 22 道标准料理插画，首章 42 道全部接入。正式菜牌、换菜、备餐和离线包共用同一图源。[规格](docs/ART22E_HEARTH_DISH_ART_SPEC.md)。

## v0.16-CB3-ART22D · 料理资产接入（候选）
- P1–P4 16张正式插画，20张总覆盖；菜单、备餐、图鉴、特供等同源图面。完整 L2 待验证。[规格](docs/ART22D_DISH_INTEGRATION_SPEC.md)。

## v0.16-CB3-ART22C · 正式菜牌与品质卡精修（候选）
- 修复旧 flex 覆盖正式菜牌网格的问题，统一正式菜单/候选品质卡头、五档边框材质与图面承托，真实已上架及 Cost 信息；保留素材、研发与经营规则。 [规格](docs/ART22C_MENU_CARD_SPEC.md)。待 L2。

## v0.16-CB3-ART21 · 首启体验与资源管线（发布候选）
- 正式 Loading 首图两种 WebP，Three.js 同源化，实际首帧后才撤罩，确认渲染不可恢复才用静态标题；角色立绘解码复用、失败不永久污染缓存。ART20 场景与存档不变。 [规格](docs/ART21_FIRST_IMPRESSION_SPEC.md)，PR #309；L2 与真机待验证。

## v0.16-CB3-ART20 · 奇幻食材与炉台结构（正式发布候选）
- 四厨具真实承托及轴线修正、最小镜头横向校正；17 种奇幻食材共享 3D 模型及预渲染透明 WebP，统一备料、切配、探索及出品资源；保留原玩法、存档、旧入口与离线包。候选 41caad3 [专项 CI 48025904948](https://github.com/mastercook777/Oddpot-Kitchen/actions/runs/48025904948) 成功：916/916 Node、生产构建、真实 WebGL 四厨具及 320/375/390/430 布局；截图制品 16152567013。L2 PR/main、Pages 和同 SHA 公网待实际成功，玩家真机与主观美术待验。 [规格](docs/ART20_INGREDIENT_ART_SPEC.md)。

## v0.16-CB3-ART18R · 沉浸式料理工作台重构（候选，未发布）

## v0.16-CB3-ART19 · 料理体验重构（候选）
[规格](docs/ART19_COOKING_EXPERIENCE_SPEC.md)。ART19 正式 CB3 料理研发：连续备料空间、收敛镜头、切配食材、锅内落位与成品色泽；原锅具形态、库存、玩法、存档及旧入口不变。真实专项 48004492191 通过（320/375/390/430 备料，375 炒锅，三宽出品，实际可见食材径向包络 0.705，收录一次）。四厨具完整回归、主分支 CI、同 SHA 公网及玩家真机体验分别待验证。
连续室内、实体备料、四列纵向食材柜与非像素食材插画；烹饪和出品同源视觉、真实操作与存档不变。实际美术验收和 L2 待验证。[规格](docs/ART18R_RESEARCH_REBUILD_SPEC.md)。

## v0.16-CB3-ART18 · 料理研发 UI 去菜单化（候选）
连续木货架、备料签条、轻量火候反馈和手记式出品；保留 ART17C 实体转移及真实规则。待完整 L2 与真机视觉验收。[规格](docs/ART18_RESEARCH_UI_SPEC.md)。

## v0.16-CB3-ART17C · 实体食材连续性（候选）
开锅保留真实待用食材及原槽位，实际下料/穿串后同一实体转移。业务、存档与旧入口不变。待 L2 与真机验收。[规格](docs/ART17C_RESEARCH_TRAY_SPEC.md)。

## v0.16-CB3-ART17B · 研发连续镜头与备料反馈（候选）
正式 CB3 3D 备料→开锅及返回备料在同一工作台平滑运镜（650ms），真实托盘食材落位及重排反馈；原玩法、库存、计时、旧入口不变。ART17A 视觉方向玩家认可；17B 候选，待完整 L2 与真机验收。 [规格](docs/ART17B_RESEARCH_FLOW_SPEC.md)。

## v0.16-CB3-ART17 · 料理研发场景化 A（候选）
实体厨房空间与同源工作台，保留正式业务与旧入口；待 L2 验收。详见 [ART17](docs/ART17_RESEARCH_ROOM_SPEC.md)。

# v0.16-CB3-ART16 · Field ecology（候选）
- ART16：正式 CB3 默认 C；新生成首章地图 14×19、可达随机采集点、独立怪物领地、可选守卫/支路奇遇，危险后段头领扇形弹或长冲锋；地表自然色层、短影与随镜头阴影覆盖。旧档当前段、旧入口及经济结算兼容。候选待 L2 与真机。 [规格](docs/ART16_FIELD_ECOLOGY_SPEC.md)。

# v0.16-CB3-ART14A · Dusk, overhead lighting & CTA（候选）

## v0.16-CB3-ART14B · 世界时钟校准（候选）
- 统一开业演出、存档 Title、室内灯光；内部 19:00 入夜，真实营业进度推导夜间时间。玩家端仅展示阶段词；不改经济或存档格式。待 L2。
- 开业演出恢复月升与夜景停留，固定双灯形成左右暖光区，统一阶段主 CTA 金色、次 CTA 深绿；经营时钟与存档不变。[规格](docs/ART14A_DUSK_LIGHT_CTA_SPEC.md)。完整 L2 与真机待核。

# v0.16-CB3-ART14 · Room lighting & daily clock（候选）
- 固定双顶部灯暖光增强、17:00 备餐后合法返回研发时保持黄昏、18:00 营业及打烊降亮；保留原小屋转场与消费保护。[规格](docs/ART14_ROOM_CLOCK_SPEC.md)。完整 L2 与真机待核。

# v0.16-CB3-ART13A · Viewport and night hotfix（候选）
- D 镜头适度横向留白、近墙低植被/萤火虫、冷蓝室外与暖色室内亮度修复；新增投影范围断言。[规格](docs/ART13A_VIEWPORT_NIGHT_SPEC.md)。完整 L2 和真机观感待核。

# v0.16-CB3-ART13 · Night diner polish（候选）
- 厨位边缘矩形碰撞与操作点、红桌布、真实窗洞与低侧墙、草簇及生活小物、夜间冷暖分区及轻量萤火虫。[规格](docs/ART13_NIGHT_DINER_SPEC.md)。待完整 L2 与真机观感验收。

# v0.16-CB3-ART12 · Perspective Restaurant（候选）
- 默认 CB3 完整餐厅固定 D；真实玩法包络、连续外部 meadow/建筑接地、厨房结构及锁定储物、桌位成长和自然光整合。保留 ART11 显式实验、旧入口、2D/离线、Title 和全部经营规则。完整门禁、公网、手机验收待核。[规格](docs/ART12_PERSPECTIVE_RESTAURANT_SPEC.md)。

# ART11 · Portrait Camera Lab（已上线，ART10 核心不变）
- URL `cameraLab=1` 开启正式同源餐厅内四组镜头即时对照；Yaw=0°，默认及局部近景、存档、规则、离线 2D 不变。独立 3D renderer 缓存版本 `cb3-art11-camera`。[规格](docs/ART11_CAMERA_LAB_SPEC.md)。PR #291 / 8201f74；PR CI 47757588581、main CI 47759240953、Pages 47759239921、公网 47759240944 成功。玩家认可 D 的立体感和操作体验，外围空位交 [ART12 规划](docs/ART12_PERSPECTIVE_RESTAURANT_SPEC.md)，尚未设为默认。

# v0.16-CB3-ART10 · Cozy Interior Pass（候选）
- 边境餐厅暖灰泥木梁、差异化布面和桌饰、非对称生活用品、柔和冷暖光照；不改业务、碰撞、存档与 Title。完整 L2 及真机观感待核。[规格](docs/ART10_COZY_INTERIOR_SPEC.md)。

# ART08 · Environment Cohesion（候选）

## v0.16-CB3-ART09 · Title polish (candidate)
- Remove duplicate foreground scatter, soften and group low vegetation, retain paths and patrol clearings; deepen woodland grounding, refine cloud drift and chef idle, title controls. Game phase clock unchanged. Release and device acceptance pending.
- 相机侧草甸群落、地表植被一体化、连续远林遮蔽；保留 ART07 认可项。完整回归和实机观感待验收。[规格](docs/ART08_ENVIRONMENT_COHESION_SPEC.md)。

# ART07 · Natural Light & Living World（候选）

- 外景地表色层、折叶草簇、统一主光与天空深度、静态林地 AO、宽底史莱姆和已批准 Cozy V1 标题资源。L2 证据及真机体验待验证。[规格](docs/ART07_NATURAL_LIGHT_LIVING_WORLD_SPEC.md)。

# ART06.1 · Shore Contact（候选）
- 基于已合并 ART06 / d923f7f：水面边缘求实际三角地形交点，细化落差截面，水雾移至河岸；保留 ART06 的独立瀑布面、涟漪、云及生态巡游。入口与 renderer revision 同步，不改应用版本/离线 2D 内容；新增实际岸线与截面间隙断言。正式以 CI 与同 SHA 公网证据为准。

# v0.16-CB3-ART06 · Living Landscape（候选）
- 标题及同源外景：独立瀑布水面与冲击潭、水纹、远山及森林群落、较小分层实体云、草地色层与群落、双生物安全巡游、炊烟/招牌微动；保留 Logo、建筑、存档及业务规则。[规格](docs/ART06_LIVING_LANDSCAPE_SPEC.md)。正式状态以 L2 同 SHA 公网证据为准。

# v0.16-CB3-ART05 · Natural World Reconstruction（候选）
- 外景使用连续山势、坡度生态过渡、独立河道水位与急流泡沫、真实立体云模型；保留餐馆、Logo、日月、旧存档和玩法。[规格](docs/ART05_NATURAL_WORLD_SPEC.md)；正式以 L2 与同 SHA 公网证据为准。

# v0.16-CB3-ART04 · Title 环境氛围（候选）
- 缩小 Logo 和菜单、存档信息并入继续按钮、设置齿轮、标题隐藏调试标记（debug=1 可见）；统一暖光、冷远景、树冠色阶、柔和云及河面流纹；原转场/天气/存档不变。
- [规格](docs/ART04_TITLE_ATMOSPHERE_SPEC.md)；新增真实几何、动态冻结、UI 和缓存回归，完整 CI 与公网待验证。

# ART03.1 · Title renderer cache hotfix（候选）
- 修复 ART03 入口仍引用 ART02B 外景模块缓存键的问题，主加载与重试均使用独立 ART03.1 缓存键。
- 外景模块导出版本并在实际渲染成功后标记 Canvas；入口拒绝旧模块，只有匹配时显示 `3D · ART03.1`。旧缓存回归和浏览器渲染版本纳入测试。核心版本保留 ART03A（含 Logo 3.0），离线包、存档、玩法和美术参数不变。
- 发布状态以 CI / 公网证据为准，手机视觉及 FPS 待验收。

# v0.16-CB3-ART03A · Logo 3.0（候选）
- 玩家定稿母版裁透明空边，1024×758 WebP 正式标题，保持自然比例；旧 SVG 仅错误回退，离线版内嵌同源资源。新增实际图片解码、比例和公网指纹验收。保留 ART03 室外光影全部改动。
- [规格](docs/ART03A_TITLE_BRAND_SPEC.md)；正式以 L2 公网证据为准。

# v0.16-CB3-ART03 · Outdoor Art & Lighting Overhaul（候选）
- Title/外景转场：去除草地重复纹理，调整哑光材质与饱和度、加强暖主光及冷补光、树冠顶点遮蔽、林下灌木草簇与远山轮廓，减少坡面碎石。保留 Logo、玩法、存档、室内与探索。
- [规格](docs/ART03_OUTDOOR_LIGHTING_SPEC.md)；正式以 L2 公网证据为准，玩家真机审美与 FPS 待验收。

# v0.16-CB3-ART02B · Natural Landscape Polish（候选）
- Title/外景转场：世界空间草地纹理、自然暖土路径、地表色层、墙根接触暗部、低矮植被群落；日月轨迹上移及缩小，2D 同源。保留建筑、Logo、角色、河谷、玩法与存档。
- [规格及预检](docs/ART02B_NATURAL_LANDSCAPE_SPEC.md)。正式发布以 L2 同 SHA 公网证据为准，真机视觉与 FPS 待验收。

# v0.16-CB3-ART01C（发布候选）
- 推广 ART01B 已获玩家认可的叶片网格、分枝、生态色板及曲面草叶，保留特殊生物群落与地图规则。
- 冻结对白期间表现时钟，保持角色位置连续，保留 NF10A 性能门禁。在线与离线同源。[规格](docs/ART01C_FOREST_UNIFICATION_SPEC.md)，正式状态以 L2 同 SHA 公网验证为准。

# v0.16-CB3-ART01B（发布候选）
- herb_path 程序化可辨叶片、分枝及林下植被；近132/远102叶片，合并与实例化，不改玩法及存档。
- [规格与实际截图迭代](docs/ART01B_LEAF_FOREST_SPEC.md)。正式状态以 L2 和同 SHA 公网验证为准；真机体验待玩家验收。

# v0.16-CB3-ART01A（发布候选）
- 程序化森林美术：有机树冠、植被和地表层次，保留原有探索、碰撞与存档。
- [ART01-A 规格](docs/ART01A_PROCEDURAL_FOREST_SPEC.md)；[候选 3D 专项](https://github.com/mastercook777/Oddpot-Kitchen/actions/runs/47621674728) 成功（886 项规则测试），正式发布以 L2 和公网证据为准；真机与视觉待验收。

# v0.16-CB3-NF13（候选）
- Chapter 1A 六组经营毕业回放，三组适应菜单分别第10/11/12日三星，无重复账本ID。
- 对当前真实剧情与来访角色按需串行预热 WebP，有限保留，不重绘、不改经营、不全量加载；在线/离线同步。
- [规格与验收](docs/NF13_GRADUATION_PORTRAIT_SPEC.md)，L2 待核。

# v0.16-CB3-NF11 · Kitchen 2.0（候选）

## v0.16-CB3-NF12 · 会宴备战（候选）
- 三星评鉴前展示三席实际口味、适配菜和独立单份可用性；沿用实际工艺和点单适配规则。
- 不调整评鉴、经济或食材供给；保留旧入口和存档。详见 [NF12](docs/NF12_APPRAISAL_READINESS_SPEC.md)，正式发布以同 SHA L2 验收为准。
- 首章正式3D餐厅厨具、工作台、家具与材质灯光精修；地板/墙砖实例化；评鉴师真实连续模拟时间入场 #264。保留原玩法、存档和镜头。[规格及验收](docs/NF11_KITCHEN_2_0_SPEC.md)。实际发布状态以 L2 为准。

# v0.16-CB3-NF10B（已验证）
- 二星两阶段与三星会宴实际结果对白、烤架跨日强化、小炭通行净空；[规格](docs/NF10B_APPRAISAL_AND_GROWTH_SPEC.md)。main 30d03c8，CI 47585517655、同 SHA 公网 47585517578 成功。

# v0.16-CB3-NF08 · 伙伴融入与职业生态（候选）

## v0.16-CB3-NF10A · 60 FPS 性能底座（候选）
- 背景无效帧退出；已就绪 3D 对话背景按需重绘，正常玩法不降帧；开发测试档主动性能采样。在线与离线同源，[规格及验收边界](docs/NF10A_PERFORMANCE_FOUNDATION_SPEC.md)。

## v0.16-CB3-NF09 · 候选
- 双厨位动态调度、评鉴师场景观察、小炭正式立绘和暂住动作、移动视口保护及未点单反馈。见 [NF09 规格](docs/NF09_LIVING_RESTAURANT_SPEC.md)，正式发布证据待门禁。
- 救援先行提示、小炭暂住与第三炉上岗、苔芽服务职业及跑堂差异。保留原经济、星级和救援条件。[规格](docs/NF08_CREW_INTEGRATION_SPEC.md)。正式证据待核。

# v0.16-CB3-NF07 · 连续成长回归（候选）
- 真实新档保守菜单回放、备餐未扣料时可安全返回菜单调整；已有预制及旧入口不变。[规格](docs/NF07_PROGRESSION_AUDIT_SPEC.md)。L2 证据待核验。

# v0.16-CB3-NF06 · 每日目标与进度一致性
- 剧情 CB3 日常任务不再要求指定辛辣销量，原种子槽改为实际售出两种不同料理；旧模式、已冻结目标与奖励不变。[规格](docs/NF06_DAILY_GOALS_SPEC.md)。main CI 47505238955、Pages 47505238041、公网 47505238864 成功。

# v0.16-CB3-NF05C · 公会档案与遗迹线索
- 二星档案抄本、三星调查动机；真实星级与既有手记联动，CB3 不虚称传送门开放。[规格与候选记录](docs/NF05C_GUILD_ARCHIVE_SPEC.md)。[PR #256](https://github.com/mastercook777/Oddpot-Kitchen/pull/256)；b8129d5 main CI 47491241351、公网验收 47491241310 均成功。

# NF05B.1 · 正式角色立绘补全（候选，发布证据以 Actions 为准）

栗栗、铁栗、苔芽、评鉴师四张批准 WebP，保留各自可见体量、底部居中及身份隔离，完整离线同步，不改剧情、经济、3D或存档。[规格](docs/NF05B1_PORTRAIT_ROSTER.md)

# Oddpot Kitchen · 发布历史
只记实际发布、工程变更与验证边界，不把设计或候选标成正式游戏更新；详细记录见对应规格、PR、Actions。
## 2026-12-04
- **v0.16-CB3-NF04D6** [PR #251](https://github.com/mastercook777/Oddpot-Kitchen/pull/251) / 4913345；[main CI](https://github.com/mastercook777/Oddpot-Kitchen/actions/runs/47327441534)、[Pages](https://github.com/mastercook777/Oddpot-Kitchen/actions/runs/47327439360)、[同 SHA 公网验收](https://github.com/mastercook777/Oddpot-Kitchen/actions/runs/47327441158) 成功，玩家认可；门前整装非关键美术冻结。
- **v0.16-CB3-NF04D5** [PR #249](https://github.com/mastercook777/Oddpot-Kitchen/pull/249) / fdee54d；[PR CI](https://github.com/mastercook777/Oddpot-Kitchen/actions/runs/47318337968)、[Pages](https://github.com/mastercook777/Oddpot-Kitchen/actions/runs/47320139432)、[同 SHA 公网验收](https://github.com/mastercook777/Oddpot-Kitchen/actions/runs/47320140195) 成功；[main CI](https://github.com/mastercook777/Oddpot-Kitchen/actions/runs/47320140156) 结果以实际运行记录为准。门前整装地图释放约10%空间、前景队伍错位及怪物中景、独立待机巡视；四视口 UI、848 Node、真实 WebGL、公网三宽及旧入口通过；主观体验待验收。[规格](docs/NF04D5_DEPARTURE_POLISH.md)。
- **v0.16-CB3-NF04D4** [PR #247](https://github.com/mastercook777/Oddpot-Kitchen/pull/247) / b255824：生态场景融合整装、实时装备、三态无空槽、伙伴动态及真实同行出门，共享主厨精修；[PR CI](https://github.com/mastercook777/Oddpot-Kitchen/actions/runs/47313456679) 成功，[main CI](https://github.com/mastercook777/Oddpot-Kitchen/actions/runs/47315109405)，[Pages](https://github.com/mastercook777/Oddpot-Kitchen/actions/runs/47315109131) 与[同 SHA 公网验收](https://github.com/mastercook777/Oddpot-Kitchen/actions/runs/47315109584) 成功，三宽、旧入口、发布文件指纹通过；主观体验待玩家验收。[规格](docs/NF04D4_SCENE_FIRST_DEPARTURE_SPEC.md)。
- **v0.16-CB3-NF04D2** [PR #242](https://github.com/mastercook777/Oddpot-Kitchen/pull/242) / 627e01d：一屏整装、二级配置、阿火小炭共享模型精修、同框与2D回退；[PR CI](https://github.com/mastercook777/Oddpot-Kitchen/actions/runs/47281313303)、[main CI](https://github.com/mastercook777/Oddpot-Kitchen/actions/runs/47282746540) 各22项成功，848 Node；[Pages](https://github.com/mastercook777/Oddpot-Kitchen/actions/runs/47282745703)、[同 SHA 公网验收](https://github.com/mastercook777/Oddpot-Kitchen/actions/runs/47282746572) 成功，39/39指纹、三宽、旧入口通过。主观体验待玩家验收。[规格](docs/NF04D2_DEPARTURE_PARTY_SPEC.md)。
- **v0.16-CB3-NF04D1** [#239](https://github.com/mastercook777/Oddpot-Kitchen/pull/239) / fa63b8ed：真实熟客登门节奏、六名员工正式立绘覆盖、测试台、小炭长叉前刺与步态精修、伙伴旁白；[main CI](https://github.com/mastercook777/Oddpot-Kitchen/actions/runs/47250991275) 21/21、841 Node、[同 SHA 公网三宽](https://github.com/mastercook777/Oddpot-Kitchen/actions/runs/47250991187) 成功。主观体验待玩家验收。[规格](docs/NF04D1_PLAYER_POLISH_SPEC.md)。
- **NF04D.2 设计** [#240](https://github.com/mastercook777/Oddpot-Kitchen/pull/240) / e300f6d：一屏整装与同行伙伴3D精修，未实装。[规格](docs/NF04D2_DEPARTURE_PARTY_SPEC.md)。
- **DEVOPS-03** [工程规格](docs/DEVOPS_03_ADAPTIVE_PIPELINE.md)：L0 文档、L1 批次、L2 正式发布；工程验收以实际 PR/Actions 为准，游戏版本不变。
## 更早历史
[完整旧文档快照及证据](docs/archive/README.md)；[DEVOPS-01](docs/DEVOPS_01_RELEASE_PIPELINE.md)、[DEVOPS-02](docs/DEVOPS_02_CI_LATENCY.md)。专项规格保持原路径。

## v0.16-CB3-ART02A（候选）
- Title/出发/探索共享折叶树、低灌木与非球状岩石；不改规则、镜头、存档。见 [ART02](docs/ART02_WORLD_ART_SPEC.md)。L2 及视觉验收待核。

## v0.16-CB3-ART02A.1 · 植被与景观（候选）
共享折叶针叶冠、空间群落、Title 林带及出发林下构图；保留业务规则、镜头、建筑和存档。正式状态以 L2 同 SHA 证据为准。

## v0.16-CB3-ART02A.2 · 遮挡与纵深地景（候选）
- 独立针叶主干；保留遮挡物并以深度/模板缓冲显示被遮挡主角剪影。
- Title 林带、林地地形和峡谷岩层精修，出发林缘疏密与针叶色板统一。
- 真实 WebGL 像素回归；发布状态以同 SHA CI/Pages 为准。

## ART15 · 探索镜头对照（候选）
- CB3 3D 现有镜头默认保留；显式 B/C 对照，C 地面投影同步 Canvas 反馈锚点。无业务或存档变更。详见 [ART15 规格](docs/ART15_FIELD_CAMERA_LAB_SPEC.md)。待完整 L2 与真机试玩。
