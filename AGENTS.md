# 杭州光影历

- 原生 HTML / CSS / ES Modules 前端，Node.js 22+ 本地服务与 Vercel Functions，无运行时 npm 依赖。
- `npm run dev`：本地预览，默认 http://127.0.0.1:4173。
- `npm test`：公共筛选、收藏、导航和内容完整性测试。
- `npm run check`：JavaScript 语法检查。
- `npm run build`：将网站与本地图片复制到 `dist/`。
- 原始请求为本地制作，未经明确授权不部署、不推送、不创建 PR、不提交代码。
- 资料维护在 `src/data.js`，来源记录在 `docs/research.md`。机位图片维护在 `src/spot-photos.js`；必须对应同一地点并保留原图、来源和核对记录，禁止按题材回退到其他地点照片。路线图片必须来自沿途机位。新增图须人工核对画面和来源，自动测试只验证绑定、签名和不重复，不能替代真实性核对。
- 地图使用高德JS API 2.0。核对过的GCJ-02地点记录在 `src/map-locations.js`，保留POI ID、原名、地址、区划和日期；只代表地点，不代表精确拍摄站位。新增未核对地点不得复用旧示意坐标或匹配同名店铺。导航继续按中文地点搜索。
- 浏览器交互 QA 产物写 `output/playwright/`，不作为网站静态产物发布。
- 任务跟踪使用本地文档，本次验收记录在 `docs/verification.md`。

- 中英文翻译在 `src/en-ui.js` 与 `src/en-content.js`，运行 `npm test` 校验全部机位建议、月份与路线翻译完整性。新增界面文案需补译；来源署名和高德导航地名保留原文。

- `.env.local` 自动由本地服务读取，配置 `AMAP_JS_KEY` 与 `AMAP_SECURITY_CODE`；严禁打印或提交真实安全密钥。`api/` 的Vercel函数与本地共用 `server/amap.mjs`，代理仅允许固定高德路径，服务端注入安全密钥。Vercel需单独设置变量，不能只托管dist。
