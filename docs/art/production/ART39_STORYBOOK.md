# ART39 · 明早见 · 演出与声音记录

**ART39A 变更**　主厨试录已被制作人否决，当前版本没有角色人声。下方试音选择、混音和原始剪辑只描述 v16 历史候选。四段配乐和操作音继续使用。详见[选角退回与试演](../../CB3_ART39_STORYBOOK.md)。

2026-12-27。本机 ART38 的首日样板，沿用原私测站。以下为试用资产，尚未由制作人确认母版。未同步 GitHub 或中转 Drive。剧情和兼容性见[样板规格](../../CB3_ART39_STORYBOOK.md)。

## 表演分工

只取生活游戏里“动作先于说明、声音让人知道旁边有人”的经验。借用 Skyfront 实景交代方位、手绘接反应、动作用实物落点的调度思路。无其他游戏的模型、贴图、音乐、录音或动画导入。

- 近景始终维持门在右、主厨在灶后，锅是两人共同的视线落点。第一晚锅沿先响，翌日阿火能预判同一声响，聘用由此有了理由。木勺由主厨调转，直到玩家确认上岗才交到伙伴手里。
- `src/three_storybook.js` 生成小馆、景窗、手记、抹布、锅盖与同一把木勺。沿用主厨和伙伴骨架、手臂解算和林间树冠。场景独立释放。20 个镜头使用表现时钟，实际营业和探索仍由原有模拟驱动。低动态取关键构图。独立单文件回退到手绘、文字和旧餐桌背景。
- 角色图用 ImageGen 按本项目既有角色设计出两张透明三联画。制作要点为维持原帽型、围裙、脸纹、四肢比例和色板，纸上柔边水彩与铅笔勾线。主厨低头看手记、侧耳听、松口气。阿火侧耳、请求留下、得意应声。分栏取透明边界，等比放进 768×1024 透明画布，底边对齐，WebP 质量 95。原立绘原样保留，加载错误回旧表情。窗口和人物遮挡实测见本批规格。
- 审阅时用开门、夜访和递勺三处对比 3D 与手绘的眼神方向。普通操作不铺全屏绘本。表情文件与动作名分开，新增画面不写入存档。

## 音频交接

原始媒体留在本机 `.playtest/art39/audio/`，不随网站和仓库分发。Sound 生成两条原创器乐母带和主厨同一虚构中文声线的两次试录，均已就地保存、核对。未用第三方游戏音乐或配音。未做独立商业发行许可审核。

| 场合 | 取用方式 | 边界 |
| --- | --- | --- |
| 清晨和次晨 | 60 秒母带的前后各 30 秒，先独奏后应答 | 有约段收起音乐。真实阿火上岗的收尾才引入合奏 |
| 森林与营业 | 64 秒母带的 0–32 秒和 32–61.9 秒，保留乐句尾音 | 打烊、夜访、专注烹饪留出听觉空间 |
| 主厨 | 首遍取 dawn、book、smile、open、mistake、invite、give 及思考、吸气、轻笑三段 | 两次问候音色均突变，锅边句也未入选。保留原字幕。第二遍只用于比对 |
| 阿火 | 手绘、对白、敲门、锅沿与动作 | Sound 内容政策阻止保存角色声线，未生成台词，没有替代人声 |
| 环境与交互 | Web Audio 合成材质共鸣、噪声、风、火、鸟、虫、雨和动作，微小差异使用独立随机序列 | 与锅、脚步、服务事件及镜头落点同步。恢复存档不补播历史订单 |

`src/soundscape.js` 负责设备音量、挂起和拟音，`src/story_direction.js` 处理镜头、解码、切页淡出、对白压乐与独立的音乐及配音轨道。每个浏览器首次有效操作后启声，游玩无需生成服务、令牌或本地语音模型。重温、云港、遗迹和原终章的声音边界沿用原实现。四路设置与小馆静音存入 `oddpot-device-mix-v1`。播放器只读取当前可见剧情页，不参与解锁。

