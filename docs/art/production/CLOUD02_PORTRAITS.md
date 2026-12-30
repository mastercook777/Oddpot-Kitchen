# CLOUD02 · 候风亭立绘候选清单

[章节规格](../../CB3_CLOUD02_SPEC.md) · [美术入口](../README.md) · [角色组件](../../../src/harbor_portraits.js) · [布局](../../../src/harbor_portraits.css) · [测试](../../../tests/harbor_portraits.test.js)

六位本地人各有日常、专注、喜悦三个半身像，共 18 张新图。麦粒沿用 ART37 的三种神态，主厨复用六张旧图。两者原文件未改。当前为游戏内候选，玩家逐张主观验收另记。

## 演出

|人物|场景里的识别点|换表情的时机|
|---|---|---|
|麦粒 grain|麦穗帽、面包|开门迎客，找搪瓷缸，末章听见敲门|
|阿岚 helper|白羽、青围裙、高厨帽、半边灶的钥匙|在《倒着数的刻度》拿出有缺角的旧票，看到帆布招牌后捧钥匙笑|
|小羽 waiter|翠鸟、白帽羽、信袋和封蜡|末班船清点人数时担心少了人，信袋试成后抱信欢呼|
|小澜 waiter2|水獭、铜风镜、船绳|说起摇晃的桥时举铃细听，末班船进港后握拳欢呼|
|小栖 helper2|绵羊、缝针帽、蓝边笼布|初见时看布眼，答应留在灶边时把笼布贴在脸上|
|白汀 judge|鹈鹕、圆眼镜、行会星纹簿|拿拼合的船票核对孔眼，便条故事结尾笑着合起书|
|老橹 pilot|海象、红领巾、旧搪瓷缸|说到雾中熄灯时双手提着灯，领航课收尾时举杯|
|主厨 chef|首章主厨原形象|对白反应按诧异、读信、倾听、害羞和释然区分|

只读当前发言者、剧目、页码和明确表情。叙景与来信保留留白，图像加载失败仍可读名、续读、跳过和选择。角色和纸面为同级元素，短横屏改为并排。手记用小头像。每轮最多预取两张，保留四项预取引用，不在存档增加字段。

## 参考和母版

内置 ImageGen，每次传入三张本地实图并请求透明 PNG。第一张均为游戏实际 3D 角色多角度图，用来核对身份和服装。日常和喜悦在一张左右分开的母版上，第二张参考是 `mailli_chat_bust_v1.webp`，第三张是 `rabbit_bust_neutral_v1.webp`，小澜和老橹改用 `boar_bust_neutral_v1.webp`。专注动作另画，第二张改为同一人物的日常和喜悦母版，第三张用麦粒。只记录请求实参，不推断模型内部权重。

原始输出按下表文件名保存在本地生成目录，同时保留在本机 `.playtest/c02-art/` 的 `<id>.png` 或 `<id>-focus.png`。对应造型参考为 `<id>-three.png`。母版和检视板均不进运行包。

|原型 ID|多角度图 SHA-256|
|---|---|
|helper|c7f175aa90a545dba572d0cd4328a979e0154e3f7b19414302ff1deb653dbdcf|
|waiter|7e81508fd660e8a343b0753a58846528a0fd822a38420a2ecb5277e9e2103168|
|waiter2|a327136a65cb4aaee621b8235332fb2e66eababe92daa728b4b56e03c9bf5c15|
|helper2|b89bd858b6bd0651d2f6dcb350e815c79c2695bfc1f0d4dae79df6c707923e3b|
|judge|44b42b8aac57b10668482b4139514414640645bda7a644ec0d3a7c72164fe568|
|pilot|49d0b8885329c5908b99ba6e0fc3f598ee08a25a3134f7dd5dd692d5e409b804|

