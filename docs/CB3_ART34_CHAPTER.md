# ART34 · 第一章　炉火彼岸

本地基线 ddac86d5，main 仍为 ART25，私密站点为 ART33。仅在本地分支和原私密站点迭代。沿用 [叙事设定](NARRATIVE_BIBLE.md) 第 7、8 节。目标为新档可连续通关并回店，保留既有 CB3 存档、旧入口、剧情与真实订单。无第二章市场、跨区库存、付费、跳关或核心经济重置。

## 玩家旅程

1. 经营。保留厨王、三次评鉴与万味会宴的真实要求。从空档经界面操作，记录实际天数、尝试、困难与修改。让后期玩家知道下次能做什么，不重新引入常驻任务框。
2. 公会同意调查。三星后承接镇外旧址线索，师傅手记与公会印记指向森林旧炉。以一次场景内互动说明动机，选择出门，整装仍可选便当和厨具。老三星档补接，线索不代替实战。
3. 回声炉庭。独立森林遗迹三段，循迹点燃石灶，敌人与地形变化，终段面对守火陶兽。点亮后有实景与文字反馈，初次和日常探索分开。失败可再试，保留星级、照常结算，不可刷通关奖励。
4. 余温。只有首领确实战败才进入炉心修复。主厨用两处炉火的经验重接炉温，出错可以重试；恢复稳定后穿过门，看见另一片真实的天空。师傅下落仍未知，见闻记入手记。允许略读、跳过演出和断点续读，不能靠跳过解锁。
5. 回店。展示章节回忆和真实通关日，可回看，后续可继续经营。通关只记一次，不打开旧版云港直接传送，不覆盖正常经济或重复扣料。

## 风险与验收

以独立浏览器存档走完整主线，核对三星前资格、旧档、失败、刷新、重复操作、阻断剧情、窄屏触控和 WebGL；用专项和全量测试、生产及离线构建、站点包验证。移动端模拟与真机区分，记录差异。
## 本地候选实施与实玩

- 已接通“清晨评鉴师来访 → 公会来信 → 整装选路 → 日月双灶 → 回声廊六秒接力 → 守火殿 → 炉心 → 过门 → 写进手记 → 小馆”。接力超时可当场重来。守卫有十字火线、回声砸、二连砸和炉鸣。倒数结束时身在任一灶圈内可冷却护壳。首败损失按既有规则结算，本次可满血再战一次，保留伙伴、祝福和便当的使用状态，不再重复结算。
- 旧三星档接续公会调查。无叙事登记的早期 CB3 档从来信开始。稍后可在晨露森林再次选路，现场选择与真实资格一致。普通旧入口不改世界。章节进度写入同一 CB3 存档的 chapterOne，记调查、守卫、火候、稳定和首次跨界日。短场景可点过，关游戏后从当前步骤继续。门后只留下见闻。结尾用当次万味会宴获认可且满意最高的菜作回忆，缺记录时有独立文本。手记回看不结算。未添加跳关接口。
- 一份连续空档，默认 seed 20261009，Playwright 独立 Chrome，点击、移动键与浏览器时钟。ART33 现有经营流程 390×844，2D，从第 1 天到第 9 天三星；原样续存到 ART34，2D 和 3D 分别实玩第 10 天终章。使用存档读取与截图核对结果，未用预设或改档补进度。首次尝试二连砸战败。开发阶段从同一进度读回练习，加入再战后另跑同档故意失败、再战取胜至回店。物理真机性能和首次游玩难度仍需测试。
- 前九天均选择跳过探索，靠采购、研发和实际营业。此单次记录用于发现问题，不能外推首通率、经济均值或标准时长。说明当前纯经营也能拿齐星章，探索动机仍可通过食材线索加强。保持玩家选择，不以强制采集限制经营。
- 第 3 天火椒噼啪肉应战，厨王满意 74。第 4 天首星扩到四桌，第 7、8 天二星评鉴 92、89 分。第 9 天三席满意 85、92、80。共上菜 100 / 103，余额 671 金币。第 10 天守卫击破、双灶复燃、见到另一片天空，写入第 10 天。回店后换上幽光菌锅舞，重新采购、预制并启动营业。
- 根据实玩校正二星报名日、晋升办理时段、员工餐说明。把三席口味、预算流失、会宴得分和下一步分开放到备战与结算；避免旧版传送门提示和结尾空背包提示。修复小屏预警遮挡、旧版缓存标记、离线场景作用域和手记回看。
- 本地留档在 .playtest/grad34/（含逐日账、逐日屏幕和 afterStar3.json）、.playtest/test34/（含第 10 天的现场、失败再战、通关和继续经营）。测试用存档与工具脚本不在站点里。文档只记私测候选，未更改 GitHub 版本记录或远端。

