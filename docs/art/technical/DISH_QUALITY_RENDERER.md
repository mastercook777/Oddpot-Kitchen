# Dish Quality Renderer · 待实施
正式源码 src/cooking_quality_r1.js 的 baseTier 为0失败/1–3成功；src/cb_build_rules.js 的 TIERS 为普通、良好、优秀、史诗、传说（rarity 1–5），COLORS 灰绿蓝紫金；rarityOf 根据真实基础品质和词条将基础优秀映射至3–5。两者不可混为一谈，不改算法。
单 Base 图按 baseTier 1原图、2适度饱和/对比与微弱锅气、3暖高光/鲜亮和适度蒸汽。稀有度按真实 rarity 有字品级、框材、色阶，4/5克制紫/金光晕和周期流光；不把词条说成更高物理火候，不新增档位或把传说改名完美。
公共 DishRenderer 候选由 recipeId/实际 formulaId、baseTier、rarity、场景驱动。缺图/不相容/加载失败保留 ART22A 真配方 SVG；未知菜不泄露。先菜单/替换候选，研发3D结算冻结。插画/品级突出，真实 Cost/词条/售价/时长/库存/上架/禁用及操作不变。CSS及缓存叠层优先，不为每卡建WebGL；可见才动画、reduced-motion静态等价。五档标签与三档基础渲染、320/375/390/430、滚动、缺图回退、在线离线、真实性与性能及 L2 验收。未实装或生成图片。