|人物|动作|原始 PNG|宽 × 高|原始 SHA-256|
|---|---|---|---|---|
|阿岚|日常、喜悦|exec-6f4950f0-cc43-4874-949a-87839fb8bcd9.png|1774 × 887|2af850db178391bf06d8300212d1d8d1c135587643e411820dad1482a9ced077|
|阿岚|专注|exec-2c758440-7ad4-48c3-91cc-c905b21e07a8.png|1165 × 1350|59ebd0eb3931484ff104129cdd1d81929ed5231ab7bbf0663e3707dfd60c4b18|
|小羽|日常、喜悦|exec-de322501-e29b-40a6-bde8-f8a206fd46d7.png|1774 × 887|fcfba68672b64a1496b373e2d4b9ccbb0851fb551c1dc1897311ec11ffda8767|
|小羽|专注|exec-9aa419be-b9f3-4a29-a673-6acb137b6bc6.png|1171 × 1343|fbc3ecc8530b7b62af601f61eff2572aa257ed8b39b3ffc77bc741de61b5c6fc|
|小澜|日常、喜悦|exec-51368f2b-d6b4-4c2a-8da8-567f2fe9c983.png|1774 × 887|8bc5d687c9224fad17bf1f7f3abae38b37d6836c91a092a00f58a61619a4ebab|
|小澜|专注|exec-e62ce0d9-fd9d-48d0-abd9-cab8acc01e54.png|1199 × 1312|d18391c1d0101e54f7c4e3f0df9cc499d0c085034a146ae254657dd882b8428c|
|小栖|日常、喜悦|exec-f657f36b-3035-43cc-af04-25609686b326.png|1774 × 887|742aa23219c4f67e70e0706e54416dba6266372c8dd47ce9ea00dcb93627f84a|
|小栖|专注|exec-132664d1-7229-4d29-b8a0-e5de9ed13d21.png|1199 × 1312|6d5f6c493a9067d62852261c75fc17d4ce03bcbfb429fcbc5f48a1930d9f2901|
|白汀|日常、喜悦|exec-e72d0d67-a1fc-470e-a14f-26641b3fbbc1.png|1774 × 887|759e4f0c5d520975a5cefee72082cf5b4af034fe903eb11b3225e2a3cfcbecce|
|白汀|专注|exec-f96ac037-f531-4510-97ab-94c34054a31c.png|1187 × 1326|c95e13af92a0c8b61dd1c2f34ac43f2c10d410bd653adf6a2d79adc8024e7f1b|
|老橹|日常、喜悦|exec-0f01ca2d-042c-4f42-ae6d-4ccbb1875653.png|1774 × 887|be823519fa134996041f4daff40616b11ff3b0d6d94eb1316545079c4be9bf6d|
|老橹|专注|exec-5e87f9a6-1e07-4615-90bc-33044f7acf4c.png|1199 × 1312|616f79cae7249648e1b41f6cafbed177b06ba97dafa78561c999b16739fc1e52|

## 运行图和透明度

按空白分栏，取 Alpha 大于 12 的轮廓外扩 6 像素，保持宽高比和统一腰线。通过 Chromium Canvas 转码为 768 × 1024 透明 WebP，质量 0.91。新文件合计 2575792 字节。逐张重新解码验证四边 Alpha 均为 0，深蓝及米白底以 144 像素宽与麦粒、兔子和野猪对照。框为 Alpha 大于 30 的左、上、右、下坐标，右下界不计入。透明列为 Alpha 等于 0 的像素数，实色列为大于 250 的像素数。

