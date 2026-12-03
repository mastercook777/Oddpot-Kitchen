# 《怪味食堂》START_HERE · 新对话 / Codex / 开发接续入口

> **2026-12-03 · NF04B 候选 `v0.16-CB3-NF04B`**：[赤焰救援与小炭入队](NF04B_BOAR_RESCUE_SPEC.md)。一星传闻后赤焰首领击败→真实接触与 RPG 对话→护送→安全撤离→回店入队；失败可再遇。第三炉/烤架保留260/180金币与原星级门槛，旧档不倒退。三组实际 V8 同源规则测试、离线脚本语法通过；完整 CI、Pages、同 SHA 公网及玩家体验待核。小炭后续可选战斗伙伴与人才市场资格待做。

> **2026-12-03 · NF04A2 候选 `v0.16-CB3-NF04A2`**：[整装自适应回归修复](NF04A2_ADAPTIVE_DEPARTURE_FIX.md)。玩家反馈 PC/手机压缩过度；地图和装备按可用高度弹性增长，无伙伴不留空，真实伙伴及路线按内容排列，短屏保留滚动。更新在线/离线版本及四尺寸有/无同行对照测试；完整 CI、Pages、公网及真机画面待核。下一步 NF04B。

> **2026-12-03 · NF04A.1 候选 `v0.16-CB3-NF04A1`**：[伙伴精修与 Narrative First](NF04A1_COMPANION_POLISH_SPEC.md)。玩家确认 #232；侧后跟随、独立近域活动、接敌/前摇/命中/收招，整装压缩地图和角色卡，小芽初见及入队，剧情式功能规范。CI、Pages、同 SHA 公网及玩家手感待核。小炭后续。

> **2026-12-03 · NF04A 候选 `v0.16-CB3-NF04A`**：[伙伴同行与首日打磨](NF04A_COMPANION_PREP_STORY_SPEC.md)。阿火赴约/初见分支，慢菜备餐提示与真实预制消费反馈；已聘阿火可选同行、近战同源掉落、跨段重定位与3D/2D角色。直接V8 NF03B/D六组及NF04A四组测试体通过（JSON 存档克隆替代 structuredClone；新增绕障及预制消耗），离线脚本语法通过；完整 Node/浏览器 CI、Pages、同 SHA 公网、玩家体验待核。后续 NF04B 小炭救援，NF04C/D 市场资格。

> **2026-12-03 · NF03D 候选 `v0.16-CB3-NF03D`**：[首日完整剧情教学与地图解锁](NF03D_DAY1_STORY_AND_MAP_UNLOCK.md)。整装、野外、研发、菜单、备餐、营业、日报七段首次 RPG 独白；首晚阿火初见，次晨正式入队；新剧情档第二地图在一星后小炭传闻读完开放，旧档保留既有可达性。三个真实引擎专项及完整离线语法通过；正式 CI/Pages/公网及玩家体验待核。后续 NF04A 阿火同行、NF04B 小炭救援（非本次实装）。

> **2026-12-03 · NF03C 候选 `v0.16-CB3-NF03C`**：[首日剧情与旅厨伙伴规划](NF03C_NF04_COMPANION_RPG_SPEC.md)。首日开场更明确、公告牌/整装/采集回执/研发/菜单/备餐/日报场景内短提示，首次收工结果分支独白；不改变经济、存档格式或伙伴门槛。NF03D 初见演出、NF04A 阿火同行、NF04B 小炭救援、NF04C/D 市场资格仍待实现。V8 实际离线语法与19个规则检查通过；Node/浏览器及正式CI/Pages/公网待核。

> **2026-12-03 · NF03B 候选 `v0.16-CB3-NF03B`**：[主线伙伴与渐进解锁](NF03B_PROGRESSIVE_UNLOCKS.md)。新剧情档首日独立经营，次晨阿火、第三晨小芽，二星剧情后人才市场；两晚后炒锅/行囊、首星后炖锅，实际开放的成长选项才展示。旧非剧情档不回退；小炭入职演出后续。三组 V8 专项及离线语法通过，完整 CI/Pages/公网及玩家体验待核。

