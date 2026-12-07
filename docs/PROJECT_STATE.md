# Oddpot Kitchen · 当前实现与技术边界
**最近已验证正式基线** ART14B / e9fb435；main CI 47835597808、公网 47835597825、同 SHA Pages 47835597213 均成功，玩家认可。
## ART15 探索镜头对照（候选）
[规格](ART15_FIELD_CAMERA_LAB_SPEC.md)：保留默认正交 A，显式 CB3 3D 参数 B/C 对照；C 真实地面投影同步标记，未改业务和存档。待完整 L2 与实机验收。
## ART14B 世界时钟校准（候选）
[规格](ART14B_WORLD_CLOCK_SPEC.md)：开业与 Title 共用 19:00 入夜，真实模拟进度推导夜间时间，午夜营业灯不熄；玩家端去具体时分，旧档/经济不变。待完整 L2 及真机验收。
## ART14A 开业演出、顶灯与 CTA（候选）
[规格](ART14A_DUSK_LIGHT_CTA_SPEC.md)：视觉时钟独立、夜景在淡出前可见，固定双光区与暖金主 CTA，业务时钟仍为 18:00；完整 L2 和真机观感待验。
## ART14 餐馆照明与日程（候选）
[规格](ART14_ROOM_CLOCK_SPEC.md)：14:00 研发/菜单、17:00 首次备餐、合法返回不倒流、18:00 营业；复用固定双主灯、后厨暖光，原转场和地景保留。完整 L2 和真机视觉待验。
## ART13A 可视范围与夜间修复（候选）
[规格](ART13A_VIEWPORT_NIGHT_SPEC.md)：D 镜头保留朝向，近墙植被与萤火虫可视包络，室外夜色与暖色室内分别调优；未改玩法，待 L2 和真机视觉。
## ART13 夜间餐馆精修（候选）
[规格](ART13_NIGHT_DINER_SPEC.md)：矩形厨位碰撞、真实窗洞、低墙与植被、桌布对齐、昼夜室内外分离及轻量萤火虫；L2 待核，未宣称视觉通过。
## ART12 餐厅空间重构（候选）
[规格](ART12_PERSPECTIVE_RESTAURANT_SPEC.md)：固定 D、真实关键包络、连续 meadow 与外壳、厨房和真实桌位分区、自然光；不改玩法/存档。完整 L2 与真机待核；最近已验证正式基线仍为 ART11。
## ART11 镜头实验（已上线）
[规格](ART11_CAMERA_LAB_SPEC.md)：正式同源餐厅按 URL opt-in 启用四组固定朝向镜头（原正交、50°/45°正交、50°弱透视）；原入口、管理近景、逻辑、存档及离线 2D 不变。玩家认可 D（pitch50°、FOV22°、yaw0°）的立体感及操作体验，反馈外围空区明显。[ART12](ART12_PERSPECTIVE_RESTAURANT_SPEC.md) 已规划待实现；正式默认镜头尚未修改，外围重构及手机性能尚未验收。
## NF08 候选范围
[NF08 规格](NF08_CREW_INTEGRATION_SPEC.md)：救援前剧情、暂住、上岗及服务差异；候选待全量门禁。
## NF07 候选范围
[规格与连续回放](NF07_PROGRESSION_AUDIT_SPEC.md)：备餐前无消耗时返回菜单，旧入口/既有预制不变。NF06 日常目标修复已上线。
## NF04D.4 实装与 D3 玩家反馈
地图主视觉/左侧同框/右侧配置、固定正交联合安全包络、主厨连续帽冠及面部局部修正已合入正式版；玩家反馈独立人物框留白、布局退化、主角精修不足，不视为视觉通过。[D3历史规格](NF04D3_ECOLOGY_FIRST_DEPARTURE_SPEC.md)。[NF04D.4](NF04D4_SCENE_FIRST_DEPARTURE_SPEC.md) 已正式上线：取消独立人物框，同场景斜后方角色、实时装备、伙伴动态与开门跟随；便当初期开放，伙伴未解锁不留槽。候选 UI 专项 848 Node、四视口通过，真实 WebGL 与正式公网三宽、旧入口通过；玩家画面待验证（见 D4 规格）。
[NF04D5](NF04D5_DEPARTURE_POLISH.md)：D4方向获玩家认可，地图缩减、路线/整装触控区增高、生态怪物与队伍分离、主角及伙伴独立 Idle；四视口布局、真实 WebGL 与公网三宽通过，待玩家主观验收。
## 当前真实可玩范围
- 首章 CB3：3D/2D 正式入口与旧入口，清晨→整装→真实探索→研发/菜单→备餐→营业→结算/跨日；真实订单、库存、金币、声望、厨位与员工；同工作时段往返不推进时间。正式界面 build 独立于历史 package.json。在线与生成 standalone 同源；旧档兼容，不清数据。
- Hearthcraft / Scene First UI、微缩3D外景/餐厅与出归门/昼夜演出；天气与生态、营业和熟客日常，已具名员工日程、角色对白、真实一次性交易。[3D 规范](ODDPOT_3D_STYLE_STANDARD.md)、[Living Days 收尾](LD04_LIVING_SERVICE_EVENTS.md)、[真实熟客记忆](LD03A_REGULAR_MEMORIES.md)。
- Narrative Foundation：首日单人，次晨阿火、第三晨小芽；新档按剧情/星级逐步开放成长与热泉地图；市场二星剧情后通过真实邂逅逐步开放，旧非剧情档不倒退。[NF03B](NF03B_PROGRESSIVE_UNLOCKS.md)、[NF03D](NF03D_DAY1_STORY_AND_MAP_UNLOCK.md)。
- 阿火可选近战同行；小炭救援入队且烤架门槛满足可选长叉同行，互斥、可独行、晚上正常值守；小炭实际1伤害、1.5范围、1.6s冷却，NF04D.1 双手前刺0.82s、0.36s命中、按距离步态0.60。伙伴交流从实体角色头标触发线性 RPG 对话，原真实账本一次性结算。NF04D.2 正式 CB3 整装一屏，厨具/伙伴二级配置，真实3D同框、阿火/小炭近景精修与2D回退；首日无伙伴入口，旧资格与存档保持。[NF04D.2](NF04D2_DEPARTURE_PARTY_SPEC.md)。[NF04B](NF04B_BOAR_RESCUE_SPEC.md)、[NF04C](NF04C_CREW_CONVERSATION.md)、[NF04D.1](NF04D1_PLAYER_POLISH_SPEC.md)。
- 熟客首次真实满意消费后下一合格清晨优先来店，后续2–4营业日；真实进门、主厨迎接、末句收礼并离开，未完成顺延、主线优先、无重复礼物；正式立绘六名员工及其他已确认角色，测试台34预设（含四类整装测试）。[NF04D](NF04D_SCENE_VISITS_AND_MARKET_SPEC.md)、[NF04D.1](NF04D1_PLAYER_POLISH_SPEC.md)。
## 技术入口
`src/app.js` 正式 UI/阶段/overlay；`src/engine.js` 业务与存档；`src/narrative_nf01.js` 剧情、访客；`src/formal_ui_v2.css` UI；真实 Three renderer/角色工厂、2D回退、`scripts/build-standalone.py`；`tests/`、`scripts/check-*.mjs` 实际回归。按任务追踪真实模块而非从历史文档猜路径。独立测试台与 portrait-capture.html 仅辅助实际正式场景。
## 不在当前实装范围
第一章完整双重毕业、FTUE 收尾、Alpha 及云港新章节产品化按 ROADMAP 排队；旧云港入口存在不代表新章节已完成。旧已确认技术约束/实现记录按需查 [完整快照](archive/README.md)，旧候选状态不覆盖当前证据。

