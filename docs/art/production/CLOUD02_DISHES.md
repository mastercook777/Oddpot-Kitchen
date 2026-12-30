# CLOUD02 · 候风亭 13 道料理图候选

[章节规格](../../CB3_CLOUD02_SPEC.md) · [料理规范](../2d/DISH_ART_SPEC.md) · [插图映射](../../../src/harbor_dishes.js) · [装盘](../../../src/plated_dish_art22a.js) · [测试](../../../tests/harbor_dishes.test.js)

## 在游戏中使用

本批覆盖云港 13 个标准配方。按 `recipeId`、厨具、食材签名和已有的 `formulaId` 校验，配方来源有明确世界或类别时一并校验。加料、签名不合或加载失败时使用原有的实际装盘图。品质、上架状态和缺料提示由原有界面处理，插图不预绘这些信息。首章 42 道图和 `dishBaseAsset` 的适用范围保持不变。

首日三菜先区分青色浮苔、金黄鸡肉、酸铃果切面。炒菜放花边浅盘，炖菜盛于陶碗。云汽鸡香饭与云谷鸡香饭同料，蒸饭分成两份放入竹笼。雷羽浮苔蒸羹以整面蒸蛋和笼边为识别点，浮苔雷蛋羹则能看到蛋白、蛋黄与汤面。风核云汽珍羹沿用原料本身的蓝色棱面。

|料理|厨具和标准食材|实际输入的参考图，从左到右|
|---|---|---|
|云谷鸡香饭|POT · chicken + cloud_rice|chicken_stew · mix_wok_chicken_garlic · chicken · cloud_rice|
|云苔清汤|POT · onion + sky_moss|chicken_stew · mix_wok_chicken_garlic · sky_moss · onion|
|酸铃炒云米|WOK · cloud_rice + sour_bell|mix_wok_chicken_garlic · mushroom_stir · cloud_rice · sour_bell|
|云汽鸡香饭|STEAM · chicken + cloud_rice|chicken_stew · mix_wok_chicken_garlic · chicken · cloud_rice|
|雷羽浮苔蒸羹|STEAM · sky_moss + storm_egg|steam_cloud_rice.png · mix_wok_chicken_garlic · sky_moss · storm_egg|
|蒜香雷羽蒸蛋|STEAM · garlic + storm_egg|steam_cloud_rice.png · mix_wok_chicken_garlic · garlic · storm_egg|
|风核云汽珍羹|STEAM · gale_core + sky_moss + storm_egg|steam_cloud_rice.png · mix_wok_chicken_garlic · gale_core · sky_moss · storm_egg|
|火椒云谷饭|WOK · chili + cloud_rice|mix_wok_chicken_garlic · mushroom_stir · chili · cloud_rice|
|雷羽金鸡|WOK · chicken + onion + storm_egg|mix_wok_chicken_garlic · mushroom_stir · chicken · onion · storm_egg|
|酸铃炙牛|WOK · beef + sour_bell|mix_wok_chicken_garlic · mushroom_stir · beef · sour_bell|
|云米薯煲|POT · cloud_rice + potato|chicken_stew · mix_wok_chicken_garlic · cloud_rice · potato|
|浮苔菌香浓汤|POT · mushroom + sky_moss|chicken_stew · mushroom_stir · mushroom · sky_moss|
|浮苔雷蛋羹|POT · sky_moss + storm_egg|chicken_stew · mix_wok_chicken_garlic · sky_moss · storm_egg|

## 造型与生成记录

每批先读取 P0-C 批准版四张实际游戏 WebP（`8199ee55e6ffecdbc68f4e6c670b409e4bae7a8d`）。使用内置 ImageGen 的本地图片参考输入，单道独立生成。上表前两项为已完成料理，后三种蒸羹以本批云汽鸡香饭母版为竹笼造型参考。其余均为 `src/ingredient_icon_art20.js` 内同名的食材 WebP。只记录提交的实图和顺序，不推断生成器内部权重。