> **2026-12-03 · NF03A1 候选 `v0.16-CB3-NF03A1`**：[基础员工正式立绘](NF03A1_CORE_CREW_PORTRAITS.md)。阿火、小芽、小炭三张审核版 WebP 进入具名对话与离线包；现有四张不变，其他身份 SVG 回退，3D 与玩法不变。完整 CI/Pages/公网待核；NF03A 基线已成功发布。下一步沿 NF03 主线规格推进。

> **2026-12-03 · NF03A 候选 `v0.16-CB3-NF03A`**：[叙事主线与伙伴规格](NF03_NARRATIVE_RPG_SPEC.md)。玩家确认 NF02D 画面；主线优先，艺术并行。首个清晨独白复用正式对话框，新档显式初始化、完成一次、续读；后续第一天剧情式引导、三位剧情伙伴分阶段加入、二星人才市场。熟客支线后置；本候选未改招聘、工资、库存或资产。完整 CI/Pages/公网待核。

> **2026-12-03 · NF02D Hearthcraft 对话精修候选 `v0.16-CB3-NF02D`**：[规格与实施](NF02D_HEARTHCRAFT_DIALOGUE.md)。玩家认可 NF02C 双人入场/转场，授权纯程序化木铜框、短句紧凑、立绘自然遮挡、听者不透明、取消关闭和短跳过入口；原奖励/存档/四图不变。完整 CI/Pages/公网与玩家视觉待核。

> **2026-12-02 · NF02C 双人 RPG 对话演出候选 `v0.16-CB3-NF02C`**：[设计与实施](NF02C_DIALOGUE_STAGE_SPEC.md)。玩家认可 NF02B 立绘并确认双人站位；主厨左、发起人右、逐步登场、当前发言高亮、全宽正文、打字补全与轻量选择，保留原游标/真实交易/四张正式 WebP。候选 CI、同 SHA 公网与玩家视觉验收待核。

> **2026-12-02 · NF02B 立绘正式接入候选 `v0.16-CB3-NF02B`**：[实施与验收](NF02B_RUNTIME_PORTRAITS.md)。四位已确认立绘接入真实 RPG 对话，阿米新版透明 WebP，其他三位沿用原画；未生产角色保留 SVG，离线嵌入实际图片字节；无规则/经济/存档变更。完整 CI、同 SHA 公网及玩家验收待核。

> **2026-12-02 · Character Art Pipeline v1.0**：[当前环境美术资产生产 SOP](ODDPOT_CHARACTER_ART_PIPELINE.md)。GitHub Actions 参考包 → ChatGPT 内置 ImageGen → Google Drive 母版 → 透明 WebP → 正式对话/离线/发布；先接入 Kett、阿米、伯罗、啵啵，未验证环节单列，不宣称已上线。

> **2026-12-02 · NF02A.1 全具名角色参考工作台候选**：[规格与实施](NF02A_FULL_ROSTER.md)。Kett、阿米、伯罗、啵啵与九位具名员工，共13位正式模型；保留3视角/灰透明底/专属提示词，啵啵完整轮廓优先；39张导出检查纳入既有门禁。无游戏版本、玩法、存档及正式立绘变化。完整CI/公网及玩家视觉验收待核。

> **2026-12-02 · NF02A 角色参考试产**：[真实模型取景与三种 2D 风格提示词](NF02A_PORTRAIT_CAPTURE.md)。Kett/阿米使用正式 3D 模型、确定性具名订单配色；独立 `portrait-capture.html` 导出正面半身、3/4 半身、正面全身 半身 1024×768／全身 768×1024 PNG，灰/透明底。CI 与公网直接导出六张灰底参考；外部 Imagen 生成及最终风格未完成，不替换正式游戏美术，不升游戏版本。发布待核。


> **2026-12-02 · DEVTOOLS-01 候选 `v0.16-CB3-DEVTOOLS01`**：[独立开发者测试台](DEVTOOLS_01_TEST_CONSOLE.md)，玩家授权优先建立专项测试入口；`developer.html` 27 个预设进入真实正式游戏，9 场景/12角色/6其他事件，独立 `oddpot-devtools-v1`、日期/星级/天气/2D3D、刷新恢复及重新建立；NF02 美术待专项验收，不修改正式玩法或存档。完整 CI、Pages、公网待核。


