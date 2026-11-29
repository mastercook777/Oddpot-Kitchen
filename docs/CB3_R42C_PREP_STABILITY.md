# CB3-R4.2c · 研发准备稳定性修复

玩家已在线验收 R4.2b 其余 UI 优化成立（main 6e67b4a, 20/20 CI, Pages 46274183391 success），报告进入研发后几秒突然抖动拉伸。源码发现 skip-field → note() 设置 1900ms flashUntil，准备页 shell 在 stage 与 dock 间插入普通 flex 流 game-toast；frame 到期设置 hidden，释放高度后 stage 和 3D canvas 同步重新计算尺寸。该因果路径与报告吻合，未在 iPhone 真机复现，不排除 Safari 动态视口的额外影响。

## 修复与范围
- CB3 备料阶段的短时提示移出 flex 布局，作为场景内不接收触摸的浮层，提示出现/消失都不影响 stage、world、tray、shelf、dock、canvas 尺寸。保留原消息及超时；不动其他阶段。继续使用实际动态视口，不冻结手机高度。
- “再选食材”改为“请选择食材”。
- 移除地图中央 z2c2-map-caption 的纯描述（森林/热泉/云港），保留地区选择、生态敌人、路线、装备和笔记。2D fallback 同样不展示重复描述。
- 不改已经验收的 UI 结构、引擎、经济和存档。

## 验收
真实正式 CB3 首章三种手机尺寸，跳过探索后立即检查短时提示、捕获提示出现与超时消失前后真实 stage/3D host/canvas/托盘/食材架/dock 几何，误差不超过1 CSS px；无效组合/食材不足文案、原厨具/食材交互和进入烹饪仍通过。地图切换前后无中间描述，保留地区和生态信息。线上离线版本同步、全 CI、main、Pages、实际线上版本核验；真机由玩家复测。

## 实施候选
app.js 将 CB3 备料 toast 挂入 .r42a-world，绝对定位并显式 hidden，不再作为 shell flex 子项；其他阶段原路径保留。文案“请选择食材”，删除 z2c2-map-caption，生态敌人等信息不动。线上、离线、缓存标识同步 R4.2c。新增真实首次研发入口提示消失前后 stage/host/tray/shelf/dock 几何断言（真实无夹具完整旅程为375宽，地图回归三宽；不将其夸大为三宽真实进入）。检查食材不足文案及原有效组合恢复。未改 3D renderer、引擎、规则、存档。CI/main/Pages及iPhone复测待验证。

## CI 回归续接
首轮 head f37a7be：核心 710/710、20 项 CI 中 19 成功；Y4c 3D smoke 失败于 `entry notice appears`，未执行到尺寸断言。日志显示软件 WebGL 长路径下外部 locator 调用可能错过 1.9 秒提示。新版回归在同一浏览器事件任务中点击真实入口并读取实际提示 DOM、可见属性、绝对定位与几何，然后等待真实超时 hidden 再比较全部几何；没有删除失败断言、延长产品提示或绕过测试。此诊断尚待本轮 CI 证实。修复测试提交 b7ae117；继续核验当前 head 全 20 项、main、Pages。
