# 铁幕守线 · Iron Bastion

一款浏览器坦克防守游戏。驾驶坦克守住工业禁区的指挥部，在五关战斗中选择战术组件，撑到黎明。

**[在线试玩（GitHub Pages）](https://ruifengc.github.io/iron-bastion/)** · [在线试玩（Lab）](https://lab.ruifengc.com/games/iron-bastion/) · [获取离线版](https://github.com/ruifengc/iron-bastion/blob/main/iron-bastion.html)

![试玩演示：选择组件、战斗和切换视角](docs/gameplay.gif)

使用支持 WebGL2 的现代浏览器。打开上方离线版文件页面，点击下载按钮保存 HTML，之后直接在浏览器中打开，无需安装或联网；移动端提供触屏操作。游戏画面、模型和音效通过代码生成。

## 玩法

每关有两波攻势。出发前和前四关结束后，从三个战术组件中选择一个，效果持续至本局结束。指挥部失守或预备坦克耗尽则游戏结束。

三档难度分别为协同、标准和围剿。协同难度可以部署 K-02 僚机，并通过条件和行动规则编排其行为。可在战术俯视、第三人称跟随和炮塔视角之间切换。

## 操作

| 操作 | 按键 |
| --- | --- |
| 移动 | WASD / 方向键 |
| 射击 | 空格，或鼠标瞄准并按住左键 |
| 切换视角 / 回到战术视角 | V / C |
| 全屏 | F |
| 应急脉冲 | E |
| 部署或召回僚机（协同难度） | Q |
| 暂停 | P / Esc |
| 音效 / 音乐开关 | M / B |

触屏设备使用屏幕上的摇杆和按钮。近景视角下右摇杆控制炮塔并开火；右键或触屏点选敌军可为僚机标记目标。

## 本地运行与构建

直接用浏览器打开 `index.html` 运行可读源码，或打开 `iron-bastion.html` 游玩单文件版本。修改源码后，用 Python 3 重新生成单文件：

```sh
python3 scripts/bundle_game.py index.html --output iron-bastion.html
```

入口文件引用的本地样式和脚本会内联到输出文件。渲染、战斗、镜头、音频等逻辑分别位于根目录的 JavaScript 文件中。游戏难度和僚机协议保存在浏览器的 localStorage。

本游戏使用 [html-game](https://github.com/ruifengc/html-game) 工作流制作。第三方运行库说明及许可见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。

## 静态部署

游戏可部署到任何静态网站。仓库包含 GitHub Pages 工作流：在仓库 Settings → Pages 中选择 GitHub Actions 作为发布源，推送到 `main` 后自动部署。入口是 `index.html`，所需资源使用相对路径。
