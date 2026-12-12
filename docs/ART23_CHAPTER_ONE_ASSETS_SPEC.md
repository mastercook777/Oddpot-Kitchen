# ART23 · 第一章剩余美术

基线为 [ART22E](https://github.com/mastercook777/Oddpot-Kitchen/pull/330) 的 `49f8ed84`。按 [ROADMAP](ROADMAP.md) 的 ART09 顺序继续核查第一章现有角色、怪物和资产。本批使用 `dev/cb3-art23-chapter-one-assets`，统一发布版本为 `v0.16-CB3-ART23`。

## 孢子怪

- `sporeling` 是幽光菌沼已有的远程怪物。它此前借用兜底模型，仅以紫色区别。依据[原像素造型](../src/pixels_v041.js)的紫色菌盖、浅色斑点和短足，使用现有 Three.js 材质做专属轮廓。
- [共享模型工厂](../src/three_y3_enemy_models.js)服务[出发预览](../src/three_z2c3_departure.js)和[实际战斗](../src/three_y3_forest.js)。普通模型正面为 +Z，脚底为 Y=0，包络约 0.691 × 0.666 × 0.552 世界单位。森林模型 9 个网格、1,944 三角面、4 种既有材质。沿用程序生成和已有行走、受击表现。精英沿用 5 个金色标记。没有外部模型、贴图、骨骼或动画剪辑。
- 资产登记使用本分支的源码。资产 ID 为 `sporeling`，类型为程序化敌人模型，来源为仓库内共享工厂和原像素造型，无独立母版文件。地图、攻防、掉落和存档沿用 [ART16](ART16_FIELD_ECOLOGY_SPEC.md)。

## 孢子怪验证

- `node --test tests/art16_field_ecology.test.js tests/art15_field_camera.test.js tests/v011a_field_readability.test.js` 共 8 项通过。
- 本地 Three.js 几何核对通过。脚底接地、包络和精英标记符合预期。九种其他模型样本与基线一致。Vite 生产构建通过，仍有既有 CSS 选择器和大包告警。
- Windows Chrome 软件 WebGL，390 × 844。出发预览和幽光菌沼分别用独立加载验证，两个消费者均调用新工厂且已目视查看截图。出发用 CB3 清晨存档。战斗用 seed 15742、`safe` 路线、`glow_mushroom`，经 `startActionField` 生成敌人，仅在样本里将主角放到孢子怪附近。浏览器未报 JS 或着色器错误。尝试在同一浏览器上下文手动替换存档时场景就绪超时，拆成独立加载后通过。
## 菌王

- `boss_spore`（遭遇 ID `spore_king`）此前使用通用首领模型。按[原像素菌王](../src/field_bosses_v011g.js)和[首领规格](V0.11G_BOSSES_NPC_INGREDIENTS.md)，在共享模型工厂加入分层紫菌盖、木甲肩和根足，以及胸口孢心。场地尺寸、攻击、掉落与第三段风险路线资格沿用既有逻辑。
- 资产登记使用本分支的程序化几何。正面 +Z，脚底 Y=0，包络约 1.452 × 1.293 × 1.211 世界单位。森林渲染使用 19 个网格、4,104 个三角面和 7 种既有材质。几何核对通过。九类对照模型与前一提交一致，包括熔心椒王、云港首领和孢子怪。
- `node --test tests/v011g_boss_food.test.js tests/art16_field_ecology.test.js` 共 12 项通过。Vite 生产构建通过，告警同上。
- Windows Chrome 软件 WebGL，390 × 844。CB3 seed 15742 的 `risk` 路线第三段 `spore_gate` 通过 `startActionField` 生成 10 HP 菌王。确认战斗渲染加载了 19 个网格及首轮孢子扇射的 3 条预警线，目视检查菌王和孢子怪同屏。浏览器未报 JS 或着色器错误。样本将主角放在交战距离内并延迟了普通敌人攻击，以便观察首领。

## 探索奇遇

- 神秘商人（`merchant`）使用紫色帽衣和带黄铜扣的背包。采蜜旅人（`traveler`）使用草帽、绿衣和蜜罐。两者原先共用一种外形。温泉晶簇（`ecology`，`spring`）使用三簇棱晶和岩座，森林月露花丛继续使用植株模型。形体参考[既有奇遇像素资产](../src/field_pixel_herb_v011c.js)，运行模型由[探索 3D 渲染器](../src/three_y3_forest.js)程序生成。
- 神秘商人与采蜜旅人各 13 个网格，分别为 2,340 和 2,472 个三角面，高约 0.91 世界单位。温泉晶簇 7 个网格、336 个三角面，高约 0.62。旧档节点、报价、碰撞、交互和掉落仍由原有系统处理。
- 390 × 844 Chrome 软件 WebGL 已实景检查。正式 CB3 自然规划商人（seed 2，森林秘径）、旅人（seed 1，森林秘径）和晶簇（seed 1，热泉浅滩）。截图中三者可辨。浏览器加载了已更新的模型，旧 ART22E 试玩链接更新为 ART23，未报 JS 或着色器错误。

## 验收和发布

- 本批集中补齐 5 个在第一章正式 3D 中使用通用造型的对象。其余现有常见敌人、熔心椒王、餐馆常见客人和已登记食材具备各自的现行造型。云港资产沿章节路线保留。
- 34 项本地专项、生产构建和离线包再生成通过，仍有既有 CSS 与大包告警。离线入口为现有 2D 玩法，版本同步到 `v0.16-CB3-ART23`。正式 CI、合并和同 SHA 公网结果以合并 PR 记录为准。
- 下一产品阶段沿原路线回到 Narrative Foundation 与 Chapter 1A 三星经营回归。真机帧时和玩家主观美术体验待验证。
