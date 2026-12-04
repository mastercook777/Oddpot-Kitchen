# Oddpot Kitchen · 当前实现与技术边界
**2026-12-04 已合并、同 SHA 公网验收成功的游戏基线** v0.16-CB3-NF04D3 / [PR #245](https://github.com/mastercook777/Oddpot-Kitchen/pull/245) / ed32035：[PR CI](https://github.com/mastercook777/Oddpot-Kitchen/actions/runs/47301364630) 22项成功、[main CI](https://github.com/mastercook777/Oddpot-Kitchen/actions/runs/47302818365)（完整结论见 Release Gate）；848/848 Node，候选与 squash main Git tree 均为 1062c6ca94576dfca1eed22e774d958e2d5db76b；[Pages](https://github.com/mastercook777/Oddpot-Kitchen/actions/runs/47302817165)、[同 SHA 公网验收](https://github.com/mastercook777/Oddpot-Kitchen/actions/runs/47302818241) 成功（三宽、39/39 文件指纹、旧入口、首日探索与营业、角色导出）。主观画面与真机手感待玩家验收。DEVOPS-03 工程专项已完成。
## NF04D.3 实装
地图主视觉/左侧轻量同框/右侧配置；固定正交联合安全包络，不按厨具重取景；主厨连续帽冠及面部局部收敛，无业务规则变化。实际地图/人物画面面积约72:28；旧档、2D回退、路线与真实配置原规则保留。详见 [规格](NF04D3_ECOLOGY_FIRST_DEPARTURE_SPEC.md)。
## 当前真实可玩范围
- 首章 CB3：3D/2D 正式入口与旧入口，清晨→整装→真实探索→研发/菜单→备餐→营业→结算/跨日；真实订单、库存、金币、声望、厨位与员工；同工作时段往返不推进时间。正式界面 build 独立于历史 package.json。在线与生成 standalone 同源；旧档兼容，不清数据。
- Hearthcraft / Scene First UI、微缩3D外景/餐厅与出归门/昼夜演出；天气与生态、营业和熟客日常，已具名员工日程、角色对白、真实一次性交易。[3D 规范](ODDPOT_3D_STYLE_STANDARD.md)、[Living Days 收尾](LD04_LIVING_SERVICE_EVENTS.md)、[真实熟客记忆](LD03A_REGULAR_MEMORIES.md)。
- Narrative Foundation：首日单人，次晨阿火、第三晨小芽；新档按剧情/星级逐步开放成长与热泉地图；市场二星剧情后通过真实邂逅逐步开放，旧非剧情档不倒退。[NF03B](NF03B_PROGRESSIVE_UNLOCKS.md)、[NF03D](NF03D_DAY1_STORY_AND_MAP_UNLOCK.md)。
- 阿火可选近战同行；小炭救援入队且烤架门槛满足可选长叉同行，互斥、可独行、晚上正常值守；小炭实际1伤害、1.5范围、1.6s冷却，NF04D.1 双手前刺0.82s、0.36s命中、按距离步态0.60。伙伴交流从实体角色头标触发线性 RPG 对话，原真实账本一次性结算。NF04D.2 正式 CB3 整装一屏，厨具/伙伴二级配置，真实3D同框、阿火/小炭近景精修与2D回退；首日无伙伴入口，旧资格与存档保持。[NF04D.2](NF04D2_DEPARTURE_PARTY_SPEC.md)。[NF04B](NF04B_BOAR_RESCUE_SPEC.md)、[NF04C](NF04C_CREW_CONVERSATION.md)、[NF04D.1](NF04D1_PLAYER_POLISH_SPEC.md)。
- 熟客首次真实满意消费后下一合格清晨优先来店，后续2–4营业日；真实进门、主厨迎接、末句收礼并离开，未完成顺延、主线优先、无重复礼物；正式立绘六名员工及其他已确认角色，测试台34预设（含四类整装测试）。[NF04D](NF04D_SCENE_VISITS_AND_MARKET_SPEC.md)、[NF04D.1](NF04D1_PLAYER_POLISH_SPEC.md)。
## 技术入口
`src/app.js` 正式 UI/阶段/overlay；`src/engine.js` 业务与存档；`src/narrative_nf01.js` 剧情、访客；`src/formal_ui_v2.css` UI；真实 Three renderer/角色工厂、2D回退、`scripts/build-standalone.py`；`tests/`、`scripts/check-*.mjs` 实际回归。按任务追踪真实模块而非从历史文档猜路径。独立测试台与 portrait-capture.html 仅辅助实际正式场景。
## 不在当前实装范围
第一章完整双重毕业、FTUE 收尾、Alpha 及云港新章节产品化按 ROADMAP 排队；旧云港入口存在不代表新章节已完成。旧已确认技术约束/实现记录按需查 [完整快照](archive/README.md)，旧候选状态不覆盖当前证据。
