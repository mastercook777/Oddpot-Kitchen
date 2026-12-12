# Production Queue
2026-12-09 · 批次优先级与依赖；逐菜进度/完整配方盘点统一维护在 [Dish Art Tracker](DISH_ART_TRACKER.md)，资产来源/哈希见 [Registry](ASSET_REGISTRY.md)。requested → wip → approved → staged → integrated → published；玩家视觉验收独立，rework/blocked 记录原因。

## P0-C · 已完成
首批四张母版获批准、已入库、ART22B [PR #318](https://github.com/mastercook777/Oddpot-Kitchen/pull/318) 已合入 main；main CI 和同 SHA 公网验证成功，玩家 2026-12-09 确认游戏内效果无问题并授权下一批。详见 tracker，冻结四张视觉锚点。A 版历史试片未批准，保留 [历史登记](https://github.com/mastercook777/Oddpot-Kitchen/blob/art/p0-dish-base-20261209/docs/art/production/ASSET_REGISTRY.md)，不复用。

## P1-C · 美术已完成，待开发接入（最多四张）
首轮历史候选偏写实且部分配方不符合，未批准/未入库。R2 四张已获玩家明确批准并冻结，Drive 归档及 GitHub 素材暂存回读完成；实际状态以 tracker 为准。
| Recipe ID | 菜名 | 厨具/标准食材 | 制作要点 |
| --- | --- | --- | --- |
| pot_beef_potato | 牛肉土豆煲 | POT beef,potato | 深碗；弱化肉纤维与油光，圆润薯块 |
| mix_wok_mushroom_potato | 煎菌菇土豆 | WOK mushroom,potato | 浅陶盘；继承幽光菌盖及手绘质感 |
| onion_chicken | 洋葱烩鸡 | POT chicken,onion | 改深碗，简化琥珀洋葱弧形色块 |
| flame_beef | 爆炎牛魔锅 | WOK beef,chili,garlic | 浅盘，明确火椒、牛肉、蒜片；不加火焰 |
已按 [永久风格锁](../2d/DISH_ART_SPEC.md) 完成内部跨批审图、玩家审批及 [Drive 中转](ASSET_TRANSFER_SOP.md)、GitHub 素材分支暂存和回读。待开发端精确复用 [48fdb74](https://github.com/mastercook777/Oddpot-Kitchen/commit/48fdb74e2e2ebbc2a217766db70c140d43d19192) 接入及实景验收。首章其余标准菜按 tracker 后续分批，不在本轮自动扩展。后续章节只盘点，不启动。

## P2-C · GRILL 首批（已批准 / staged）
玩家批准低油光 R2 四张母版，回退后续蘑菇修订；正式归档、素材暂存及回读已完成。四张为 GRILL 补充锚点，详情及哈希见 Registry。旧圆陶盘、高油光及退回试片不入库。
| Recipe ID | 菜名 | 标准食材 |
| --- | --- | --- |
| grill_beef | 野牛蒜香串 | beef,garlic |
| grill_chicken | 火椒烤鸡串 | chicken,chili |
| grill_garlic_mushroom | 蒜香菌菇串 | garlic,mushroom |
| grill_vegetable | 林野菌蔬串 | cabbage,mushroom,onion |
开发端精确复用 [a57e741](https://github.com/mastercook777/Oddpot-Kitchen/tree/a57e7415abf9ec5dd7fdfc6d90d84995271ac352/assets/dishes)。P3、P4 后续按实际首章标准配方领单，优先剩余六道烧烤；每批最多四道，P4 可补两道其他首章料理，具体领单时核对，不在本轮扩展。

## P3-C · GRILL 第二批（已批准 / staged）
| Recipe ID | 菜名 | 标准食材 |
| --- | --- | --- |
| grill_fire_beef | 炭火椒牛串 | beef,chili |
| grill_forest_beef | 幽光牛菌串 | beef,mushroom |
| grill_garlic_cabbage | 蒜香卷卷串 | cabbage,garlic |
| grill_sweet_chicken | 琥珀烤鸡串 | chicken,onion |
2026-12-10 玩家明确要求废弃本批初版及局部修改方案，整批从 P0-C/P2-C R2 批准锚点重新生成，不再微调候选、不混用不同轮次图像。独立生图聊天新版哑光批次已经玩家批准并冻结，Drive及GitHub回读完成；开发端精确复用 [fc715e0](https://github.com/mastercook777/Oddpot-Kitchen/commit/fc715e033d985705f214ed308169c751c499d091)。旧失败图不复用。

## P4-C · 已批准 / staged
| Recipe ID | 菜名 | 厨具/标准食材 |
| --- | --- | --- |
| grill_hearty_chicken | 咕咕烤薯串 | GRILL chicken,potato |
| grill_fire_potato | 火椒烤薯串 | GRILL chili,potato |
| garlic_beef | 焦香蒜牛 | WOK beef,garlic |
| mix_wok_beef_mushroom | 菌香牛肉 | WOK beef,mushroom |
2026-12-10 已核对正式标准配方，制作实际批准参考图集及本批指令，采用独立生图聊天与新版哑光指导。烧烤使用正式双耳铸铁托盘，炒菜使用花边浅陶盘；鸡肉与土豆须可辨认。玩家已批准，Drive归档、GitHub素材暂存及回读均已核验。开发端精确复用 [0eeb40d](https://github.com/mastercook777/Oddpot-Kitchen/commit/0eeb40d2d53fe6cf96e28adce8eb75a13596d0ee)；P1–P4 共16道达到集中接入目标，GRILL 10/10 美术完成。

## ART22E · P5–P10 首章标准料理
本轮按 2026-12-12 玩家授权，由开发按既有门禁代验并入库。22 张补齐首章 42 道标准料理，已通过审图及 GitHub 回读，集中接入 ART22E 候选。

| 批次 | 已代验菜品 | GitHub 素材提交 |
| --- | ---: | --- |
| P5-C | 4 | [8d2475d3](https://github.com/mastercook777/Oddpot-Kitchen/commit/8d2475d32b430c2423ddb74f9e00000cb3f85694) |
| P6-C | 4 | [578b0496](https://github.com/mastercook777/Oddpot-Kitchen/commit/578b049623c31cb1b1814ef716d9930cbe5ffc0a) |
| P7-C | 4 | [85943bc4](https://github.com/mastercook777/Oddpot-Kitchen/commit/85943bc486a05ab937e81f9e1e79aa74ea271d65) |
| P8-C | 4 | [97a9efbf](https://github.com/mastercook777/Oddpot-Kitchen/commit/97a9efbffc68c1bb70a5aed0db060eab8ea730fb) |
| P9-C | 4 | [f5823214](https://github.com/mastercook777/Oddpot-Kitchen/commit/f58232147c7c69b7ca617588d36150711d8c9298) |
| P10-C | 2 | [fdcbc16a](https://github.com/mastercook777/Oddpot-Kitchen/commit/fdcbc16a8edddcf09848a6c85eb5b696603d14f9) |

## Development
ART22D 已合入 main 并通过同 SHA 公网验证，共 20 道；同 SHA 全量 CI 的蒸笼断言失败。ART22E 的菜单、换菜、备餐与离线包使用 42 张真实标准配方图。蒸笼验证等待实物网格落位，再读取原来的包络指标。后续章节 13 道依路线图保留在配方盘点内。

## 3D Studio
当前无新增授权模型任务，保留既有基线；未来按真实缺口登记，外部 GLB 先明确导入试验。
