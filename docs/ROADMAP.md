# Oddpot Kitchen · 当前开发路线
2026-12-08；现行流程 [AGENTS](../AGENTS.md)，历史不作新授权。
## ART18 · 料理研发 UI 去菜单化（候选）
[规格](ART18_RESEARCH_UI_SPEC.md)：备料架、实时火候 HUD 与出品收录采用统一木质/手记表达；保留 ART17C 真实转移及原有规则。候选待完整 L2 与真机。


## ART17C · 实体食材连续性（候选）
[规格](ART17C_RESEARCH_TRAY_SPEC.md)：开锅后待用食材保留于真实托盘原槽，实际下料/穿串时使用同一食材 mesh 转移；直接恢复及减少动态效果不新增转移动画。保持库存、火候、操作与存档。ART17B 玩家认可；ART17C 候选待 L2 与实机。下一步功能界面去 App 化与资产统一，按实际画面反馈推进。

## ART17B · 研发连续镜头与备料反馈（候选）
[规格](ART17B_RESEARCH_FLOW_SPEC.md)：正式 CB3 3D 备料→开锅及返回备料在同一工作台平滑运镜（650ms），真实托盘食材落位及重排反馈；原玩法、库存、计时、旧入口不变。ART17A 视觉方向玩家认可；17B 候选，待完整 L2 与真机验收。

## ART17 · 料理研发场景化 A（候选）
[规格](ART17_RESEARCH_ROOM_SPEC.md)：正式 CB3 3D 研发采用实体窗景、暖色厨房空间、完整工作台、备料/实时烹饪分别取景；原操作、库存及收录不变。候选待完整 L2、三宽截图及玩家实机。探索 ART16 已完成技术发布；下一步按研发实机反馈推进，不扩探索玩法。

## ART16 · 探索生态升级（已发布）
[规格](ART16_FIELD_ECOLOGY_SPEC.md)：ART16：正式 CB3 默认 C；新生成首章地图 14×19、可达随机采集点、独立怪物领地、可选守卫/支路奇遇，危险后段头领扇形弹或长冲锋；地表自然色层、短影与随镜头阴影覆盖。旧档当前段、旧入口及经济结算兼容。技术发布验证通过，玩家环境方向认可；进入 ART17 研发场景化。新增独立怪种和角色整体美术留既定资产阶段，未提前开放 Chapter 1B。

## ART15 · 探索镜头对照（C 玩家认可）
[规格](ART15_FIELD_CAMERA_LAB_SPEC.md)：ART14B 玩家认可；先验证探索镜头、地图覆盖及反馈，再按玩家视觉/操作反馈确定默认方向。后续研发去菜单化，暂不扩章节或玩法。

## ART13A · 可视范围与夜间修复（候选）
[规格](ART13A_VIEWPORT_NIGHT_SPEC.md)：先完成实际手机画面可见性及昼夜亮度回归；不扩玩法。

## ART13 · Night diner polish（候选）
[规格](ART13_NIGHT_DINER_SPEC.md)：在 ART12 基础上按玩家反馈精修并完成发布验收，不重做镜头、不扩玩法；角色及其他场景后续另排。

## ART12 · Perspective Restaurant（A–E 候选，待 L2）
[正式规格](ART12_PERSPECTIVE_RESTAURANT_SPEC.md)：定版 D，依次 A 相机/竖屏构图 → B 外部环境/建筑外壳 → C 厨房 → D 用餐区/成长 → E 光影整合。A/B 优先；同一批次 L1，完整可玩闭环 L2。保留固定操作轴、业务、存档、Title 及旧入口；不扩玩法。后续 ART13 角色/生机、ART14 探索镜头验证、ART15 研发去菜单化、ART16 全局 UI/资产统一仅为路线建议，按玩家反馈另行授权。

## ART11 · Portrait Camera Lab（已上线，方向验收）
[规格](ART11_CAMERA_LAB_SPEC.md)：PR #291 / 8201f74，完整 L2 通过。玩家确认 D 立体感明显，操作影响不大；外围空位问题交 ART12。当前普通入口仍是旧镜头，D 仅 opt-in。

