# CLOUD02 · 云港实玩与第二章重做

基于 main 46ce2479 / v0.16-CB3-CLOUD01。2026-12-30，候选。第一版的连续模拟与晚期读档分段检查没有回答完整游玩品质。玩家反馈首章布局复刻、航路粗糙、对白缺立绘和 UI 退步。本批次目标是玩家可辨认的港口生活，按实际一局做取舍。

## 范围与设计约束

- 第一天从麦粒的早餐赴约，阿岚介绍借来的码头厨房，给卸货工或送面包的人留饭。镜头与操作对齐新厨房，玩家找炉台、取餐并送桌。沿船舷布置厨房、候船客席与上岸通道，构图、天际、灯色、可用动线与首章独立。借灶、招牌、货梯、归航四次成长改变真实物件。
- 首次整装沿田埂看稻穗与风向，采集、改风、选支路，手记保留到过的地点。两大航线的十四区及塔内三翼需有能用于辨向的地貌、接地细节与地标，战斗、目标与交互优先，操作跟随实际场景。以伙伴经验引出冒险及机构反馈。
- 小羽第二天送来油透的信，港务簿接单、备菜和雇用，跟踪三波真实签收。小栖引出蒸笼，后续对票、取证、点灯和末宴。按实玩定位无意义重复、信息断层和最优策略单一问题，加入与经营日、航路、手艺和熟人相互回应的故事与可选操作，记录变更和结果。继续真实库存、价格、失败补救、三星门槛及独立账本，无测试特权。
- 七人表情与职业物件可从半身立绘识别，主厨复用批准资产。对话、手记和港务簿统一首章的绘本材质、层级和点击反馈。立绘标记来源、身份、尺寸、透明度、占位、授权，新增原画为本批候选，未作玩家定版。缩小屏幕也能看到场景、当前目标与行动。旧入口和首章表现冻结。
- 跳过只跳已呈现剧情，选择仍需确认，途中可续读，回读不给钱。既有世界状态、正式、旧版、重温、试演存档槽继续隔离。新增标记按缺省惰性补全，不抹进度。不得靠重复奖励或随机掉落推进。

## 验收

1. 在独立浏览器从真实赴约标题单次开始，在同一份连续自然进度完成末宴及章后。记录选择、阻塞、日结、冒险成败与实际耗时。只用玩家入口、键鼠触屏、正常时间，不注入存档、不分段读取、不用测试操作、不得以状态模拟代替。同步参考首章实景、叙事与经济。对照初版和迭代实屏，保留过程证据及局限。
2. 视觉分别核对 320、390 手机与横屏、旧档兼容、昼夜、人物身份、图标层级和真触点。测试碰撞、投影、寻路及采集、受击重试、预约、收入与解锁。离线版及在线真实加载都覆盖，复核新增文件指纹。避免移动端资源失控，无真机测量不声称实际帧率。
3. 按 DEVOPS-03 一次完整发布，补齐版本、缓存、离线、文档和测试。PR、主线完整门禁及同 SHA 的部署与实测成功后再交付，记录尚未解决的体验差距。

## 第一局 · 正式 CLOUD01，从第一碗到章后

实际运行在 Chrome 390×844 触屏视口，Playwright 操作按键、点击、等待出锅和停步，不改时钟。正式 Pages 的 sample=harbor 从边境收笔标题进入，进港种子 20261009。只导航一次、点一次「去赴约」，无脚本写存档、刷新、状态拼接或控制台推进。读界面与自动保存的位置、生命、障碍和订单作为观测，按方向键寻路。底层回归测试中的序列化往返另计。曾有按钮定位和时序错误，均在原页接着玩。实测计时从北京时间 2026-12-30 06:44:50 起至三星后次晨约 41 分 27 秒，至双港回信约 51 分 18 秒，包括阅读、看图、写代码和等候，不能用来估算普通玩家通关时间。

