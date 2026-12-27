# ART37 · 驿站与云港演出美术记录

候选仅用于 Oddpot Kitchen 的原私测站。需求与剧情见 [终章规格](../../CB3_ART37_CLOUDGATE.md)。没有导入第三方游戏美术、模型、音频或 Skyfront 素材。参考 Skyfront 的对话调度思路，保留实时场景和机位，说话一方出表情，初到云海留出空镜。无全屏剧情插画，减少动态时省去入场动画。

## 2D 表情

使用 ImageGen，以本项目已批准的主厨、动物立绘及现有麦粒的游戏内造型为视觉依据。主厨怯笑、惊讶，麦粒担心、交谈、开心。原始透明分栏 PNG 留在本机工作区，运行图已入库，未传外部素材平台。管线仅按栏分割、等比适配透明 768×1024 画布、WebP 质量 95 编码。检查了 Alpha、包围盒和对话框叠放。素材 ID 即文件名，麦粒在项目中的英文前缀为 mailli。需玩家审核画风和演出节奏。

| 路径 | 字节 | SHA256 |
|---|---:|---|
| .playtest/art37/kett_shy.png | 2343682 | 28cf0681a203feebace6fd52f4f087031963c3d002254622d7766e315ca64fd9 |
| .playtest/art37/mailli_wary.png | 1856267 | c4df3bb6507c8c696e055fd34479054efedf591533aa633bb6c31818c1b2ff88 |
| assets/portraits/kett_shy_bust_v1.webp | 191314 | 32ade7405ba1871b0ce377cb5be74cd7273346460e530c4fb04350221648108f |
| assets/portraits/kett_wonder_bust_v1.webp | 195752 | bf5146aa7975c9414b19244b62b9bcee0e96fdfbc1f4fb7652522a056624b1c1 |
| assets/portraits/mailli_chat_bust_v1.webp | 128792 | bd4c495202bbb563bb114ee746fc426863feb070288712c138e041398283648a |
| assets/portraits/mailli_delight_bust_v1.webp | 128834 | 77a1c584befd9eacb108cc390fde8738db635102de52122367e2de095793c8e8 |
| assets/portraits/mailli_wary_bust_v1.webp | 127794 | 2433dfe0b75abd1da495e19eef6185a0e99f9e388ed8b56fef7280e0e75368c5 |

### 主厨生成提示词

```text
Create an extremely faithful ALTERNATE EXPRESSION SHEET of the original storybook chef in this reference artwork for the same RPG, isolated on transparent alpha. Same approved proportions, same large chef's hat with the single golden round disk and horizontal little dash on RIGHT side of image, same face and eyes, same brown curls, blue sleeves, red collar scarf, cream apron, leather satchel strap exactly. Warm little soft brown contours, tactile storybook painted gouache strokes. NO redesign. Keep him human. Show TWO matching WAIST-UP cutouts of the SAME chef, completely separate side-by-side, matching scale, front view slightly turned looking towards screen RIGHT. Landscape canvas 3:2, generous gap between the cutouts, preserve FULL hat and sleeves on each. LEFT portrait: slightly embarrassed sheepish grin, closed eyes, pink blush on cheeks, one hand behind his head; RIGHT portrait: eyebrows up with wonder seeing the sky, eyes wide with white highlights, small open delighted mouth, an expressive hand shading his eyes. Waist up ONLY, no feet, no utensils, no other characters. NO words, background, border or frame, transparent alpha. Professional beautiful high-quality reactions to use at small size. Keep faces, costume, lighting, materiality, proportions and paint style as close as humanly possible to the provided chef.
```

### 麦粒生成提示词

```text
Create ONE landscape transparent RPG character sprite sheet for our original game Oddpot Kitchen. Three separate, evenly spaced, NOT TOUCHING waist-up portraits of the SAME original bird baker "Mai Li" in a single horizontal row on pure alpha. Square-ish portrait cutouts occupying the left, middle and right third respectively, all same scale, generous clear transparent gutters. Match the warm painterly storybook hand-painted gouache look of reference #1 and #2 exactly, creamy highlights and gentle watercolor brush texture, rounded warm brown contours, extremely appealing polished clean children's book art, simple uncluttered shapes that read small. Reference #3 is our actual in-game 3D screenshot: draw ONLY the little white bird baker on the RIGHT, NOT the boy or the scenery. Matching body: tiny chubby ivory feathered bird, round head, two small dark chocolate oval eyes with a glint, dotted pink cheeks, small round golden-orange beak. Large soft teal baker beret with thin ivory piping around headband, single tiny embroidered golden wheat sprig at front and little teal tail draping behind. Short teal triangle scarf around neck, cream belly, ivory short wing hands, embracing a single small golden scored bread loaf. Faces 3/4 towards screen LEFT. Design should exactly match reference bird. Left portrait looks slightly wary startled, beak a small O, hugs its loaf. Middle portrait friendly, curious chatting with open beak, holding the loaf out. Right portrait joyous, eyes squeezed into happy curves, just tasted something delicious, one wing by cheek. Three heads with exactly the same design, same colors, same style and equal scale. Portraits cut off at waist, NO LEGS. No humans, no text, no shadows or haloes on background, no panels, labels, circles, no canvas background, fully transparent alpha between. Landscape wide 3:1.
```

## 3D 与技术美术

- 主角沿用已批准模型。实景控制台、通电、云岛、飞空艇、码头、野炊和回店手记在 three_finale、three_finale_props、three_finale_harbour 和 three_finale_camp 模块。切换厨具会换动作、握持点和食物，跟剧情存档恢复。测了三种厨具在甲板三镜的多时刻相对高度。
- 三维驿站、供能与冷却的装置反馈、遮挡消隐位于 three_maze、three_ruin_stages、three_hearth_ruin 和 three_z2c3_departure。七类自动守卫由 three_sentries 与 field_sentries 分别负责 3D 和 2D。材质、几何体与动画由项目代码生成，守卫行为和伤害判定使用同一套状态。
- 资产按运行需要载入。普通浏览器和 2D 回退已抽检，真实手机上的性能与触摸感受留待实测。

### 无 WebGL 的码头远景
仅在实时舞台不可用时，使用同一三维场景的空码头作为布景。原场景 makeFinaleTheatre，vista 减少动态机位，去掉人物、保留地形、建筑与飞空艇，800×1376 抗锯齿渲染，WebP 质量 92。assets/brand/cloud-pier.webp，145014 字节，SHA256 783123f91b9e01a41edf13dedc59b9e6f4c8babd7538980d9b5ceaf5d359fc5c。表情、厨具和餐盘独立显示。正常 3D 仍使用实时演出。