|首章 P0-C 图|SHA-256|
|---|---|
|[mix_wok_chicken_garlic](../../../assets/dishes/mix_wok_chicken_garlic.webp)|2cdd48ff355f754089a03a6e3d1a24fc58ee80c9c10eba84a56c306c176d05a1|
|[chicken_stew](../../../assets/dishes/chicken_stew.webp)|1d2c022c5af068e4bc5e49591b5ea34ce22b695bec853dfd55aa94f46fc9626b|
|[mushroom_stir](../../../assets/dishes/mushroom_stir.webp)|85c325293c913478bb82c45aabcfbd8a70be343a8e78a347e77082692968edca|
|[veg_stir](../../../assets/dishes/veg_stir.webp)|cef34fe2a7e283427d54666e42cd9d1d385293e3c3f389d3988b0fe546e97176|

全部原始 PNG 为 1254 × 1254 单菜透明图。下表列出本地生成目录的原始文件名，另保留在本机 `.playtest/c02-art/dish-<recipeId>.png`。原画不装入游戏包。

|ID|原始 PNG|SHA-256|
|---|---|---|
|cloud_rice_chicken|exec-77f7e1a9-da9f-429f-a198-e80e4e54ec0c.png|fe6de25dcd9784cbd886bb5004a0b274b7bdb92a4a966efd023b38aae9901ca8|
|moss_soup|exec-321fe4c5-b253-4328-b2ef-470f9763a9fb.png|5ea086eef0add9bf927b5330a479c9c170bbf9f50065603e2213578e912363ce|
|sour_rice|exec-a530fd30-ca88-4789-97b7-54a9627dc014.png|b04cc3014911e8f6682364f5f9e60608d6d72ac16f956eb1fd38b33732355f05|
|steam_cloud_rice|exec-e9d84a59-a2b5-4a2e-92a5-7a0dab6bc5a5.png|3cd9b24b262bd000294288d9597ac59e8e90ab28ec5229ab6a1ef1bd1b12ca4f|
|steam_moss_egg|exec-e0bfcb30-0461-4638-8cf8-162406e5a818.png|c5f5b00c224f0689a5e178f32bb29489ca55a899e90c25e488e2c545eaabced5|
|cloud_garlic_egg|exec-a9a06c2e-5290-4037-8171-e693f2c235ab.png|bee3e6365ed0ad1ba7085db49d9ff4cade7ffdb4bb42809ef25ff4ed6fd5fbe9|
|gale_core_steam|exec-6f8db5d4-24bd-4123-b121-5acb58218bee.png|30472c84504785f67c7d039c5f1280e9b28be4d808ef1c9451c0f67d132a5f78|
|cloud_chili_rice|exec-1b7f291d-dc42-4d2e-93d7-bdb78f8df6b3.png|0bb854136799b4474454bef57c48e08c9d88147599f92f384654329758bf0250|
|sky_egg_chicken|exec-5bc69f23-0e89-45a9-8da0-5e72001db65d.png|3f0cbb7407565916b20aaf3ec6146f6105c38bd4ba6b6a55ea6e8504bca9e130|
|cloud_beef_sour|exec-481849b7-fd07-4083-8cd8-98605413e018.png|011735d37bda1601a0afcaac12f8b4b69e2cd36f898140ec35bbc7eacd0cf62c|
|cloud_potato_rice|exec-e7dad1b6-7f43-4449-9b29-4a0560fb64c8.png|bd716fe936aaeeba615fb6140cd6fe2801017a5a1017035854845380c375141c|
|cloud_mushroom_moss|exec-0909d05c-d23c-4c94-b7c3-0bf48ed0def3.png|f0984433125a84aa13411f371e929eb339b7e7d5f39e3ab2f748f054ddcdab88|
|moss_egg|exec-2ff77520-d1ff-4d98-b7b0-81dec6111a4e.png|d77efe26d1717a4a0993d8cb7e25c90d47ca2ff7c0298f11ade6af7775862136|

## 转码与小图检查

逐张取 Alpha 大于 12 的外接框，留 8 像素余量后按比例居中缩放。Chromium Canvas 输出 512 × 512 透明 WebP，长边 424 像素，质量 0.91，合计 698960 字节。重新解码后四边 Alpha 均为 0。下表框坐标为 Alpha 大于 30 的左、上、右、下，右下界不计入。透明列为 Alpha 等于 0 的像素数，实色列为大于 250 的像素数。

首日、蒸笼、其余炒菜、其余陶碗分为四批，逐批与 P0-C 四图在米白和深蓝底下并排看 32、48、64 和 144 像素的识别度、器皿朝向、光色、笔触与边缘。32 像素主要靠主料颜色和器皿分辨，云米薯煲与云谷鸡香饭均为暖黄色，须配合原有菜名。当前为内审候选，玩家主观验收另记。

