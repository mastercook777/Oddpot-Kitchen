# ART23A · 料理锅气渲染修复候选

玩家反馈 ART23 iOS Safari 旅厨手记中蒜香炒鸡上方有三条荧光紫线。已回读原始 WebP（blob 8bf99ef4105ea989adc742aaa0bb4f2cfd4c69c3），原图无紫线；图鉴使用共享 dishQualityMarkup，旧实现为三个带 blur 的 i 元素。与截图位置一致，但尚未在真机复现滤镜故障，不能视为已证实浏览器根因。

候选：用一个无滤镜暖白 SVG 背景替代三个 DOM 蒸汽线条，保留原品质档位、位置、透明度和有限动画，不更改图片、配方、品质数值、经营、存档。新增共享组件回归断言。

交付未完成：本地运行环境无法解析 github.com；GitHub create_blob/update_file 两次提交约 6.5 MB standalone.html 返回 h2 protocol error。当前候选只提交源码与测试，未执行完整测试、版本同步、离线重建、PR 或发布。恢复后同步 ART23A 版本和缓存，运行 python scripts/build-standalone.py，检查图鉴/菜单/备餐及移动 WebKit，再按 L2 完成正式发布。