> **2026-12-02 · NF01 候选 `v0.16-CB3-NF01`**：[场景对话纵切面](NF01_DIALOGUE_FOUNDATION.md)。玩家确认 LD04H，Living Days 非关键精修冻结。八种真实日常小插曲进入底部 RPG 对话，逐句/跳读/选择、游标保存、透明独立半身立绘贯穿对话框与真实账本；正式手绘立绘和表情、重要主线演出后续，FTUE 不提前。完整 CI、Pages、公网与玩家体验待核。


> **2026-12-02 · LD04H 候选 `v0.16-CB3-LD04H`**：[公告牌优先级与气泡统一](LD04H_NOTICEBOARD_PRIORITY.md)。每日首次未读目标使用金色感叹号、呼吸光圈与场景短标签；打开预报后同日保持已读，独立日常事件仍可提示。正式首章 3D/2D 准备期气泡统一深青绿与古铜金。无经济、地图、任务或存档 schema 变更；CI、Pages、公网与玩家画面验收待核。


> **2026-12-02 · LD04G 候选 `v0.16-CB3-LD04G`**：[Scene First / 门口公告牌](LD04G_SCENE_FIRST_NOTICEBOARD.md)。清晨、午间、备餐共享房间安全矩形；晨间事务栏移除、实体公告牌承载预报/日常事件，信箱保留；午间冗余说明移除。仅首章 CB3，旧入口/存档/经济不变。完整 CI、Pages、公网与手机验收待核；NF 保持后置。


> **2026-12-02 · LD04F 候选 `v0.16-CB3-LD04F`**：[清晨场景与事务栏](LD04F_MORNING_SCENE_UI.md)。玩家确认今日目标/当前事件移至底部独立事务栏；无常驻提示、主角环境碎碎念复用单气泡；门口仅实体信箱/光圈或未读信封，出门唯一底部按钮；Header 金币只保留图标和金额。首章正式 CB3 适用，经济/任务/存档不改，完整 CI/Pages/公网待核；NF 等玩家验收。

> **2026-12-02 · LD04E 候选 `v0.16-CB3-LD04E`**：[固定事件退役与存档兼容](LD04E_FIXED_EVENT_RETIREMENT.md)。玩家实测 LD04D 仍出现矿工旧波次事件。正式首章 CB3 所有夜晚退出旧固定事件：普通夜保留动态彩票，首日/厨王/三星各评鉴安静营业；已在途旧存档仅撤未执行事件、保留订单/时间/已发生交易及已付效果，旧入口/云港不改。修复深底事件眉题文字。全量发布验收待核，Narrative Foundation 等玩家复核。

> **2026-12-02 · LD04D 候选 `v0.16-CB3-LD04D`**：[体验收尾](LD04D_LIVING_DAYS_POLISH.md)。玩家确认地图实时天气取代文字行；世界空间天气、紧凑路线与完整装备、门前实体信箱及已读、同类事件前三晚冷却、回礼对比度。日常事件叙事表现延期至 Narrative Foundation。完整 CI/Pages/公网与真机验收待核。

> **2026-12-02 · LD04BC 候选 `v0.16-CB3-LD04BC`**：[日常与成长补完](LD04BC_DAILY_LIFE_GROWTH.md)。八类非营业日常、真实一次性物资/纪事、3D星章/战利品/熟客纪念物/花灯、首章正式CB3星级Cost 7→8→9→9（三槽）。直接V8五组及200日样本通过，离线语法通过；完整CI/Pages/公网待核。上一轮 LD04 PR209/main ef1bacc，main CI 46782268962、Pages 46782267193、公网 46782268787 success。Living Days 以本轮完整上线与玩家体验复核为阶段收尾，下一步 Narrative Foundation，FTUE 后置。

