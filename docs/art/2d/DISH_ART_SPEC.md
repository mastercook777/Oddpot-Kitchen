# Dish Base Art
玩家确认每道菜一张 Base，不按品质或词条重复生图。先四道样本，菜单/替换候选优先；研发 3D 出品冻结。参考 [ART20 食材](../../ART20_INGREDIENT_ART_SPEC.md) 和 [ART22A 装盘](../../ART22A_MENU_PREP_REPORT_SPEC.md)。童话式立体手绘（方向 C）、约45°俯视、左上软光、完整器皿、居中统一尺度，主体约80–85%（待实测）；炒菜浅陶盘、炖菜深碗、烤串炭灰暖棕双耳铸铁浅托盘、蒸菜符合蒸笼。以哑光漫射明暗表现熟制食欲感；无文字、卡框、品质标记、额外蒸汽/星芒/魔法光效。透明背景，建议1024方形母版/512透明WebP候选。按真实 recipeId 注册；标准配方出图仅用于视觉相容 formulaId，主料不同回退真实装盘 SVG，不虚构食材。首批见[队列](../production/PRODUCTION_QUEUE.md)，品质由[程序渲染](../technical/DISH_QUALITY_RENDERER.md)。验收实际小屏、透明边缘、食材辨认、统一风格、上架/缺料不掩盖品质。

## 方向 C · 正式生产语言（2026-12-09）
玩家确认 C 方向；旧 A 半写实厚涂仅历史对照，B 平面童话绘本仅实验方向。C 在已批准立绘的童话书语言与 3D 温暖微缩世界之间建立联系，不重新定义全局风格。
- 造型：优先清晰大轮廓、饱满圆润的熟制食材、适度夸张真实奇幻生态特征；少量大块食材形成清晰主次，不用重复小碎块填满盘子。
- 笔触与光：可见但克制的手绘笔触、归纳的明暗色块、柔和体积过渡；暖主光和克制冷暗部，食物与器皿有接触阴影。鸡肉纤维、菌褶、菜叶纹理只保留代表性细节；仅允许少量柔和宽色块手绘高光，不使用满面细碎镜面反光、塑料质感或照片式噪声。
- 色彩与器皿：暖陶土、奶油釉、低饱和森林绿等与世界材质呼应；炒/炖使用同系列手作陶盘/碗，克制手绘装饰；烤串采用无花纹的手作铸铁托盘，详见下文。保留食材身份及熟制色泽，紫蓝菌盖/浅菌褶、卷卷蔬菜的螺旋叶形等不丢失。奇幻来自食材生态，不靠发光、星芒、蒸汽或虚构装饰食材。
- 参考：生产前取得实际已批准人物立绘及 ART20 食材图像（记录文件/版本及真实像素是否提供给生成器）；ART22A 装盘规范与实际配方为内容约束。只有文字参考时必须明记，不冒称已做像素对齐。比较板仅为风格示意：A 非原始母版像素对照，B/C 中额外绿色点缀不属于标准配方，不能作为正式料理资源或直接裁图入库。
- 构图：沿用本页既有约45°俯视、左上软光、完整器皿、80–85%主体长边、统一尺度、透明背景和每菜一张 Base；建议原生1024方形单图，若四宫格或重采样如实记录真实裁块分辨率，不冒称原生母版。
- 审图门禁：用相同配方、视角、装盘、尺度检查首批四张的统一性；在深浅底及32/48/64px比较轮廓、主料辨识、肉/菌/菜材质、食欲感、笔触、色板及透明边缘；实机菜单/替换候选验收由开发端完成。无文字、卡框、品质光效和未经配方支持的食材。玩家方向批准不代替每张母版批准。