## NF09 候选范围
[规格](NF09_LIVING_RESTAURANT_SPEC.md)：视口保护、匿名正式立绘、双灶支援、评鉴师场景观察、暂住小炭动作、实际点单诊断。候选待门禁与公网同 SHA 验收，不视为已发布。


## NF10A 候选范围
[规格](NF10A_PERFORMANCE_FOUNDATION_SPEC.md)：后台跳过无效帧；已渲染 3D 剧情背景按需绘制，开发测试档 URL 加 `&perf=1` 可看 RAF、帧间隔、JS 耗时及场景绘制请求统计。正常玩法仍按 RAF，不强制降帧；真机性能尚未实测。候选待 L2。

## NF10B 候选范围
[规格](NF10B_APPRAISAL_AND_GROWTH_SPEC.md)：二三星实际评鉴对白、烤架跨日强化及小炭障碍净空。待 L2 验证。

## NF11 候选范围
[规格](NF11_KITCHEN_2_0_SPEC.md)：首章3D厨具、桌椅/台面、木地板及墙砖暖色材质，星章陈列精修；静态地板与墙砖实例化；#264 评鉴师入场连续模拟时间插值。未改经营与存档，未实测真机帧率。候选待 L2。

## NF12 候选范围
[会宴备战规格](NF12_APPRAISAL_READINESS_SPEC.md)：二星剧情档既有评鉴卡展示三席口味、当前普通菜单的逐席预测菜及单份库存/预制可用性；不改规则、存档或世界。V8 生产规则对照通过；全量 CI 及同 SHA 公网验证待核。

