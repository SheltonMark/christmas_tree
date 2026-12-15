# 星光落满枝头 · Merry Christmas

[开场分镜](docs/preview/opening.png) · [桌面预览](docs/preview/desktop.jpg) · [手机预览](docs/preview/mobile.jpg) · [部署记录](docs/kb/README.md)

## 本地运行

用 Node.js 20 或 22 在本目录运行，无需安装 npm 依赖。

```powershell
Set-Location -LiteralPath 'D:\mast\pink-christmas'
node server.mjs
```

浏览器打开 [本地圣诞树](http://127.0.0.1:42525/)。按 Ctrl+C 停止服务。直接打开 `public/index.html` 可预览动画，信封需要连接服务才能解锁。

轻触夜空放烟花，左右拖动旋转树。右上角可控制音乐、重播和全屏，页面会尝试自动播放钢琴和钟琴器乐改编。若浏览器拦截，首次轻触页面即可启动。信纸左上角也可暂停和继续播放。

## 修改与验证

- `letter.json` 保存此版本的信件。`server.mjs` 按北京时间 2026 年 12 月 25 日 00:00 解锁。部署时需要 `server.mjs`、`letter.json` 和 `public/`。重启服务后文件变更才生效。分享时只发页面链接，完整项目含私人信件和线上路径。
- `public/particles.js` 负责三维粒子、开场动画和 Canvas 降级渲染。
- `public/winter.js` 绘制烟花、树灯、挂饰和雪景，控制左侧代码滚动和拖动交互。
- `public/keepsake.js` 控制音乐、校时和拆信。`public/index.html`、`public/winter.css` 和 `public/letter.css` 负责信封、信纸和不同屏幕的布局。
- `deploy/` 存放线上服务的 systemd 单元与 Nginx 路由片段，不含 SSH 登录凭据。
- `test/card.test.mjs` 在本机随机端口用模拟时钟检查解锁与静态资源。运行 `node --test test/card.test.mjs` 即可，无需修改系统时间。

## 重绘素材（可选）

`public/` 已包含成品图。仅在需要重新绘制时使用 Python 和 `artwork/` 下的脚本。原图使用 Python 3.13、NumPy 2.4.2 和 Pillow 10.4.0 生成。手写标题使用 Imperial Script，许可见 [OFL.txt](artwork/OFL.txt)。

```powershell
Set-Location -LiteralPath 'D:\mast\pink-christmas\artwork'
python scene.py
python land.py
python title.py
```

先检查 `artwork/` 内生成的 `scene.webp` 和 `greeting.webp`，再按需替换 `public/` 里的同名图片。`skyrgb.npy` 是中间数据，`land.jpg` 供预览。
