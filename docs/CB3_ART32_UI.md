# ART32 · 炉火食堂的手绘界面

基于本机 ART31 ad291474 和同版私密站点。主厨、食客、场景、品牌、立绘和料理保持原作。学习《动森》柔和轮廓、留白、就地选择与《幻想生活 i》图标辨识度和信息组织。使用原创图像，参考作品只作观察。

- 全程从深色硬边框改为奶油纸、森林青、蛋黄金，插画图标优先，控制符保持清晰。旧图形在资源不可用时回退。缩减遮挡，增强对比，处理版本标记、过小按钮、手势和层级。
- 覆盖首章开场、对话、日常出门、战斗与餐馆 HUD、研发、菜单备餐、经营账本、设置与结果。保持库存、计价、时间、订单和旧存档读取。沿用已有剧情和操作，没有新增解锁或玩法。
- 以窄屏与常规竖屏的真实点击、滚动、返回和刷新续读为重点，检查低动态、离线、兼容与构建。只更新原私密 Sites，不推 GitHub。真机体验单列。

## 实装

参考[《集合啦！动物森友会》的实际界面](https://interfaceingame.com/games/animal-crossing-new-horizons/)和[《幻想生活 i》关于配方对比、职业总览的说明](https://www.fantasylife.jp/fli/en/patchnote/ver_1_4_0/)，使用本作的烹饪器物、手记和餐馆美术。没有引入参考作品的资产。

- 保留 Logo 和昼夜外景，用手绘物件与圆角纸面区分工具、当前选择、主操作。对话保留原有角色、逐字进度、选择与跳过资格。常驻版本号回到标题和设置，开发调试标记保留。
- 大厅、整装、探索、背包与实时营业的状态分组。地图仍用实际地点与路线，选中与风险有独立反馈。菜单直点实图换菜，采购显示总价、上限与现有余额。备餐把预制与慢菜提示提前。研发缺料、满盘、更换厨具及出品反馈更明确。
- 手记去掉图鉴中的嵌套滚动，点选直达配方，回到图鉴恢复选中位置及焦点。只有认识的具名食客和实际伙伴使用现有角色立绘，匿名到访记录使用游戏 3D 模型小像，未遇见类型保持未知。账本按实际记录细分支出，成长页列明现有设施。重置与切换存档的按钮分隔，旧版链接显式指定 cb3=0，避免私密站点的默认启动参数带回首章。
- 背包修复确认数和删除数不一致的问题。UI 传入 exactSlot，按当下真实格子数量删除，过期格子失败返回，旧接口仍沿用旧版批量行为。改动保留原有确认，不变更仓库、菜价、攻击或存档结构。

## 资产

内置 ImageGen 生成两张原创透明 PNG 图集。第二张以第一张作渲染参考。运行文件 [art32-pantry.webp](../assets/ui/art32-pantry.webp) 共 245,508 字节，尺寸 768 × 576，每格 96 × 96。按 alpha 连通区域分格、等比收边，合入 6 张由真实顾客工厂渲染的 3D 头像。前 41 格为插画素材，含备用图案。第 42 至 47 格为首章食客，第 48 格留空。在线、单页与 Canvas 保留原图形回退。SHA-256 为 `275d6dc7396726a3e9c05bf9d34bc90a26b7aa48d0a892206bc2857af43fae12`。

<details><summary>内置 ImageGen 英文提示词原文</summary>

第一组

```text
A single square production-ready RPG game texture atlas, 5 columns x 5 rows = exactly 25 isolated beautifully hand-painted toy-like fantasy kitchen item icons on a TRANSPARENT background, perfectly evenly aligned. Each object large centered in its own equal square cell with generous 12 percent cell padding. Five straight rows of five. Do not draw grid lines, squares, text, numbers, labels, frames, plates under items or background. Art direction: whimsical handcrafted storybook, premium Japanese cozy life simulator, warm sunlit cream highlights, deep cocoa gently inked silhouette all around, soft gouache sculpted form, 3/4 view, appealing simplified plump rounded silhouettes, deep pine teal, vermilion and marigold. Read clearly when tiny. Each object a single bold silhouette. No particles outside.
Top row from left to right: (1) overflowing woven market basket of vegetables with a carrot (2) closed mint-green leather recipe journal a red bookmark and gold clasp (3) red lacquer bento box tied with a pale cream cloth knot (4) unfolded explorer map with a red X and trail on it (5) miniature warm restaurant cottage with red tiled roof.
Second row left to right: (1) shiny thick golden coin with embossed star (2) large plump golden five point star (3) round golden award medal with two red ribbons (4) warm brown leather explorer backpack (5) brass settings gear cog with teal center.
Third row left to right: (1) dark teal round iron wok with wooden stick handle and tasty stir fry (2) turquoise stew pot with handles and copper lid (3) one diagonal grilled meat kebab on wood skewer (4) round bamboo steamer with buns (5) domed silver cloche with gold knob.
Fourth row left to right: (1) chef's white toque with vermilion band (2) wooden clipboard with a cream paper menu, fork motif (3) pair of crossed iron fork and knife as one symbol (4) little gold and red hourglass (5) brilliant orange flame with yellow core.
Bottom row left to right: (1) glossy coral red heart (2) round yellow radiant sun with short triangular rays (3) golden crescent moon with one little golden star (4) cute red wood and brass shield (5) brass circular navigator compass with red needle.
Make all twenty-five objects fully visible and separated. Same visual weight throughout. Original, artisanal quality.
```

第二组

```text
Create the sequel to this game sprite sheet in the exact same rendering, plump rounded silhouette and colors. THIS time a NEW 4 by 4 perfectly aligned grid of 16 DIFFERENT utility icons for a cozy fantasy kitchen RPG, true transparent background square canvas. Each individual object fully separated from its neighbors, centered in an equal size square cell. Leave mandatory padding of at least 15 percent around every object. Preserve the hand-painted sunlit volume, cocoa outline, magical detail and cuteness for legibility at 28 pixels. No text, letters, watermark, backdrop, floor, frame, drop shadows or grid lines. Very simple strong silhouettes!
Top row from left to right: (1) ivory mail envelope sealed with a red wax stamp, (2) a small bundle of ripe golden wheat ears with two green leaves (3) small wooden signpost with a single red arrow board pointing right (4) an open thick old cookbook with yellow pages and red bookmark.
Row two: (1) cute plump rabbit face and small orange cat face together, a friends icon (2) little steaming turquoise tea cup on a saucer with an amber heart (3) red hand bell with gold rim and handle (4) pair of crossed iron chef's cleaver and wooden cooking spoon.
Row three: (1) small fluffy white cloud with three blue rain drops (2) one strong blue windy curling gust swirl with a soaring green leaf (3) fire orange sun setting behind a pair of green hills (4) a cute red-capped wild mushroom at the foot of two small green pine trees.
Bottom row: (1) fresh bright green sprout with two leaves (2) one chubby shiny roast drumstick (3) wooden construction hammer with head of steel (4) big plump orange pumpkin with green leaf.
Total exactly sixteen new icons in a single transparent sprite sheet, four columns and four rows. No surrounding objects, no decorations between objects, no overlap.
```

</details>

## 验证记录

本地工作分支 `dev/local-art32-ui` 从 ART31 起步，规格先行提交 df2ebb83。未操作 GitHub。首章和历史入口沿用各自的存档。保留地图下限、角色资格、剧情和旧版批量丢弃语义。

- `python scripts/build-standalone.py` 成功，单文件 7,720,383 字节。Vite 生产构建通过，保留大分块提示。站点发布包 212 个文件，除含默认启动参数的 index.html，逐个与本地源文件对照一致。
- 早期回归发现离线版标题还在上一个构建版本、旧测试只识别双参数丢弃、食客头像和次日按钮的旧回退分支未保留原表达。重新生成离线包，对确认动作增加精确按格断言并补充数值测试，保留未遇见门槛、原图回退及次日的导航标识。最终 25 项定向复测与 `npm.cmd test` 1,068 项均通过，无跳过。
- Chrome 模拟触屏。新档走过开场、整装、背包、回店、研发、菜单和备餐，另在同轮游玩记录里操作定神、翻炒、颠勺、起锅、开店、结算并进入第二天。这里的首晚为观察营业状态和流失的放置样本，没有主动出餐。亲自送餐、换灶另用独立档检查。只据此评估操作与界面。
- 站点本地副本复核 320 × 568 低动态、375 × 667、390 × 844 的 3D 首日流程与营业续玩，360 × 720 的 2D 离线流程。四份旧档对照日次、金币、库存、约定与结算。另测图鉴跳转与返回、伙伴切换、成长总览、摇杆选项、重置取消、切换旧版、图集加载失败回退。宿主手机安全区及真实手指的舒适度仍待实机反馈。
- 本地留存 `.playtest/ART32-review.html`，14 组 375 × 667 界面新旧对照，逐个验证 28 张截图解码，未把比对页打进游戏。

[原私密 GPT Site](https://oddpot-hearthlight.prettyfinch1.chatgpt.site) 已发布，保留站点原权限。Sites 源版本 `fbb63368e976c4569dbe0dbcff6b83cd50ab5913`，部署标识 `appgdep_6b2f8d0978e08191b0ab0675d42c1568`，状态 `succeeded`。浏览器验证使用同一发布文件集的本地副本。未发布至 GitHub 或 Pages。