|云港日|售出/订单|日报收入|经营利润|满意|结算现金|星|
|---:|---:|---:|---:|---:|---:|---:|
|1|8/8|194|122|79|304|0|
|2|8/8|223|124|75|463|0|
|3|9/11|247|153|79|628|0|
|4|9/10|225|131|74|519|1|
|5|7/10|189|104|80|304|1|
|6|9/14|282|174|79|436|1|
|7|9/10|265|148|82|304|1|
|8|9/11|243|126|84|424|2|
|9|12/13|347|212|80|576|2|
|10|10/10|299|173|81|721|2|
|11|10/11|287|161|84|825|2|
|12|10/13|276|149|81|937|3|
|13|7/10|286|181|79|1072|3|

前 12 晚 110/129。营业收入含船酬，利润依日报口径，扩建、购买、进货等会额外影响钱包。第 13 行为结局后。单局受路线和备货影响，不能外推经济平衡。

- 第一碗留给收工的人。第一晚绕台取餐、亲送上桌，第二天雇小羽。三个晚上赚够添第三桌和买蒸笼。初评还说「两张桌子」，老橹让带便当却没有云港菜。第五天风翼兽处倒下，损失部分采收，保留进度。补货 99 金后蒸饭，两次动勺都正好，6 秒收火仍未熟，第二次 8.6 秒拿到优秀。第六天换路走位，击退风翼兽。渡轮三席全签，当晚只做成 9/14 份。
- 第七天回边境对焦褐、烘黄、白米，回来没换日。第八天复评。第九天三翼各走三室，再去灯芯栈道和灯室，两次收帆，风暴晶核带回。值班簿、老橹熄灯和缺口搪瓷缸形成完整呼应。第十、十一天已备齐申评条件，补完航图有价值，但主线被日期挡住。
- 第十二晚三星，选把搪瓷缸转个面。十四站、十处机关、七位伙伴、四类常规船单齐备。章后回旧馆，现有配方需要鸡肉，首晚 0/18。次日进晨露森林狩猎，拾回两份鸡肉，旧馆做成 4/15 单，得到一张真实委托。换取香辛箱，研发火椒云谷饭与蒜香雷羽蒸蛋，配云汽鸡香饭，用双蒸笼和炒锅接双港班船。三票全签，章后收到「另一头的家常菜」。五种船单都有回执，原有剧情 31/31，浏览器无页面异常。
- 对照实际回访的边境经营、整装和晨露森林，原云港的三灶船单、跨港调查值得保留，但初期店面与营业路径相似，机关与对白表现逊色。对称方桌改为船舷散座，进港时就能看到新厨房工作方式。保留首章成熟的厨位、备餐和配方体系，未声称所有维度或真机表现都超过首章。

## 新版中的可操作变化

- 阿岚交钥匙后，沿临空甲板、斜向双灶、中央出餐台与错位圆桌行走。添桌、挂帆、货梯、归航随实绩变化。二维回退与三维共用碰撞和投影，旧坐标落在改建物上就近挪到可走处，不动计时和手上订单。
- 小羽第一次送单讲传菜索。持票客排队、烹调或待取时，按「拉索」给当前桌挂旗。每晚限一次，菜出锅才沿索飞到桌边，落桌走同一笔交易。已被端走、停表、过期点击都不能抢单。港务簿分开显示菜牌可备、已备和全店用料缺口，均分预估不会保证客户一定点某种菜。账单标明每桌所点菜和失约原因。
- 老橹教避风和打包。鸡香饭抵消第一击含风刃，酸铃炒云米使危险航路快 5%，真实扣料。有风帆的岛可改风拿补给。王巢红色预警时走进蓝灯，打断、击晕、回厨具技。每盏限一次。倒下保留既有损失和当晚营业机会，老橹讲湿火柴。灯塔三翼沿用真实机关进度。
- 传菜索首次实交会收到篮底回信。第十天起在合票和升起货梯后，麦粒捎来面包纸，第一碗选给工人就卖清汤，选给麦粒就卖酸铃炒云米。满足后收画，手记留痕。若值班簿、回信、画、观星夜航回执齐备，第十一天白汀可提前来约。普通路线仍第十二天。桌数、厨位、回执、三种厨具真实销量、热菜签收、满意度及盈利门槛不动。
- 既有剧情的略过只进入下一段或停在选择，已读订单、识风旧档按原剧情资格使用。新标记在真实遇险、交付、收信与受邀时落在本港进度，不回补虚拟销售。故事分页仍同一槽，回顾无收益。跨港回信已交后收起旧提示。
- [角色立绘](art/production/CLOUD02_PORTRAITS.md) 18 张新图及 9 张既有表情，[本地餐盘](art/production/CLOUD02_DISHES.md) 13 张。航图 assets/brand/skyways-cloud02.webp 为本批专用 ImageGen 原画，1254×1254 WebP。地图方位、航线、迷雾、开放状态和厨具由游戏绘制。三维手工搭建，原有标题、首章人物与 42 张首章菜图未改。