## ART10 · Cozy Interior Pass
[规格](ART10_COZY_INTERIOR_SPEC.md)：按用户反馈先去尺子感、复制感和硬边，保留既有布局/核心规则；候选待技术与玩家视觉验收，之后按实际反馈推进下一批次。

## ART09 美术定版（2026-12-07，玩家确认）
[Art Bible v1.0](ODDPOT_3D_STYLE_STANDARD.md) 为现行全局美术标准；结束风格探索，Title 非关键精修冻结。下一阶段美术推广按餐馆经营主场景 → 探索 → 料理研发 → 功能界面去 App 化 → 角色/怪物/食材及剩余资产补齐，优先审查、复用已有 NF11 与 ART01C 等已成立成果。各阶段独立可玩验证，不动业务与存档，不提前开放未解锁内容。此为美术队列，不代表新玩法/第二章或整批重绘已实装；按玩家授权与实际阻塞安排，保持首章产品目标。

## 当前优先级
- **NF13 / Chapter 1A**：[毕业回归与立绘按需预热](NF13_GRADUATION_PORTRAIT_SPEC.md)，保持真实评鉴与供给，六组回放；L2 与真机立绘读取对比。1B 遗迹继续后置。
- **NF12 / Chapter 1A**：[会宴备战](NF12_APPRAISAL_READINESS_SPEC.md)，通过真实规则提供评鉴准备信息；继续经营毕业回归，不改难度和供给。
- **NF10A 性能底座**：[规格](NF10A_PERFORMANCE_FOUNDATION_SPEC.md)，默认 60 FPS，先消除无效绘制、采样真机，再实施有证据的优化。[NF10B 剧情/成长精修](NF10B_APPRAISAL_AND_GROWTH_SPEC.md)；[NF11 Kitchen 2.0](NF11_KITCHEN_2_0_SPEC.md) 已发布，包含 #264，60 FPS 性能预算不变。
1. **NF09 食堂生机与经营真实性**：[规格](NF09_LIVING_RESTAURANT_SPEC.md)，完整回归与公网验收优先，不扩章节。
2. **NF08 伙伴融入**：[规格](NF08_CREW_INTEGRATION_SPEC.md)，完成后进行 Narrative Foundation 回归：[NF07 连续成长审查](NF07_PROGRESSION_AUDIT_SPEC.md)；NF06 已完成正式部署验证。
2. Narrative Foundation 整体验收（场景化伙伴/熟客、首日节奏、渐进开放、万味主线）；修真正阻塞，不无限迭代非关键美术。
3. 第一章毕业：Chapter 1A 三星经营毕业、1B 专属迷宫/Boss/稳定通路、1C 章节整合。双重毕业不可互相替代；前期系统冻结后 FTUE、第一章 Alpha，再云港；[Narrative Bible](NARRATIVE_BIBLE.md) 权威。长线经济/完整迁移/第二章不阻塞首章。工程优化仅实际瓶颈且玩家授权。
## 当前/历史边界
NF04D6 已发布且玩家认可优化，门前整装非关键美术冻结；DEVOPS-03 工程专项完成；详见 [PROJECT_STATE](PROJECT_STATE.md)。旧活跃队列及版本证据完整保留在 [archive](archive/README.md)，不重新立项。用户可随实际试玩反馈改变优先级。

## 当前优先级：ART01
ART01B 叶片式森林验证获玩家认可；ART01C 推广同源叶片至其他森林生态、共享出发景观，修复开场对白瞬移；后续依该标准精修标题、热泉、餐厅道具等非同类场景。保持纯 Three.js 路线与性能预算。美术验证期间暂停 Chapter 1B 及其他新玩法。不得把代码或 CI 通过等同于美术验收。

- ART02A：玩家认可 ART01C 并授权美术推广；先完成 Title、整装、探索同源形体及真机验收，ART02B 餐馆/料理/图鉴及剩余道具后置；不扩新玩法。
