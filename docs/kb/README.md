# 圣诞树部署与验证记录

## 2026-12-14 · 上线版本

- Node 服务文件位于 `/opt/noel-2026/`，由 `noel-2026.service` 管理，监听 `127.0.0.1:42525`。服务启动时读入静态资源。运行只需 `server.mjs` 和 `public/`。
- Nginx 通过原站点 server 块中的 `include /etc/nginx/snippets/noel-2026.conf` 接入。路由和 systemd 文件在本项目 `deploy/` 中有副本。原配置备份位于 `/etc/nginx/lockpro.before-noel-2026.backup`。上线前后原首页和 `/kb/` 均返回 HTTP 200。
- 验证时，公网 7 个页面资源与本地逐字节一致。`/time` 返回服务器时间、解锁时刻与状态。`/letter` 在预约时间前返回 423，不包含正文。解锁后持有链接的人都能阅读，随机路径不提供身份校验。
- 本地注入时钟验证了零点前 1 毫秒仍锁定、零点整允许读取、页面跨过零点自动更新。实际线上零点尚未到来。

## 浏览器访问差异

2026-12-14 测试时，公网 HTTP 地址可用。无头 Chrome 和 Edge 159 自动改用 HTTPS，浏览器记录 307 `HttpsUpgrades`，服务器 443 未提供 HTTPS，导致导航失败。WebKit 用 HTTP 成功显示页面并重播。WebKit 测试环境缺少 AudioContext，未验证该环境的音频。Chrome 本地已测试音乐按钮和重播。未做手机真机全机型验证。

若再次出现打不开的情况，先核对浏览器实际访问的协议，以及服务的 `/time` 响应。要解决强制升级和明文传输问题，需要为站点配置有效的 HTTPS 证书。