|assets/portraits 下的文件|字节|框|透明|实色|SHA-256|
|---|---:|---|---:|---:|---|
|[port_alan_bust_neutral_v1.webp](../../../assets/portraits/port_alan_bust_neutral_v1.webp)|135852|17, 99, 751, 1004|359636|397537|b99caca0a63f6a5ad9862cc0b9aeb6e96a6296ae3e85284fd11fd6c0d6d52957|
|[port_alan_bust_joy_v1.webp](../../../assets/portraits/port_alan_bust_joy_v1.webp)|112240|89, 101, 680, 1005|396801|367542|40823ad6a3cabbfac0029cf387d69083be707e12570f243b3b4a7f1282374747|
|[port_alan_bust_focus_v1.webp](../../../assets/portraits/port_alan_bust_focus_v1.webp)|120416|88, 100, 680, 1005|415369|352651|d477f3ab38356dd44ae9f7e7f979e6148cfa49622a59d6b374300e398c6f2f83|
|[port_xiaoyu_bust_neutral_v1.webp](../../../assets/portraits/port_xiaoyu_bust_neutral_v1.webp)|131554|17, 208, 751, 1005|462345|297758|22a9cc4e1b04ef5eb8348acc1dc2f6a81d95d9c49121981a441d130ad4f87eb2|
|[port_xiaoyu_bust_joy_v1.webp](../../../assets/portraits/port_xiaoyu_bust_joy_v1.webp)|114038|74, 208, 694, 1005|491327|271937|22107e1a2a226d2d53ac6877091902730f5918324d3aa45938c3c1367fa3e740|
|[port_xiaoyu_bust_focus_v1.webp](../../../assets/portraits/port_xiaoyu_bust_focus_v1.webp)|120198|110, 205, 658, 1005|507435|265169|79412363d0db6117dd82c069aece9fa06fb835479ef3e39535a41ee9837c20eb|
|[port_xiaolan_bust_neutral_v1.webp](../../../assets/portraits/port_xiaolan_bust_neutral_v1.webp)|156206|18, 172, 751, 1005|344347|411594|bcd65a4857e28ab4b774737bcaa3750a57d3e272afb881c5ae0e04fe5f4d9ba1|
|[port_xiaolan_bust_joy_v1.webp](../../../assets/portraits/port_xiaolan_bust_joy_v1.webp)|147358|31, 178, 738, 1005|359805|399033|da250b70182148b26e950a6f5d23aaa60ba22c9592eab1b47941abe2e40491b6|
|[port_xiaolan_bust_focus_v1.webp](../../../assets/portraits/port_xiaolan_bust_focus_v1.webp)|139528|17, 275, 751, 1005|416928|347590|a1acbb8c612d59c87de1b9d6f1216d70d1d1d353fa5b9949fcaa15b8a1406703|
|[port_xiaoqi_bust_neutral_v1.webp](../../../assets/portraits/port_xiaoqi_bust_neutral_v1.webp)|172832|18, 51, 750, 1005|289879|461254|a267368945e369e407b0e272a2a3a9a10d23e66b9d48e5ba4c03715460210790|
|[port_xiaoqi_bust_joy_v1.webp](../../../assets/portraits/port_xiaoqi_bust_joy_v1.webp)|169624|22, 43, 746, 1005|280741|472577|cfa92e286dd448b5c3d7dfac3fc075f2a932cce2ae054ef482d45aad0a6903f2|
|[port_xiaoqi_bust_focus_v1.webp](../../../assets/portraits/port_xiaoqi_bust_focus_v1.webp)|199752|17, 71, 751, 1005|307127|455666|32d7f32fcd3c8a7449618161409baeab2038ba897b698144ad899f646f7f91d7|
|[port_baiting_bust_neutral_v1.webp](../../../assets/portraits/port_baiting_bust_neutral_v1.webp)|144706|18, 93, 750, 1005|286976|472919|818a585c3dbde1201d46b2fb9f284bd020308ff5b73f940e14e8dc48b616906a|
|[port_baiting_bust_joy_v1.webp](../../../assets/portraits/port_baiting_bust_joy_v1.webp)|127998|43, 94, 725, 1005|332375|430965|ed38e20ca4a711f7685319d2732bf7d7c45f5b0f6851082afd4db0c8f1912a9c|
|[port_baiting_bust_focus_v1.webp](../../../assets/portraits/port_baiting_bust_focus_v1.webp)|158224|17, 101, 751, 1005|315750|444857|38346a9a93a9b593890282ca38045ffe0403ac61e877989c73af437ad22790e2|
|[port_laolu_bust_neutral_v1.webp](../../../assets/portraits/port_laolu_bust_neutral_v1.webp)|130832|84, 226, 683, 1005|432630|332650|5f194669054e7a20ef96eca9c943a582baf4c60c422a270fdf71b6d52a651b1c|
|[port_laolu_bust_joy_v1.webp](../../../assets/portraits/port_laolu_bust_joy_v1.webp)|151268|18, 228, 751, 1005|377890|384364|605afda43effba8d5b06c5a3f9f6e6a68a74dcb9ce4b92418a54217cf783d6ba|
|[port_laolu_bust_focus_v1.webp](../../../assets/portraits/port_laolu_bust_focus_v1.webp)|143166|83, 191, 685, 1005|409926|358414|4abeff9cc7f3a5e4d0706e0e8fd3b07aff35fd54e4a3978e6068cc34f43cf846|
|[mailli_chat_bust_v1.webp](../../../assets/portraits/mailli_chat_bust_v1.webp)|128792|60, 292, 705, 990|465944|297541|bd4c495202bbb563bb114ee746fc426863feb070288712c138e041398283648a|
|[mailli_wary_bust_v1.webp](../../../assets/portraits/mailli_wary_bust_v1.webp)|127794|89, 292, 708, 990|469353|294889|2433dfe0b75abd1da495e19eef6185a0e99f9e388ed8b56fef7280e0e75368c5|
|[mailli_delight_bust_v1.webp](../../../assets/portraits/mailli_delight_bust_v1.webp)|128834|58, 292, 711, 990|468024|295678|77a1c584befd9eacb108cc390fde8738db635102de52122367e2de095793c8e8|
|[kett_bust_neutral_v1.webp](../../../assets/portraits/kett_bust_neutral_v1.webp)|104700|67, 26, 659, 1008|330284|439682|1852bfebeb4295d83c07303beca295252deb0af41d58bb948253b0b15567ae6c|
|[kett_wonder_bust_v1.webp](../../../assets/portraits/kett_wonder_bust_v1.webp)|195752|19, 17, 706, 1003|302965|458341|bf5146aa7975c9414b19244b62b9bcee0e96fdfbc1f4fb7652522a056624b1c1|
|[kett_shy_bust_v1.webp](../../../assets/portraits/kett_shy_bust_v1.webp)|191314|76, 17, 709, 1003|314736|448550|32ade7405ba1871b0ce377cb5be74cd7273346460e530c4fb04350221648108f|
|[kett_listen_bust_v1.webp](../../../assets/portraits/kett_listen_bust_v1.webp)|156988|43, 15, 726, 1009|304782|451606|878709a2776dae7f2d131e081a80aa48e98f9ce27311c6e96e47e9d2d364eac5|
|[kett_relief_bust_v1.webp](../../../assets/portraits/kett_relief_bust_v1.webp)|140770|16, 88, 753, 1009|390534|368998|c8b8b90b1f3f140437678936e284b9b07f03076f47478416c9ba971a4b069d2f|
|[kett_read_bust_v1.webp](../../../assets/portraits/kett_read_bust_v1.webp)|146060|107, 15, 660, 1010|353218|406868|f38ffa13eb37726c839d9d54bf8b042be10ea44639884af300001e6be31d0a67|