### 复现与补录

1. 先锁台词、说话人、触发条件和前后反应。按角色保留定调句，主厨以“师傅，今天我要一个人开门了”及“明早再来，教教我”对听。用同一声线另录一遍也可能变声，听读音、语气、响度和距离。主厨试音尚未定角。Qwen3-TTS 未用于本批。
2. `scripts/render-art39-audio.py` 按源 WAV 的 SHA256、起止秒、淡入淡出和目标响度重建。使用带 numpy、soundfile、imageio-ffmpeg 的本地 Python 执行 `python scripts/render-art39-audio.py --verify`。自动创建新目录，原件不动，解码核对长度并检查目前使用的四个音乐 MP3 是否与运行版一致。字节完全一致需匹配编码器，本次使用 FFmpeg 9.0.2。无私有原始录音仍然可构建、试玩现有游戏。
3. 录音改动先产出候选，再将 `timings.json` 对应到 `lines`，复核有约、无约、快翻、略过与刷新，拒绝串句。游戏使用四首立体声 112 kbps 和一条单声道 80 kbps 语音合集，按编号截取。新角色单独一条，避免影响已验收角色。
4. 先单听，后在同一画面比较静音乐、正常混音和快速操作三种情况。记录版本和取舍。新章节从已有乐器与节奏延展，分开保留候选和批准版本。声线稳定性、手机扬声器和连续长听均需另验。

## 文件指纹

| 文件 | 字节 | SHA256 |
| --- | ---: | --- |
| .playtest/art39/masters/exec-832f7df7-b55c-4e03-bc51-5b7a059ab4a6.png | 1438325 | 667a6ba8fdddaaacfdcc75b9188183f9c6eb4e1c48b5f8e4d3aa28a31d956370 |
| .playtest/art39/masters/exec-c851e841-1d5c-4266-9f21-4da41f9a7df2.png | 1552291 | a3f56adc8e26e938f4ba31a35079dbbd984195e2818c5dab1c68995738277404 |
| assets/portraits/kett_listen_bust_v1.webp | 156988 | 878709a2776dae7f2d131e081a80aa48e98f9ce27311c6e96e47e9d2d364eac5 |
| assets/portraits/kett_read_bust_v1.webp | 146060 | f38ffa13eb37726c839d9d54bf8b042be10ea44639884af300001e6be31d0a67 |
| assets/portraits/kett_relief_bust_v1.webp | 140770 | c8b8b90b1f3f140437678936e284b9b07f03076f47478416c9ba971a4b069d2f |
| assets/portraits/raccoon_ask_bust_v1.webp | 162062 | e23ae71316d2aa0033dfe84f1df322cd60a832bd5ee9ace2cb5f767a92f7c358 |
| assets/portraits/raccoon_listen_bust_v1.webp | 170116 | d794ebbed7dc3d5e051a3a4756fc1ed6b12d23031ddbdff17b7e1ce930be5c27 |
| assets/portraits/raccoon_proud_bust_v1.webp | 167072 | 7ce6598fb6ba84166cef089224d68db49f457927276c03bcf8c36dfc4cc3579f |
| assets/audio/forest.mp3 | 448774 | 5828219c1e8bb2ddfd7647378f8a8d7573cce717d93fd56834f0a2abda72401e |
| .playtest/art39/retired/kett-zh.mp3 | 300764 | 80f936da181dbd32939b221f4aba3fecd8520f768595bfd1b9c941f68e9d8b16 |
| assets/audio/kitchen-alone.mp3 | 420980 | 3c220141103a9edffac06eb862385ba8fab153ef6dcd978e982c5916c7ec6db3 |
| assets/audio/kitchen-together.mp3 | 420980 | 4fe6a3c608535c9c4fed4a5d63318171eb9f4b68823798d0052f68935b6afc81 |
| assets/audio/supper.mp3 | 419517 | 35fa21b3f2826ac06735a57d141705341ce971d97047abd0bc00eb4162faf236 |