## 插画来源

两张原创 OpenAI ImageGen 插画，仅转码为 WebP。离线版嵌入数据，在线版仅随剧情加载。PNG 留在生成目录，分别为 exec-e6f294ba-3614-4faa-bb08-1b0338d094c2.png 和 exec-5e5e4749-5abe-4967-94f3-9223e43afd5b.png。

### assets/brand/art34-gate.webp

Create one premium original painted vertical 9:16 storybook location illustration for a mobile fantasy cooking adventure, no text or UI. Inside a circular ancient stone oven-house at blue hour in a mossy giant cedar forest, front view symmetrical with depth. The hero landmark exactly centered in upper-middle: a huge ROUND MOONGATE made from worn pale stone blocks and teal glazed ceramic inlaid with copper piping, its circular doorway SEALED WITH DARK BLUE EMERALD STONE, engraved with the embossed simple symbol of a lidded cooking pot with three curling steam wisps. In the midground at each side of the doorway are two low squat ceremonial pot-shaped braziers, one amber and one blue, respectively marked by small golden sun and crescent moon emblems. Their glow is soft and subdued. Very large round brass cooktop inset in paving at bottom, leading concentric seams; leave bottom quarter uncluttered dark with moss and shadows. Little mushrooms and ferns growing up walls, autumn copper leaves, tiny sparks drifting, a shaft of warm honey dappled light coming from upper left through the broken roof. Distinct clear soft-edged chunky shapes, playful curved proportions, subtle gouache brush marks on tactile materials, dark spruce-blue silhouettes, golden rim light, cozy dramatic magical warmth, polished lovingly handpainted Japanese adventure game key art. NO people or creatures, NO text letters writing runes numbers labels, no graphic border. ONE full bleed portrait painting.

### assets/brand/art34-sky.webp

One magnificent original full bleed portrait 9:16 VERTICAL vista. A page-turn reveal at the end of a cozy storybook fantasy cooking game, the first breathtaking sight of a civilization built on floating islands above a luminous sea of fluffy cream clouds at sunrise. Viewer standing at the edge of a little moss-covered ruined stepping-stone landing in the sky, bottom quarter in deep teal shadow with tiny blue flowers, copper rails and a chipped stone engraved with the simple symbol of a cooking pot with three wisps of steam. Looking out to where early warm sunlight illuminates a lively harbor village on a large floating island in the middle distance, the main cluster just ABOVE CENTER. A whimsical skyline of chunky pale plaster houses with curved terracotta and turquoise tiled roofs, a tall teapot-shaped copper lighthouse, brass wind turbines, sunny striped awnings, white wisps of fragrant steam rising from kitchen chimneys, tiny glowing windows, an aquamarine waterfall dissolving into sunlit cloud. One small graceful wooden delivery airship with a single red balloon sailing in from the right. Two distant satellite islands and layers of pale lavender mountain peaks receding. High airy blue sky, faint peach thin crescent moon. Very clear silhouette, atmospheric depth, modest number of beautiful textured details, amber edge lighting, subtle brush marks, softly rounded stylized perspective. Rich premium Japanese fantasy adventure game background illustration, painted with opaque gouache, lush and delightful, believable and full of hope. No people, no characters. NO text, UI, banners, watermarks or borders.

## 私测交付

- v0.16-CB3-ART34，原 GPT Site 第 11 版。2026-12-26 发布状态 succeeded，继续仅站点所有者可访问。站点源码 56f4d565992f06ca0d8cf8470ee69769172dbb0d，包内 220 个文件。入口沿用 CB3 与 3D 默认参数，逐文件核对其余资源。未推送 GitHub。
- python -X utf8 scripts/build-standalone.py 成功。npm.cmd run build 成功，仍有 Vite 大文件提示。npm.cmd test 1091 项全过，0 跳过。清理回看标记、旧式模块作用域和版本后重测。全量运行中对收工评价卡恢复原语义结构，另跑 ART34、ART33、v078 和正式界面 36 项全过，重新生成离线版与生产包。
- 发布包本地回归含 Chrome 3D、2D、320 / 390 宽度模拟、失败再战、修复中途续存、手记回看、通关后开店。3D 为软件渲染。未做手机真机验收，无公网发布或第二章商贸。