## 生成记录

按角色 ID 将下方相应的英文段落原样代入模板中的 `{role}`。每个角色使用两次独立生成，技术分栏、留边与封装在本地完成。

### 日常和喜悦

```text
Use case: style-transfer
Asset: production-ready transparent dialogue sprite sheet for our original game Oddpot Kitchen, a cozy illustrated story set in a skyport.
Repaint the actual 3-D character in INPUT 1 as a hand-illustrated pair of two matching expressive busts. Keep the recognizable silhouette, colors, cap, costume and species from #1. Look at references #2 and #3 ONLY for illustration finish, stylization, and gentle facial proportions, never copy their species, attire or props.
Output a wide horizontal landscape image on genuine transparent alpha. EXACTLY TWO distinct waist-up dialogue poses side by side of the SAME character, both in a gentle 3/4 turn looking towards the LEFT edge of the canvas. The left portrait is centered at 25% across canvas, right portrait at 75%; each reads as one coherent self-contained CUTOUT and never touches the other. Both same size, height and costume with a transparent vertical gap of about 8% between them. Keep a clean inset around the entire pair: hat, hands and prop completely inside the canvas with clear alpha to the edges. Clean gently curved cut at waist with NO feet, no legs. Only the two characters.
STYLE: Soft hand-painted gouache for a polished cozy fantasy picture book, gentle volume, dry-brush strokes visible in warm opaque watercolor pigments, rounded cocoa-brown tapered outlines with a light touch. Big round head, compact body, little expressive limbs. Warm golden upper-left sunlight, soft cool shadow planes, peach cheeks, simple large dark chocolate vertical oval eyes with small white glints, tiny expressive brows. Elegantly minimal detail in broad shapes to read at 140px. No photorealism, 3D or vector-icon style, no stickers, thick outline, light edge or halo.
CHARACTER: {role}
Exactly TWO separate portraits, one in each half, with nothing in between or behind them. True transparent PNG, no background, no shadows on ground, no checkers, text, writing, labels, frames, symbols, UI or floating effects.
```

**helper**

```text
The kind but no-nonsense keeper of an old skyport kitchen, an ivory white gull. Short warm orange bill, softly pointed slim cheek feathers, high puffy three-lobed ivory chef hat tilted a little with turquoise headband, cream piping and a brass stud at front. Sea-blue jacket, creamy rolled cuffs, mint-turquoise bib apron with cream straps, brass fastenings. Two clear simple wing-hands, NO human fingers. Both portraits have the same brass stove key with an old-fashioned round bow and two square teeth, large enough to read. LEFT: she is speaking kindly with alert open eyes, small smile and one eyebrow lifted, extending the key in one wing and resting her other wing on her hip. RIGHT: head dipped in the warmest laugh with eyes closed into happy arcs and cheeks blushing, both wings around the key at her chest.
```

**waiter**