## NF13 候选范围
[毕业回归与立绘按需预热](NF13_GRADUATION_PORTRAIT_SPEC.md)：原角色资源、身份与演出不变；实际对白/来访者串行预热、最多保留4张 Image，失败不阻塞。六组规则回放和模拟 Image 测试通过；正式全量门禁和同 SHA 公网待核。未宣称 iPhone 读图时间或 FPS 实测改善。

## ART01-A（发布候选）
程序化森林树冠、地表色阶与草叶表现升级，不改玩法、存档或 2D 回退。仅在正式 L2 门禁通过后进入正式体验。候选 886 项规则测试与浏览器专项成功；视觉与移动性能仍待玩家验收。

## ART01B 候选
首章 herb_path：六组枝端叶簇，近132/远102片真实弧面叶、收敛色阶，支撑分枝及避让原路与互动点的低矮林下植被。保持原游戏逻辑、地图、旧档、2D及其他生态。第二轮三宽真实截图经查看，能辨单片叶；第三轮须核对截图与正式门禁，真机帧率及最终观感待玩家验证。

## ART01C 候选
ART01B 草地玩家验收成立。普通森林阔叶树、根林/庭园边界与果灌木使用共享折叠叶片及生态色板，非岩石生态草叶采用折叠网格；保留巨菌、古根和热泉地貌。对白暂停表现时钟，避免翻页重绘时跳位。在线/离线同步，未改变经营/存档。全量 CI、同 SHA 公网及视觉体验待核。[规格](ART01C_FOREST_UNIFICATION_SPEC.md)。

## ART02A 候选
[全局美术规格](ART02_WORLD_ART_SPEC.md)：Title、出发预览、正式探索使用 ART01C 同源叶冠及共享不规则岩石/低灌木；保留草地、建筑、镜头、原业务数据。候选待 L2 和玩家真机视觉验收。

## ART06 候选
[规格](ART06_LIVING_LANDSCAPE_SPEC.md)：同源外景几何及微生态，不改核心规则、存档、Logo 或建筑；待 L2、实机观感与帧率验收。

## ART07 候选
[规格](ART07_NATURAL_LIGHT_LIVING_WORLD_SPEC.md)：外景地表群落、主光高度/方位、云遮挡、林地静态遮蔽、果冻史莱姆、Cozy V1 标题资源；不改业务、存档。正式 L2、同 SHA 公网及实机观感待验证。

## ART08 候选
[规格](ART08_ENVIRONMENT_COHESION_SPEC.md)：前景与远林集中精修；完整 L2、公网及实机验收待验证。

## ART10 候选范围
[规格](ART10_COZY_INTERIOR_SPEC.md)：首章正式3D餐厅暖灰泥与木梁、不同桌布/杯/小陈设、非镜像储物、室内光氛；座位与碰撞/经济/存档/Title 不改。视觉与性能待真机，完整发布以 L2 实证为准。