## 复核与限制

第二局在开发中候选从相同标题新开，选请麦粒先坐。第一晚 8/8，第二晚拉索首桌，营业 7/7 收到回信。第四天三桌台词正确，第五天便当挡伤，王巢落水，当晚读到老橹来访。第六天在风暴回廊耗掉两盏灯，打赢风翼兽。渡轮虽成功，剩余食材只支持 5/14 份，推迟买第三灶，下一晚做成 10/10。该局开始后又补过表情、手记和提前约评，以相应专项与发布记录区分。离线和网页已用 320×568、390×844、844×390 新开检查，真机热稳定性、长期经营和玩家审美验收仍待反馈。

首轮全量测试识别二维回退路径和旧出发资源版本前缀的 3 个兼容问题。将船坞处理收进原绘制函数并保留前缀，原断言全部保留。75 项相关复测通过。第五句补小羽表情后，云港 57 项专项通过，含新增提前约评的整条规则路线。构建、全量门禁、Pages 及同提交指纹以本批 PR 和实际发布记录为准。

<details><summary>航图原画提示词</summary>

Create one premium painted game asset. A beautiful, full bleed, nearly square 1:1 aerial travel map illustration for an original comforting Chinese fantasy chef RPG, seen from an airship, no borders. Luminous sunny morning over an endless sea of sculptural creamy-white clouds with pockets of bright blue-green sky visible between, warm golden bounce light, slight paper tooth, soft warm gouache, painterly storybook travel-poster precision. Four very clear separate clusters of floating rocky islands, chained by swooping wind currents with a few curling tufts of clouds and distant tiny birds. The landmark placement matters for mobile interface. TOP CENTER at (50%,20%) an impressive tall red striped white nautical LIGHTHOUSE with roof of teal and copper turbine lenses atop a distant floating crag surrounded by cool violet mist and a dramatic indigo blue cloud bank, soft golden sun rays break in behind the tower. MID LEFT at (23%,51%) broad sunlit lime green RICE PADDY TERRACES atop a floating island, glistening blue irrigation pools, little orange roofed farmhouse and a large wood and white canvas windmill with four sails. MID RIGHT at (78%,50%) a jagged violet grey volcanic rock floating island with a giant white-feathered golden egg nest, crooked wooden masts, and a small blue lightning spark, and a lone flying seabird. BOTTOM CENTER at (50%,88%) a charming busy tiny wooden sky ferry port village with red round tiled roofs, green awnings, curved piers, a moored little yellow-orange dirigible with a green hanging gondola heading toward the map's center. Three strong landmark silhouettes are independent, each separated by clear space and open sky free of overlapping clouds. Saturated sunny turquoise blue sky, yellow rice, jade and warm orange accents. This is a scenic game illustration, absolutely NO lettering, no text, no compass, no numbers, no signs, no ribbon, no UI, no watermark, no labels, no lines or roads connecting islands, no graph, no player markers, no frame. High production-value depth, inviting, finely designed for clear readability at small size, warm and charming, rugged natural cliffs and leafy forests. Not a realistic photograph.

</details>