```text
A speedy, optimistic young kingfisher messenger. Deep jade-teal head, two orange cheek patches, ivory throat bib, slim straight pointed navy beak. Tiny bright-blue flight cap, cream piping, single white feather and brass stud over the right temple; three long swept-back turquoise crest feathers fan out behind the cap. Pale sky blue courier coat with red trim, short scarlet neck scarf, brass buttons, brown cross-body leather mail satchel. Wings instead of human hands. A single large creased cream envelope with red wax seal, no lettering. LEFT: one wing lifts the envelope up for the cook to see, the other holds the bag strap; animated, breathless chatting with both eyes bright and open. RIGHT: hugging the same letter with both wings, eyes squeezed in a gleeful smile, head tilted and beak open as if cheering.
```

**waiter2**

```text
A brave, salt-splashed deckhand, chestnut river otter with tiny round ears, honey-cream muzzle, little black nose, short tidy whiskers. Chunky twin round shiny brass goggles with dark blue glass and mint reflections sit up on the forehead of a compact cream sailor cap with a jade stripe and navy headband. Sea-green teal deck jacket with cream collar, cream scarf and turned up cuffs, three brass buttons. Soft rounded paw-hands. One neat coil of thick ochre mooring rope close to the chest. LEFT: showing a rope loop held up with one paw while holding the rest of the coil in the other, focused open eyes, one raised brow and a slight confident grin while explaining a repair. RIGHT: both eyes squeezed into delighted arcs, an exuberant laugh and head tilt, one paw gripping the rope coil and the other raised in a little triumphant fist.
```

**helper2**

```text
The observant steam-cloth weaver, a sweet-faced small adult sheep with sandy tan face, very soft fluffy puffs of ivory curls, long dark cinnamon ears gently drooping sideways, cream muzzle, small cocoa triangular nose. Indigo-periwinkle knit tam cap with a small golden pom-pom, orange-and-white cap bands and two red-beaded brass sewing pins angled out of the hat. Blue-indigo jacket with warm apricot rolled cuffs and a snug burnt-orange work apron. Soft rounded tan hoof-hands. Both poses hold a light cream folded woven cheesecloth with a single blue woven stripe and simple fringe. LEFT: speaking softly with both eyes open and a calm, reassuring half-smile, carefully showing the cloth between her two hands. RIGHT: shy, relieved joy with closed smiling eyes, head slightly tilted, nuzzling the same folded woven fabric lifted to one cheek in both hands.
```

**judge**

```text
An experienced discerning pelican guild judge, ivory-white plumage, big broad orange bill with rounded lower pouch, tiny darker hook on the upper tip, expressive dark angled brows, round fine brass wire spectacles sitting evenly around both eyes. Distinct structured dark navy peaked cap with a short black-blue visor and honey brass badge and braid. Tailored navy guild uniform with golden-yellow collar, piping, brass buttons, pale cream shirt. Soft ivory wing-hands holding a small rich mahogany inspection book with one brass star embossed on the cover, no writing. LEFT: both eyes open through the glasses, calm discerning look with one raised brow, the book held closed to the chest and the other wing adjusting rim of glasses. RIGHT: expression softens into sincere appreciation, eyes closed into smiling arcs, head dipping slightly, holding up the little book cover with its gold star in both wings.
```

**pilot**

```text
A broad, weathered yet lovable old walrus harbor pilot. Warm reddish brown skin, stout rounded muzzle with a thick cream-colored downturned moustache of broad ivory tufts, little black oval nose, two visible short ivory tusks pointing down and white bushy brows. White peaked captain cap with short navy visor, thin red band and brass disc badge. Navy captain's coat, dark red scarf knotted at neck, brass buttons. Rounded dark brown flipper-hands. Both poses feature his plain pale-cream enamel drinking mug with a deep teal rim chipped in one place; no decoration. LEFT: wistful reflective expression, kind open eyes with one brow cocked, gently presenting the cup at chest level in his two broad hands. RIGHT: warm hearty chuckle with eyes squeezed in happy arcs, head lifted a little, raising the same chipped mug in one hand to salute the returning crew.
```

### 专注