|assets/harbor-menu 下的文件|字节|框|透明|实色|SHA-256|
|---|---:|---|---:|---:|---|
|[cloud_rice_chicken.webp](../../../assets/harbor-menu/cloud_rice_chicken.webp)|55160|44, 70, 468, 442|139066|119026|ac5011eaacbb24a8ae57fc6c2da0a1e7185bc45a85b1bb50998d3dc88bd0e674|
|[moss_soup.webp](../../../assets/harbor-menu/moss_soup.webp)|52420|44, 71, 468, 441|140073|117982|84a4b2e95eab5e0c2a7b7c4b7a50ebff5c52a15cd6c9b2e40fa507784f6df2ec|
|[sour_rice.webp](../../../assets/harbor-menu/sour_rice.webp)|49476|44, 89, 468, 423|154367|103770|cac28ab0f6d6c7ada7442a2890c034a5a9f9032777c4b3864424e6c187bfa457|
|[steam_cloud_rice.webp](../../../assets/harbor-menu/steam_cloud_rice.webp)|59638|44, 59, 468, 453|126867|130597|b10194dc9332a5caf130930af064c683a8e3707369919110527ccf197cf1a477|
|[steam_moss_egg.webp](../../../assets/harbor-menu/steam_moss_egg.webp)|56040|44, 54, 468, 458|122466|134976|6928e12a281080d013fac69513fc449003a0ee192bce9744d4b751b3ab573f30|
|[cloud_garlic_egg.webp](../../../assets/harbor-menu/cloud_garlic_egg.webp)|52526|44, 55, 468, 457|122985|134934|8ef5aac04a312e840ee1b1e8e3d617cbad470e7da4cf3265287d38490d419a3e|
|[gale_core_steam.webp](../../../assets/harbor-menu/gale_core_steam.webp)|56590|44, 49, 468, 463|120489|136907|808859d78fe8cb674e803b9edec364ff4b28d6a40f7a1cd146b9cba47f4c904b|
|[cloud_chili_rice.webp](../../../assets/harbor-menu/cloud_chili_rice.webp)|51066|44, 90, 468, 421|155561|102579|754d42b0d49a1012a12fff242907b22d6be7e1742a6f81eac6abe109f91b061c|
|[sky_egg_chicken.webp](../../../assets/harbor-menu/sky_egg_chicken.webp)|51106|44, 90, 468, 422|154913|103058|7466e9d39c1e9b6806a793e442338073ae5f35e331158725ac6e2230c5eed8ee|
|[cloud_beef_sour.webp](../../../assets/harbor-menu/cloud_beef_sour.webp)|51428|44, 89, 468, 423|155064|103137|8a9a33e68e575c5472503631e97b5603d1f02e81d6f87d0ef7c73f8767334520|
|[cloud_potato_rice.webp](../../../assets/harbor-menu/cloud_potato_rice.webp)|55428|44, 69, 468, 443|138763|118959|93726764a6d6e81fb50f15d5f6afae87adb0b78833ceab18f56e6f2be6ae6057|
|[cloud_mushroom_moss.webp](../../../assets/harbor-menu/cloud_mushroom_moss.webp)|54320|44, 69, 468, 443|137378|119747|d6bd00fbcca3def0c09ce0ee3ca52fbf2d066902992a14a13502d7e43c474ff3|
|[moss_egg.webp](../../../assets/harbor-menu/moss_egg.webp)|53762|44, 70, 468, 442|139223|118231|5f84d05986c34d5fb9fe7fa45c941dc0f85ed0670d369e8160a8283ff1e3686b|

## 英文生成词

按菜名将下方器皿和配方段落原样代入模板中的 `{vessel}` 和 `{meal}`。

