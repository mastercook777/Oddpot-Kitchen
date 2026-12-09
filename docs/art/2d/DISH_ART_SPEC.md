# Dish Base Art
玩家确认每道菜一张 Base，不按品质或词条重复生图。先四道样本，菜单/替换候选优先；研发 3D 出品冻结。参考 [ART20 食材](../../ART20_INGREDIENT_ART_SPEC.md) 和 [ART22A 装盘](../../ART22A_MENU_PREP_REPORT_SPEC.md)。童话式立体手绘（方向 C）、约45°俯视、左上软光、完整器皿、居中统一尺度，主体约80–85%（待实测）；炒菜浅陶盘、炖菜深碗、烤串浅盘/木盘、蒸菜符合蒸笼。自然油光/阴影、普通也诱人；无文字、卡框、品质标记、额外蒸汽/星芒/魔法光效。透明背景，建议1024方形母版/512透明WebP候选。按真实 recipeId 注册；标准配方出图仅用于视觉相容 formulaId，主料不同回退真实装盘 SVG，不虚构食材。首批见[队列](../production/PRODUCTION_QUEUE.md)，品质由[程序渲染](../technical/DISH_QUALITY_RENDERER.md)。验收实际小屏、透明边缘、食材辨认、统一风格、上架/缺料不掩盖品质。

## 方向 C · 正式生产语言（2026-12-09）
玩家确认 C 方向；旧 A 半写实厚涂仅历史对照，B 平面童话绘本仅实验方向。C 在已批准立绘的童话书语言与 3D 温暖微缩世界之间建立联系，不重新定义全局风格。
- 造型：优先清晰大轮廓、饱满圆润的熟制食材、适度夸张真实奇幻生态特征；少量大块食材形成清晰主次，不用重复小碎块填满盘子。
- 笔触与光：可见但克制的手绘笔触、归纳的明暗色块、柔和体积过渡；暖主光和克制冷暗部，食物与器皿有接触阴影。鸡肉纤维、菌褶、菜叶纹理只保留代表性细节；自然油光为少量有形高光，不使用满面细碎镜面反光、塑料质感或照片式噪声。
- 色彩与器皿：暖陶土、奶油釉、低饱和森林绿等与世界材质呼应；同系列手作陶盘/碗，克制手绘装饰。保留食材身份及熟制色泽，紫蓝菌盖/浅菌褶、卷卷蔬菜的螺旋叶形等不丢失。奇幻来自食材生态，不靠发光、星芒、蒸汽或虚构装饰食材。
- 参考：生产前取得实际已批准人物立绘及 ART20 食材图像（记录文件/版本及真实像素是否提供给生成器）；ART22A 装盘规范与实际配方为内容约束。只有文字参考时必须明记，不冒称已做像素对齐。比较板仅为风格示意：A 非原始母版像素对照，B/C 中额外绿色点缀不属于标准配方，不能作为正式料理资源或直接裁图入库。
- 构图：沿用本页既有约45°俯视、左上软光、完整器皿、80–85%主体长边、统一尺度、透明背景和每菜一张 Base；建议原生1024方形单图，若四宫格或重采样如实记录真实裁块分辨率，不冒称原生母版。
- 审图门禁：用相同配方、视角、装盘、尺度检查首批四张的统一性；在深浅底及32/48/64px比较轮廓、主料辨识、肉/菌/菜材质、食欲感、笔触、色板及透明边缘；实机菜单/替换候选验收由开发端完成。无文字、卡框、品质光效和未经配方支持的食材。玩家方向批准不代替每张母版批准。

### 通用生产提示（每道菜再追加真实配方与器皿）
Cozy fantasy dimensional storybook food illustration, hand-painted gouache-like color masses with restrained visible brushwork, rounded expressive ingredient silhouettes, softly modeled volume, warm upper-left light and subtle cool shadows, appetizing cooked colors and restrained natural glaze, rustic handmade cream ceramic, consistent 45-degree elevated view, complete centered vessel on true transparent background, no text, garnish not in recipe, steam, magical effects, badges or frame; avoid photoreal microtexture, plastic gloss, flat vector art and noisy speckles.

## 永久风格锁 · P0-C 批准母版（2026-12-09）
玩家已认可首批实机效果；P1 首轮偏写实被退回。料理的第一视觉锚点是首批四张实际批准母版，不再用概念对比板、泛用参考或仅文字 Prompt 重新定义 C。人物立绘/ART20 食材仍为辅助材质与身份参考。
- 固定参考： [P0 批准素材提交 8199ee5](https://github.com/mastercook777/Oddpot-Kitchen/tree/8199ee55e6ffecdbc68f4e6c670b409e4bae7a8d/assets/dishes)，四张 WebP 名称及批准 PNG Drive ID、SHA-256 见 [Registry](../production/ASSET_REGISTRY.md)。不得改画/覆盖母版。每批生产前真实读取四张图像像素，优先使用批准高清 PNG；可用生成工具支持的参考输入时应直接提供实际像素，选最相近厨具/食材的锚点，并登记参考 ID、版本及实际输入情况。无法确认生成器像素条件化时如实记录，不得把文字描述称为像素参考；若连实际参考图像都无法取得则标 blocked，不开启正式批量生产。
- 禁止风格漂移：以批准鸡肉、菌菇、菜叶的造型归纳程度控制新食材。高光以少量柔和色块为主，禁止强白色油膜/密集亮点、写实肉纤维、玻璃般透明洋葱、过强明暗反差和艳丽色饱和；圆润饱满、适度夸张，保留代表性熟制质感。陶器釉色、轮廓、约45°斜俯视、光向和主体尺度延续定稿。不同菜仍按真实配方/厨具塑造差异，不复制同一堆料构图。不能用整体降饱和或模糊滤镜掩饰造型/笔触问题。
- 每批默认最多四张，领单先查 [Tracker](../production/DISH_ART_TRACKER.md) 和最新 CB_FORMULAS standard 行，核对真实主料、厨具、名称及配方 ID；不得按历史名称或 alternate 主料猜图。不同配方保留真实 SVG fallback。
- 新增内部审图硬门禁：在相同方形尺寸、主体占比、深浅背景、32/48/64px，以及较大同尺度图，把新候选与首批批准资产并排；逐菜检查造型/笔触、食材身份/厨具、暖冷光色、油光/微纹理、器皿与视角、透明边缘和小图辨识。记录实际对照板、结论和问题；明显比锚点写实、光泽/反差偏移或配方错误即 rework，不送玩家审批、不进 Drive 正式归档、不入库。允许按差异重制，不改批准锚点。通过内部对照后仍须玩家明确批准每张母版，之后按原 SOP 中转。开发接入后另记实际游戏验证和玩家反馈。