```text
Use case: identity-preserve.
Paint ONE new dialogue expression for our original Oddpot Kitchen skyport character, in a NEW gesture. Input image #1 is our actual model design guide. Input image #2 is the hand-painted identity and wardrobe guide for that same model: match its facial proportions, colors, exact outfit, cap shape, drawing technique and the scale of hands. The character should look indistinguishable from the existing portraits in the game as it changes from one gesture into another. Image #3 is our approved chapter one style anchor for gentle pencil shapes and hand-painted picture-book lighting only, do not copy its species, clothing, wheat or bread.
This is a SINGLE isolated waist-up portrait, looking to screen LEFT in gentle 3/4 view. Show the entire cap, ears, both hands and prop, cut the body in a gentle curve at the waist. The character fits comfortably INSIDE all FOUR edges, with a clear margin of transparent alpha all around. No feet or legs. Compact head-to-waist proportion, soft hand-painted gouache brush grain in broad warm shapes, delicate tapered brown drawing lines, a couple of clean white pinhead catchlights in simple dark oval chocolate eyes without sclera; subtle peach blush; tender warm upper left light. No vector art, 3D, photorealism or unnecessary details. Make it easy to read as a 144px sprite.
NEW GESTURE AND EMOTION: {role}
A SINGLE PORTRAIT ONLY centered in a square or slightly vertical canvas with at least 6% of empty alpha all around the complete outer silhouette. Genuine transparent background. No square fill, frames, scenery, shadows on background, white outer border, halo, writing, lettering, marks, logos, scene or additional characters. NO second copy.
```

**helper**

```text
A quiet moment of recognition. Ivory-white gull caretaker chef in her same mint bib apron, blue jacket, white puffy three-lobed toque with teal band and brass stud. BOTH soft white wings are carefully holding up a single pale tan ferry ticket from long ago, upper corner torn diagonally, a small row of punched holes along one edge. No text or writing. She looks thoughtfully down towards the ticket with a pensive little frown, short golden beak closed, her two brows tilting up in the middle, remembering an old traveler. NO key in this pose.
```

**waiter**

```text
The teal kingfisher messenger stops short, visibly anxious on hearing someone missed the last boat. Mouth slightly parted, crest feathers swept back, brow knitting upwards, open eyes looking past the viewer to screen-left. One soft teal wing rests at the smooth light-blue collar just under the chin, the other clutches the strap of the leather post satchel close to the chest, a single cream letter with a wax seal peeking out from the mailbag. Keep the exact three swept turquoise crest feathers, white plume at the cap and orange cheek patches. A restrained worried reaction, NO tears.
```

**waiter2**

```text
The chestnut otter deckhand raises a small brass hand bell on a little loop of rope near one ear and listens intently for a distant echo in the fog. The other rounded paw cups the other ear. A practical, brave, slightly worried look, both eyes open and brows focused, whiskers twitching and mouth closed in a small uncertain frown. Twin round brass aviator goggles pushed up on her cream sailor cap, jade stripe, dark lenses with turquoise reflections. Same teal jacket and cream collar. Keep the bell separate from her face, held towards screen-left. No big coil of rope this time.
```

**helper2**

```text
The little sheep steam-cloth weaver is intensely concentrating. Head tilted, very gently knit brows, small mouth pursed. One slightly squinting yet open eye and the other lifted in thought. She is holding up a single folded cream cloth with a thin blue stripe, one corner raised in one hoof-hand and the other hoof-hand checking the stitching. Keep the same puffy cream wool curls, drooping cinnamon ears, periwinkle cap, tiny golden pom-pom with two red-headed brass pins and apricot-orange apron. She is looking at the cloth in the light, slightly towards screen left.
```

**judge**

```text
The white pelican guild judge has noticed a surprising detail. Eyebrows raised in a small astonished arch, eyes wide open behind the same round brass spectacles, same heavy orange bill with deep pouch slightly parted. Focused on a small worn half-ticket with a triangular corner torn off in one of his soft ivory wing-hands at chest height. No letters or writing, just a short row of three round punch holes in the tan paper. In the other wing he holds his familiar mahogany book with its single embossed gold star close against his coat. Same peaked navy guild cap and tailored navy coat with gold trim. Gentle, thoughtful surprise without comic symbols.
```

**pilot**

```text
The old broad walrus pilot remembers being the one who had to extinguish the lamps in the thick fog. He looks down and left with heavy lids over open eyes, worried thick ivory eyebrows raised inwards, downturned cream moustache and small closed mouth. Head lowered in quiet sorrow. Both big brown flipper hands gently clasp the little handle of an extinguished brass and glass signal lantern in front of his chest. Its dark wick and soft pale blue-grey window panes contrast with his warm dark red neck scarf. Both tusks fully visible and sweeping downward. Same cream captain cap, navy visor with thin red band, brass badge, navy coat with red trim. NO cup in this pose.
```