> **2026-12-02 · LD04 候选 `v0.16-CB3-LD04`**：[Living Days 收尾 · 动态营业事件](LD04_LIVING_SERVICE_EVENTS.md)。首章第二日后普通夜 0/1/2 次动态机会、8类真实上下文事件、现金/库存/耐心/制作/到达/满意实际后果，收工与近五晚纪事；原首日、评鉴和旧档兼容。V8 五组及150夜样本通过，离线语法通过，正式CI/Pages/公网待核。LD03B PR208/main 27efca0：main CI 46777158754、Pages 46777157045、公网 46777158762 success。下一步 Narrative Foundation（依 Bible，FTUE 后置）。

> **2026-12-02 · LD03B 候选 `v0.16-CB3-LD03B`**：[熟客愿望与回礼](LD03B_WISHES_GIFTS.md)，依照 [Narrative Bible](NARRATIVE_BIBLE.md)。三位当地熟客两幕愿望、真实回礼入仓、确定性概率/保底、图鉴及收工显示；V8 8组实际生产测试体通过，离线语法通过，完整 CI/Pages/公网待核。LD03A PR206/main 6497eb7，main CI 46679867702、Pages 46679865608、公网 46679869040 success；Bible PR207/main d406a4e 已合并。下一轮 Living Days 收尾，随后 Narrative Foundation。

> **2026-12-01 · LD03A 候选 `v0.16-CB3-LD03A`：真实熟客料理记忆、每日来信、点单偏好、评价与图鉴/结算；天气 LD02D 保持不变，玩家明确并行验收。** [规格及实施](LD03A_REGULAR_MEMORIES.md)。LD02D PR205/main 4131a5a 已上线，PR CI 46670060420、main CI 46671746543 21/21，Pages 46671741540、独立公网 46671746576 success，762 Node。LD03A 实际两日模拟通过，完整 CI/Pages/公网待核。下一步 LD03B 多样日常事件。

> **2026-12-01 · LD02D 候选 `v0.16-CB3-LD02D`：恢复清晰的上扬水花和小型淡蓝白水纹，厨位列表/场景热点/排班顺序左中右，保持原有槽位 ID、雨夜光照、经济及存档。** [实施与验收](LD02D_SPLASH_STATION_ORDER.md)。LD02C PR204 / main 662416c；760/760 Node，PR 46660219130 与 main 46661383239 均 21/21；Pages 46661380223、公网 46661383254 success。玩家验收雨夜光照成立，反馈水花不明显、三厨位排列不符合空间顺序，并明确允许更小的浅色圆环与飞溅组合。 本轮直接 V8 运动与离线语法通过，完整 CI/Pages/公网待核；玩家真机验收后进入 LD03。

> **2026-12-01 · LD02C 候选 `v0.16-CB3-LD02C`：修复 title/转场残留静态雨层、移除雨天地面圆环、雨夜桌面低强度暖光及室内柔和补光。** [LD02C 修复记录](LD02C_RAIN_CANDLE_POLISH.md)。LD02B PR203 / main d18f19f，757/757 Node；PR 46653146257、main 46654481455 均21/21；Pages 46654475065、公网 46654479974 success。玩家认可基础改动，反馈静止雨层、灰圈、雨夜室内偏暗。 本轮直接 V8 运动/离线语法通过，完整 CI/Pages/公网待核，真机美术待验收；之后推进 LD03。

> **2026-12-01 · LD02B 候选 `v0.16-CB3-LD02B`：世界空间天气、真实落点水花、标题/跨日天气、06:00 同步日期与天气、食堂低墙及正门；原经济/存档不变。** [实施与验收记录](LD02B_WEATHER_SPACE.md)。V8 固定落点及离线语法通过，完整 CI、Pages、公网及真机待核；通过后推进 LD03。

> **2026-12-01 · LD02 候选 `v0.16-CB3-LD02`：同日统一天气、探索与营业快照、晴/雨/雾/风真实采集及市场供给、普通点单契合度、餐厅室外特效/自然光和森林天气层、清晨及出发/采购预报。五组新增规则测试直接在 V8 通过，离线脚本语法通过；完整 CI、Chrome、正式发布待核。** [LD02 实施规格](LD02_LIVING_WEATHER.md)。LD01C PR201/main 636ac517 已上线，PR CI 46630716272、main CI 46631995542、Pages 46631993227、公网 46631995473 均 success，749/749 Node，玩家明确与本轮一起验收。 下一步 LD03 熟客记忆与日常事件。