```text
Edit reference #1 from our original game Oddpot Kitchen to serve a different meal. Keep EXACTLY its handmade illustration style and vessel shape, perspective and lighting. Reference #2 is another finished sprite from the same art set for visual matching. The remaining references are IN GAME raw ingredients, for their colors and shapes only. Paint all food anew in the technique of #1, fully cooked. Remove ALL previous contents and replace the food with this recipe only.
{vessel}
{meal}
One centered isolated meal in ONE dish. Elevated 3/4 overhead view, showing most of the food surface and also the front of the vessel, like #1. Keep the cozy luminous hand-painted gouache storybook technique, warm brown thin contours, painterly rich ochre midtones, restrained highlights, chunky rounded organic forms and deft brushwork of #1. Shape language remains distinct at 48 pixels. Softly lit from top left. Matte, not glossy. Do not add any other toppings or ingredients. No extraneous elements, utensils, people, text, labels, type, effects, steam, icons, frame, sparkles, shadows outside the dish or checkerboard. Full dish silhouette, centered in a square with empty space on all sides, covering 83% width. True transparent RGBA canvas beyond the dish.
```

### 器皿

**POT**

```text
Keep the deep cream pottery bowl of #1 with its thick terracotta lip and the small muted olive three-leaf motifs on the outside; identical silhouette, thickness, scale and viewing angle.
```

**WOK**

```text
Keep the shallow scalloped cream earthenware plate in reference #1 with its rusty brown rim and four little olive three-leaf motifs on the rim. Match its precise shape, thickness, angle, height and scale.
```

**STEAM**

```text
Instead of the ceramic bowl, show the meal inside a small open round bamboo steamer basket. A honey-colored light tan bamboo steamer, simple wide warm wooden rim and smooth curved side made of two broad bands of pale bamboo with a few small dark vertical willow lashings at the seam, matte hand-made surface. No lid. Match the round bowl in #1 for scale, angle and painterly technique. No greenery on the steamer, no leaves lining it.
```

**STEAM_NEXT**

```text
Use the identical open bamboo steamer from #1. Match its color, proportions, wide rim and willow lashings. No lid, no cloth or decorations. Replace the rice and chicken of #1 completely with this steamed egg recipe.
```

### 配方

**云谷鸡香饭 · POT**

```text
Cloud Valley Chicken Rice. Plump pieces of slow-braised golden chicken on pillowy cloud rice. Replace all mushrooms and ALL broth with a gently irregular mound of warm ivory rice: a few oversized oval ivory grains clearly visible around the edges, the rest grouped into soft clumps of cooked rice. Five substantial curved chunks of golden chicken like those in #1, one cut diagonally showing soft pale meat, each a bit different, nestled asymmetrically on the rice. A few muted caramelized edges, no sauce pool. No mushroom, garlic, herbs or garnish.
```

**云苔清汤 · POT**

```text
A delicate harbor sky-leaf and onion clear soup. Soft golden pale straw broth with open space around the ingredients. Float two rosettes of plump sea-glass teal green edible leaves, a bit like small star-shaped succulent clusters with rounded overlapping mint pads inspired by reference #3, one a little smaller. Nestle 3 plump half-moon slices of cooked ivory onion with warm pale amber edges next to them. Distinguish the crisp layered rings of the onion from the soft teal pads of sky moss. No other herbs or floating bits. No mushrooms, no meat.
```

**酸铃炒云米 · WOK**

```text
Sour Bell Fruit Fried Cloud Rice. Replace the entire food mound with cooked ivory cloud rice lightly stir-fried pale honey at the edges, a few plump round oval rice grains leading the eye, and five juicy olive-yellow and green pieces of sour bell fruit resting on top in a gentle loose arc. Round squat bell-shaped tart fruit with pale yellow centers and olive-green peels, one small whole fruit and four large curved wedges revealing a small pale core. Simple broad shapes, no scattered grain noise. No long leaves, meat, garlic, mushrooms, green herbs, egg or garnish.
```

**云汽鸡香饭 · STEAM**

```text
Sky-steamed chicken parcels. Two plump softly domed, rounded triangular mounds of moist ivory cloud rice side by side INSIDE the steamer, each topped by two or three thick golden chicken slices in a little fan, with pale warm cooked interiors. Some large oval ivory grains of rice on the outside, lightly dimpled like pillows. Chicken and rice only. No soup, leaves, herbs, green garnish, garlic or mushroom.
```

**雷羽浮苔蒸羹 · STEAM_NEXT**

```text
Steamed sky leaf and storm egg custard. One round smooth pale lemon-yellow custard sits in a shallow ivory inner ramekin, warm golden center. A single large rosette of plump teal sky leaves pressed into the custard and two or three loose pads of mint-green edible leaf. Contrast cool softly round and plump mint leaf pads against the smooth golden egg. A little exposed custard, velvety side. No soup or shells or decorations.
```

