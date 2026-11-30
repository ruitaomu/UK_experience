# UK_experience

UK City Experience（英国城市文旅生活平台）—— 依据《产品规划与开发需求书 V2.0 · Mobile Web + PWA》制作的**可点击前端原型**。

> 仅用于向客户展示流程并收集意见：纯前端、零构建、无后端，所有内容、价格、时间与统计均为本地模拟的示例数据。

## 打开方式

原型位于 [`docs/`](docs/)，是纯静态站点（HTML / CSS / 原生 JS）。

```bash
cd docs && python3 -m http.server 8080   # 然后访问 http://localhost:8080
```

- **手机竖屏**为主要体验；桌面浏览器会显示手机外框，并在左侧列出全部流程入口。
- 发布给客户：在仓库 Settings → Pages 中选择 `main` 分支的 `/docs` 目录即可获得可分享链接。
- 界面右侧的「演示」按钮可模拟断网、礼品库存耗尽、关闭商城入口、版本更新、推送，并可重置数据。
- 状态保存在浏览器 localStorage，不会上传任何数据。

## 管理后台（PC 端）

独立的后台管理界面原型位于 [`docs/admin/`](docs/admin/)，供运营人员在 PC 浏览器上管理活动、景点、打卡核销与商品，与手机端页面完全分开（不共用代码与数据）。

- 访问：`http://localhost:8080/admin/`
- 功能说明文档：[`docs/admin/README.md`](docs/admin/README.md)

## 覆盖范围

| 优先级 | 流程 |
| --- | --- |
| **P0 活动验证** | 双语（中 / EN 独立链接）、伦敦首页、海报二维码匿名进入、活动详情与报名、现场打卡（扫码 / 口令 / 人工复核）、一次性凭证与倒计时、工作人员核销台（幂等、过期、断网未确认、人工台账）、基础管理后台与统计、基础 PWA（Manifest、Service Worker、离线提示、更新提示） |
| **P1 城市体验** | 景点探索 / 搜索 / 分类、示意地图、景点详情（缺失数据与缺译回退提示）、收藏与分享、天气与 TfL 状态、邮箱登录与账户、设置与隐私 / 注销、商务合作申请；文创商城 → 购物袋 → 结算 → 模拟 Stripe 支付 → 订单（范围待确认，可在后台「配置」中关闭入口） |
| **P2 增强** | 城市印记（游戏化集章）、AI 识别与讲解（含低置信度处理）、离线内容包、Web Push（含拒绝后的邮件替代）、优惠券、多城市选择 |

## 目录

```
docs/
  index.html  manifest.webmanifest  sw.js  offline.html
  assets/css/app.css
  assets/js/core.js        路由、状态、国际化、通用组件
  assets/js/art.js         手绘 SVG 插画（无外部图片依赖）
  assets/js/data.js        示例数据
  assets/js/views-*.js     各页面
  assets/js/app.js         启动、演示面板、PWA 注册
  admin/                   PC 端管理后台（独立应用）及功能说明文档
```
