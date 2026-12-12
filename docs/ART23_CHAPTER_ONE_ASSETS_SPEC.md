# ART23 · 第一章剩余美术

基线为 [ART22E](https://github.com/mastercook777/Oddpot-Kitchen/pull/330) 的 `49f8ed84`。按 [ROADMAP](ROADMAP.md) 的 ART09 顺序继续核查第一章现有角色、怪物和资产。本批使用 `dev/cb3-art23-chapter-one-assets`，阶段为 L1 候选。

## 孢子怪

- `sporeling` 是幽光菌沼已有的远程怪物。它此前借用兜底模型，仅以紫色区别。依据[原像素造型](../src/pixels_v041.js)的紫色菌盖、浅色斑点和短足，使用现有 Three.js 材质做专属轮廓。
- [共享模型工厂](../src/three_y3_enemy_models.js)服务[出发预览](../src/three_z2c3_departure.js)和[实际战斗](../src/three_y3_forest.js)。普通模型正面为 +Z，脚底为 Y=0，包络约 0.691 × 0.666 × 0.552 世界单位。森林模型 9 个网格、1,944 三角面、4 种既有材质。沿用程序生成和已有行走、受击表现。精英沿用 5 个金色标记。没有外部模型、贴图、骨骼或动画剪辑。
- 资产登记使用本分支的源码。资产 ID 为 `sporeling`，类型为程序化敌人模型，来源为仓库内共享工厂和原像素造型，无独立母版文件。地图、攻防、掉落和存档沿用 [ART16](ART16_FIELD_ECOLOGY_SPEC.md)。

## 验证与接续

- `node --test tests/art16_field_ecology.test.js tests/art15_field_camera.test.js tests/v011a_field_readability.test.js` 共 8 项通过。
- 本地 Three.js 几何核对通过。脚底接地、包络和精英标记符合预期。九种其他模型样本与基线一致。Vite 生产构建通过，仍有既有 CSS 选择器和大包告警。
- Windows Chrome 软件 WebGL，390 × 844。出发预览和幽光菌沼分别用独立加载验证，两个消费者均调用新工厂且已目视查看截图。出发用 CB3 清晨存档。战斗用 seed 15742、`safe` 路线、`glow_mushroom`，经 `startActionField` 生成敌人，仅在样本里将主角放到孢子怪附近。浏览器未报 JS 或着色器错误。尝试在同一浏览器上下文手动替换存档时场景就绪超时，拆成独立加载后通过。
- GitHub 分支为交接点。下个小项继续核查其他第一章角色、怪物及剩余资产的实装缺口。真机帧时、玩家美术验收、正式 CI 和公网发布待验证。达到美术批次的验收目标后，按 [AGENTS](../AGENTS.md) 同步版本及缓存并进入 L2。