> **2026-12-01 · LD01C 候选 `v0.16-CB3-LD01C`：非营业角色采用真实路程/停留的闭环日程，主角巡视两侧柜台与大厅，帮厨分区检查/练习/备料，跑堂逐桌整理、迎客、打烊休息；实际停留时有擦拭/账本/招呼/对话姿态，近处面对面才触发员工对话。四组新增规则测试在 V8 直接执行通过（2/3/4桌、各时段、重复厨位、实际位移/分离、存档无写入）；离线脚本语法通过；完整 CI/Chrome/公网待核。** [LD01C 实施规格](LD01C_STAFF_LIFE.md)。LD01A2 PR200/de3a8fb 已上线，PR 46626960727、main 46628292534、Pages 46628288516、公网 46628292492 均成功；玩家认可角色辨识度，指出原地踏步及机械动线。下一步 LD02 天气。


> **2026-12-01 · LD01A2 候选 `v0.16-CB3-LD01A2`：九种独立身体比例、物种步态、手臂可变长度 IK，炉前/中央通道安全站位、服务去回和入座路径，二维头像同步更新。保留旧档与实际经营。五组 V8 新断言（2/3/4桌逐帧采样）已通过，离线脚本语法通过；完整 CI、真实 WebGL、公网、玩家视觉验收待核。** [LD01A2 规格](LD01A2_CREW_BODY_AND_NAVIGATION.md)。上一版 #199 / b1ba4fe：PR 46615078332 与 main 46616246404 均全绿、Pages 46616244353、公网 46616246353 成功；玩家确认可爱方向，指出穿模与动物身体同质化。


> **当前候选：LD01 / Living Days** — [员工重做、人才市场及成长规格与实施记录](LD01_LIVING_DAYS_SPEC.md)。T3c #198 已合并、玩家已验收；正式候选 `v0.16-CB3-LD01`，待 Actions 与 Pages 核实。后续开发优先 LD-02 天气。保持 Hearthcraft UI 与真实账本，先查本规格及实施边界。


## 30 秒接手（2026-12-01）