**蒜香雷羽蒸蛋 · STEAM_NEXT**

```text
Garlic with golden steamed storm egg custard. One warm yellow steamed custard in a low ivory ramekin inside the steamer. Barely rippled matte yellow surface around a single saffron-orange cream yolk dome at the center, framed asymmetrically by four or five sizeable, thick, creamy garlic chips with toasted honey edges and a tiny oval hole like the garlic in reference #2. The visible white and yolk, not a shell. Nothing green, no leaves, no herbs, no garnish.
```

**风核云汽珍羹 · STEAM_NEXT**

```text
The rare Windheart Custard. A small low ivory ramekin of velvety smooth golden yellow steamed egg custard in the steamer, pale yellow at the rim. One upright diamond-shaped ice-blue edible wind crystal rises prominently from the center, as in reference #3, with a few broad aquamarine planes, soft enough to match the painted food, distinctly diamond shaped, NOT glowing. A half-wreath of broad rounded sea-glass teal and pale mint sky-moss leaf pads surrounds the crystal. Leave a generous portion of warm golden custard visible. No steam, shell, sparkles, diamonds outside, no glossy surface, no other herbs.
```

**火椒云谷饭 · WOK**

```text
Fiery Pepper Sky Rice. A dome of fluffy stir-fried cloud rice tinted a subtle sunset-orange by the peppers, a few elegant enlarged rice grains, uneven fluffy sections, recognizable cooked rice texture. On it an arc of two bold curved toasted red-orange chillies and three sturdy irregular cross-slices of red pepper showing their golden centers. Keep the scarlet peppers plump and curving. No green stems, herb garnish, meat, mushrooms or garlic.
```

**雷羽金鸡 · WOK**

```text
Golden chicken with soft storm eggs. Four prominent golden sauteed chicken bites, some slanted cuts showing pale cooked chicken inside, nested in two thick buttery yellow folds of fluffy scrambled storm egg with darker saffron-yellow streaks of yolk. Two or three thick curved half moons of soft ivory cooked onion layered in the remaining gaps. Keep the egg in large yellow folds distinct from the chicken, not crumbs. No shell, leaves, herbs, vegetables other than onion, garlic or garnish.
```

**酸铃炙牛 · WOK**

```text
Sweet Sour Bell Fruit Beef. Gently fold and overlap six broad thick curved slices of tender rich warm chestnut brown beef with a few softly caramelized edges, NOT chicken. Scatter four big green sour bell fruit pieces among them. One little olive green bell-shaped fruit, three curved wedges of green peel with pale yellow centers, soft and round, different angles, large enough to be recognized at tiny size. No rice, peppers, mushrooms, green herbs, garlic or garnish.
```

**云米薯煲 · POT**

```text
A comforting stew of pale yellow potato over cloud rice in a hearth pot bowl. A large fluffy mound of creamy white rice, a few elegant oval grains visible on its sides, with four or five substantial honey-yellow simmered potatoes burrowed halfway in, one whole little potato with a few tiny eyes on its skin, two round-edged potato quarters showing lighter smooth fluffy yellow insides. A little amber liquid along the bowl on one side. No meat, greens, herbs, mushrooms or garnish. Distinguish large yellow round potatoes from pale cream rice.
```

**浮苔菌香浓汤 · POT**

```text
Cloud Moss and Mushroom Chowder. Soft pale creamy warm mushroom broth, two large purple-capped woodland mushrooms exactly like those in reference #1, one prominent half cap showing pale ivory gills at the near rim, interleaved with two rosettes of plump fresh sea-glass-green edible cloud moss leaves. Overlapping rounded pads of leaf per cluster, from translucent mint tips to soft teal bases, sit low nestled in the broth. No meat, no herbs, no garnish.
```

**浮苔雷蛋羹 · POT**

```text
Sky Moss and Storm Egg Soup. Warm honey gold broth with soft folded ribbons of pale gold egg and two large egg halves, one resting on its side, with a soft saffron yolk and a broad ivory-white ring. Between the eggs sit two emerald teal and pale mint rosettes of edible sky leaves, with soft, slightly puffy succulent pads. Leave a little golden broth surface clearly visible between the clusters. No shells, floating herbs, mushroom, meat, sprinkle or garnish.
```