### 通用生产提示（每道菜再追加真实配方与器皿）
Hand-painted fantasy storybook illustration, matte gouache pigments, broad diffuse shading, simplified organic shapes, soft opaque painted color transitions, warm muted palette, gentle dimensional form. Food surfaces are predominantly matte, with minimal broad painted highlights; dry-roasted surfaces and softly painted caramelized edges. No oily coating, wet sheen, glaze, specular reflections, bright white hotspots, glossy sauces, plastic shine, photographic food styling, realistic surface microtexture or hard 3D-rendered smoothness. Use broader painted value grouping and softer opaque brush simplification. Same-type ingredients vary naturally in size, shape, angle, cut surface and doneness; grill marks sparse and irregular, not identical. Vessel by approved category; GRILL matte charcoal-brown undecorated oval cast iron tray, thick rim and two handles. Consistent 45-degree elevated view, soft upper-left warm light, complete centered vessel, true transparent square background, subject long edge 80–85%. Only actual recipe ingredients; no text, frame, extra garnish, steam, magical effects, infographic, labeled sheet or comparison layout.

## 永久风格锁 · P0-C 批准母版（2026-12-09）
玩家已认可首批实机效果；P1 首轮偏写实被退回。料理的第一视觉锚点是首批四张实际批准母版，不再用概念对比板、泛用参考或仅文字 Prompt 重新定义 C。人物立绘/ART20 食材仍为辅助材质与身份参考。
- 固定参考： [P0 批准素材提交 8199ee5](https://github.com/mastercook777/Oddpot-Kitchen/tree/8199ee55e6ffecdbc68f4e6c670b409e4bae7a8d/assets/dishes)，四张 WebP 名称及批准 PNG Drive ID、SHA-256 见 [Registry](../production/ASSET_REGISTRY.md)。不得改画/覆盖母版。每批生产前真实读取四张图像像素，优先使用批准高清 PNG；可用生成工具支持的参考输入时应直接提供实际像素，选最相近厨具/食材的锚点，并登记参考 ID、版本及实际输入情况。无法确认生成器像素条件化时如实记录，不得把文字描述称为像素参考；若连实际参考图像都无法取得则标 blocked，不开启正式批量生产。
- 禁止风格漂移：以批准鸡肉、菌菇、菜叶的造型归纳程度控制新食材。高光以少量柔和色块为主，禁止强白色油膜/密集亮点、写实肉纤维、玻璃般透明洋葱、过强明暗反差和艳丽色饱和；圆润饱满、适度夸张，保留代表性熟制质感。各类别器皿材质、轮廓、约45°斜俯视、光向和主体尺度延续定稿。不同菜仍按真实配方/厨具塑造差异，不复制同一堆料构图。不能用整体降饱和或模糊滤镜掩饰造型/笔触问题。
- 每批默认最多四张，领单先查 [Tracker](../production/DISH_ART_TRACKER.md) 和最新 CB_FORMULAS standard 行，核对真实主料、厨具、名称及配方 ID；不得按历史名称或 alternate 主料猜图。不同配方保留真实 SVG fallback。
- 新增内部审图硬门禁：在相同方形尺寸、主体占比、深浅背景、32/48/64px，以及较大同尺度图，把新候选与首批批准资产并排；逐菜检查造型/笔触、食材身份/厨具、暖冷光色、油光/微纹理、器皿与视角、透明边缘和小图辨识。记录实际对照板、结论和问题；明显比锚点写实、光泽/反差偏移或配方错误即 rework，不送玩家审批、不进 Drive 正式归档、不入库。不合格整批从批准锚点重新生成，不对候选微调，不改批准锚点。通过内部对照后仍须玩家明确批准每张母版，之后按原 SOP 中转。开发接入后另记实际游戏验证和玩家反馈。

## GRILL 专属器皿方向 · 玩家确认 2026-12-09
- 炒锅用圆/花边浅陶盘；炖锅用深陶碗；烧烤用椭圆双耳铸铁浅托。蒸菜器皿另做样本定稿，不以概念图直接冻结。统一的是造型归纳、手绘笔触、暖色灯光及比例，不是所有器皿都用碎花。
- 铸铁：深炭灰偏暖棕、厚实一体铸造边缘和双耳孔、克制手作锻造纹理与柔和边缘高光，内盘有浅壁。无碎花/金饰，不用木/陶质感、纯黑死色、镜面反射或照片式粗噪点；食材以哑光色块保持明亮，烤痕概括为少量棕色笔触。约45°斜俯视，完整托盘与串签，长边80–85%，深色背景及32/48/64px特别检查边缘/食材辨识。
- 玩家确认的是强化铁盘概念方向（gen_id 5c768109-c07d-44fc-848d-cdb34aaf925e），并非其中的料理或母版；概念板不可裁作生产资源。P2-C 四张独立候选需逐菜审核；批准后才能作为 GRILL 补充锚点，P0-C 四张仍是全局永久锚点。

## P2-C GRILL 正式补充视觉锚点与修改控制（玩家批准）
- [四张 R2 已批准烧烤运行图](https://github.com/mastercook777/Oddpot-Kitchen/tree/a57e7415abf9ec5dd7fdfc6d90d84995271ac352/assets/dishes)；高清 PNG、源图、实际生产指导、对照图与哈希见 [Registry](../production/ASSET_REGISTRY.md)。P0-C 四张仍是全局永久风格锚点；GRILL 生产须读取 P0-C 及 P2-C 实际批准图像，以低油光版 R2 为器皿、烤痕、光泽、比例的补充参考，不使用高油光或后续退回试片。已批准母版不得覆盖。
- 所有料理油光对标 P0-C 及同类别批准图，以少量柔和手绘高光呈现熟制食欲感；禁止烧烤因品类不同而增加镜面亮斑、密集白点或油膜。烤痕少量棕色笔触，不压过主色。
- 初次生成即要求同类食材有自然大小、轮廓、朝向、切面、焦痕及熟制程度差异；尤其蘑菇、肉块、菜叶不得像同一图块机械复制排列，同时维持食材身份与真实配方。器皿统一不等于所有摆盘相同。
- 禁止对未批准料理候选做生成式局部修改、图生图微调或连续编辑。只要本批任何候选未通过内部审图或玩家审图，本批所有未批准候选整体退回 rework，从 P0-C 及对应类别已批准锚点重新生成完整批次，使用修正后的制作指导，不使用退回候选作为图像输入，不混用不同轮次候选凑批。保留历史源图和拒绝原因；已批准批次不重绘。切分、去底、等比缩放和格式转换等非生成式技术处理仍允许。审核以实际游戏用途及统一风格为准，非关键大图瑕疵可在玩家明确接受后记录冻结，但配方错误、透明边缘问题、严重风格偏移不可跳过。无正式批准不入库。

2026-12-10 玩家更新：整批重绘规则取代此前最多两轮生成式修改的规定。P3-C 初次四张和后续两张局部重绘试片均未批准，不混用，不入库。

## 2026-12-10 · P3-C 哑光输入基线（替代旧 glaze 正向提示）
P3-C 全批已获批准，见 [素材提交](https://github.com/mastercook777/Oddpot-Kitchen/commit/fc715e033d985705f214ed308169c751c499d091) 和 [Registry](../production/ASSET_REGISTRY.md)。正式生产使用上述新版通用提示；不再正向使用 natural glaze / glossy / oily 等词。P0-C 为全局锚点，P2-C R2 为器皿与烧烤锚点，P3-C 四张为补充哑光、食材形态和稀疏烤痕参考，不替换旧批准母版。新批优先在独立、干净的生图聊天上传实际批准参考（P0/P2，必要时选择P3），仅提供正式配方与精炼生产提示；不携带历史失败图及流程讨论。输出原始独立图，回管理聊天审图/入库。仍执行整批重绘，不微调失败候选。组合方案本次实际可用，不声称已经证明提示词或参考条件化单独因果。