- **现行工作规范唯一入口：[AGENTS.md](../AGENTS.md)。** 先读页首完整交付规则；当前会话持续执行到实际发布，禁止 ChatGPT 定时轮询接力；已授权 PR 原生 squash Auto-merge，完整21项 CI、同 SHA Pages/公网及 main CI 均需核对。纯文档也走 PR，不直推 main；不要求用户重复授权。
- **正式基线 v0.16-CB3-T2.3c**：T2.3c PR193，main 894452f，PR CI 46553295345/main CI 46554057048 21/21，Pages 46554055187、公网 46554057058 success；玩家明确远景验收成立，冻结外景资产。
- **工程基线已交付**：DEVOPS-02 PR #188 head 0ed92e6，squash main 802b982，候选树与合并树 1f42d6f 一致；PR CI 46524440130 attempt 1 21/21，Pages 46525446691、独立公网 46525449671、main CI 46525449453 均 success。实测 job 起止跨度 399→342 秒（节省57秒，14.3%，单次对照，非长期均值）。 [DEVOPS-02 记录](DEVOPS_02_CI_LATENCY.md)。工程优化阶段结束；不另起 DEVOPS-03 或定时任务。
- **上一轮 T2.3d（玩家验收通过）**：T2.3d 日月时钟及同工作时段导航：统一世界时刻左升右落、日月相差12小时，清晨食堂↔整装、研发↔菜单无经济/事务步进；保留真实出发、结算、备餐和营业边界、时长及既有美术。完整发布待核；下一步 Living Days。 [风格规范](ODDPOT_3D_STYLE_STANDARD.md)。
- **当前 T3c 候选**：[可读性收尾](CB3_T3C_HEARTHCRAFT_READABILITY.md)，完整发布/玩家验收待核；下一轮 Living Days。
- **正式基线 T3b**：T3b 正式上线：PR197，main 9fd39de8，PR CI 46589972898/main CI 46590771726 21/21，Node 733/733，Pages 46590769395、公网 46590771550 success；玩家反馈菜单、员工、打烊文字颜色残留。
- **T3b 历史实施**：[全日 Hearthcraft UI 规格](CB3_T3B_HEARTHCRAFT_FULL_CYCLE_SPEC.md)，完整发布/玩家验收待核。
- **正式基线 T3a**：T3a 已正式上线：PR196，main 5961c140，PR CI 46584367802/main CI 46585209183 21/21，Node 732/732，Pages 46585207306、公网 46585208884 success；用户确认五准备场景美术成立，反馈营业与升级遗漏。 [规格](CB3_T3A_HEARTHCRAFT_UI_SPEC.md)。
- **T3a 历史实施**：[Hearthcraft UI 规格](CB3_T3A_HEARTHCRAFT_UI_SPEC.md)，以游戏化材质取代网页卡片，覆盖五准备场景。完整发布及玩家验收待核。
- **正式基线 T3**：T3 已正式上线：PR195，main 888732db，PR CI 46578907275/main CI 46579714502 均21/21；Pages 46579713663、公网 46579714358 success；玩家反馈时间语义成立但视觉网页感、prep遗漏，未通过主观美术验收。 [时间语义规范](CB3_T3_TEMPORAL_UI_SPEC.md)。
- **T3 历史实施**：[时间语义 UI 规格及实现记录](CB3_T3_TEMPORAL_UI_SPEC.md)，完整 CI/上线待验证；不修改玩家存档。验收后 Living Days。
- **试玩**：[新版首章](https://mastercook777.github.io/Oddpot-Kitchen/?render=3d&cb3=1&build=cb3-ld04d)；[旧入口](https://mastercook777.github.io/Oddpot-Kitchen/?render=3d)。保持存档隔离，不清空用户数据。package.json 的历史包版本与正式界面 build 标识分开核对。

## 叙事设计权威入口（2026-12-02）

[《怪味厨房》Narrative Bible v0.1](NARRATIVE_BIBLE.md) 为当前世界观、人物、NPC 知识边界及双重章节毕业的权威设计稿。旧 Google Drive GDD 及 Bible 副本只作历史参考；实际功能以 main 与 PROJECT_STATE 为准。近期路线：LD03B → Living Days 收尾 → Narrative Foundation → 第一章经营／迷宫／剧情整合 → FTUE → Alpha → 云港。具体顺序见 ROADMAP；本次仅设计文档迁移，未实装新功能。

## 阅读顺序

1. [AGENTS.md](../AGENTS.md) — 唯一工作流和文档交付规则；本页只作入口，不复制另一套流程。
2. [PROJECT_STATE.md](PROJECT_STATE.md) 页首 — 实装、发布与玩家验收事实；每次先核对实际 main、package.json、src/、tests/。
3. [ROADMAP.md](ROADMAP.md) 页首 — 当前活跃任务、后置事项和历史边界。
4. [Oddpot 3D 风格规范](ODDPOT_3D_STYLE_STANDARD.md)、[CB3 T2.2 规格](CB3_T22_EXTERIOR_FINISH_SPEC.md)、[FEATURE_SPEC_TEMPLATE](FEATURE_SPEC_TEMPLATE.md)；需要时查阅相关历史规格与回归证据。
5. [DEVOPS-01](DEVOPS_01_RELEASE_PIPELINE.md)、[DEVOPS-02](DEVOPS_02_CI_LATENCY.md) — 历史技术实施记录；如有旧续接措辞，以 AGENTS.md 为准。

## 历史资料

旧入口中逐版追加的候选记录、云港审计队列及设计索引已由当前入口取代，保留在 [清理前完整 START_HERE 快照](https://github.com/mastercook777/Oddpot-Kitchen/blob/802b982239d216f53495997caa7eec53048a1bf5/docs/START_HERE.md)、PROJECT_STATE 与 ROADMAP 历史部分。技术约束、历史证据和已确认产品决策不因入口精简而删除或重新立项。
