# Splendor 游戏皮肤模板说明

## 目录结构
```
skin/
├── template/          # 模板文件（参考尺寸）
│   ├── gem_red.png        # 红色宝石 60×60px
│   ├── gem_blue.png       # 蓝色宝石 60×60px
│   ├── gem_green.png      # 绿色宝石 60×60px
│   ├── gem_white.png      # 白色宝石 60×60px
│   ├── gem_black.png      # 黑色宝石 60×60px
│   ├── gem_gold.png       # 黄金宝石 60×60px
│   ├── card_dev.png       # 开发卡 80×120px
│   ├── card_noble.png     # 贵族卡 90×100px
│   ├── table.png          # 桌布 1920×1080px
│   └── favicon.png        # 图标 32×32px
├── classic/           # 经典欧式皮肤
│   ├── gem_red.png
│   ├── gem_blue.png
│   ├── gem_green.png
│   ├── gem_white.png
│   ├── gem_black.png
│   ├── gem_gold.png
│   ├── card_back.png
│   └── table_bg.png
└── minimal/           # 轻奢极简皮肤
    └── (同上，扁平化风格)
```

## 资源尺寸规范
- 宝石：60×60px (圆形)
- 开发卡：80×120px (宽×高)
- 贵族卡：90×100px (宽×高)
- 桌布：1920×1080px
- 图标：32×32px

## 命名规则
- 宝石：gem_{颜色}.png (例：gem_red.png)
- 卡牌：card_{类型}.png
- 背景：table_bg.png

## 颜色类型
- red: 红色 (红宝石)
- blue: 蓝色 (蓝宝石)
- green: 绿色 (祖母绿)
- white: 白色 (钻石)
- black: 黑色 (黑曜石)
- gold: 金色 (万能宝石)

## 设计建议
1. 经典皮肤：使用复古纹理、渐变、阴影
2. 极简皮肤：扁平化设计、纯色、简洁线条
3. 宝石保持圆形，带光泽效果
4. 卡牌内容居中，四周留白

## 使用说明
当前代码使用 CSS 绘制宝石和卡牌，图片资源为可选扩展。
将实际图片文件放入对应文件夹即可启用皮肤。
