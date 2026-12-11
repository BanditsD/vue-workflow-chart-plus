# 发布操作文档（手动执行）

本包以**源码（SFC）形式发布**：不需要 `npm run build` 产出 dist，`npm publish` 会按 `package.json` 的 `files` 白名单把 `index.js / index.vue / Viewer.vue / components / lib / styling.scss / LICENSE / README.md` 打进 tarball。

以下命令都在项目根目录执行（`package.json` 所在目录）。

## 0. 发布前检查

```bash
# Node 与 npm 版本（建议 Node >= 16，npm >= 8）
node -v
npm -v

# 确认已登录，返回你的 npm 用户名
npm whoami

# 确认包名可用（返回 404 / Not found 表示可用）
npm view vue-workflow-chart-plus version
```

协议确认：

- 本项目衍生自 GPL-3.0-or-later 的 [vue-workflow-chart](https://github.com/vue-workflow-chart/vue-workflow-chart)，**必须继续使用 GPL-3.0-or-later**，不要改成 MIT/Apache 等协议；
- 发布前确认根目录 `LICENSE` 存在，README 中保留上游来源说明。

## 1. 本地验证

```bash
# 安装依赖
npm install

# 启动示例，人工检查：布局、点击事件、拖拽、缩放、适应视图
npm run dev

# 构建一次示例，确认 SFC + SCSS 能正常编译
npm run build
```

## 2. 检查将被打包的内容

```bash
npm pack --dry-run
```

重点确认：

- 包含 `index.js`、`index.vue`、`Viewer.vue`、`components/`、`lib/`、`styling.scss`、`LICENSE`、`README.md`；
- 不包含 `node_modules/`、`example/`、`demo-dist/`、`vue-workflow-chart-master/` 等本地内容。

> 若需要调整发布内容，修改 `package.json` 的 `files` 字段，而不是依赖 `.npmignore`。

## 3. 登录 npm

```bash
npm login
# 如果使用了其他 registry，显式指定：
# npm login --registry=https://registry.npmjs.org
```

开启了两步验证（2FA）时，发布过程中会要求输入一次性验证码。

## 4. 更新版本号

遵循语义化版本（semver）：

- 修复问题：`patch`（0.1.0 → 0.1.1）
- 新增向后兼容功能：`minor`（0.1.0 → 0.2.0）
- 不兼容变更：`major`（0.1.0 → 1.0.0）

```bash
npm version patch   # 或 minor / major
```

> 在 git 仓库中执行 `npm version` 时会自动生成提交和 tag；当前目录没有 `.git` 时只更新 `package.json`，需要你之后自行打 tag。

## 5. 发布

```bash
npm publish
```

补充说明：

- 当前包名 `vue-workflow-chart-plus` 是非 scoped 包，直接执行上面的命令即可；
- 如果以后改成 scoped 包（如 `@your-scope/vue-workflow-chart`），需要：

  ```bash
  npm publish --access public
  ```

- 发布前可用 `npm publish --dry-run` 再确认一次文件列表与版本号。

## 6. 发布后验证

```bash
# 查看最新版本
npm view vue-workflow-chart-plus version

# 在任意临时目录安装并检查包内容
mkdir tmp-install && cd tmp-install
npm init -y
npm i vue-workflow-chart-plus
ls node_modules/vue-workflow-chart-plus
```

建议在临时目录分别用 Vue 2 和 Vue 3 项目各引用一次，确认 SFC 能被正常编译：

- Vue 3：`@vitejs/plugin-vue` 或 `vue-loader`
- Vue 2：`@vitejs/plugin-vue2` 或 `vue-loader`
- 两者都需要安装 `sass`

验证时同时确认使用方**没有把 `vue-workflow-chart-plus` 排除在编译配置之外**（该要求适用于 Vue 2 与 Vue 3）：

- webpack：`vue-loader` 规则不要 `exclude` 本包；若写了 `include`，必须包含 `node_modules/vue-workflow-chart-plus`
- Vite：`@vitejs/plugin-vue` / `@vitejs/plugin-vue2` 不要 `exclude` 本包；自定义 `include` 时必须覆盖本包
- Vue CLI：`transpileDependencies` 需包含本包，且 `chainWebpack` 中不能排除本包

如果被排除，典型报错为 `Module parse failed`、`.vue` 无法解析或样式缺失。完整配置示例见 [README.md](./README.md) 的“强要求：不要排除本包的编译配置”。

## 7. 版本迭代与回滚

```bash
# 迭代新版本
npm version patch
npm publish

# 标记某个版本有问题（推荐，用户安装时会看到警告）
npm deprecate vue-workflow-chart-plus@0.1.0 "该版本存在问题，请升级到 0.1.1"

# 紧急撤包（npm 仅允许发布后 24 小时内撤回，且需谨慎）
npm unpublish vue-workflow-chart-plus@0.1.0 --force
```

## 8. 改包名时需要同步修改的位置

如果发布前决定更换包名，请全局替换以下内容：

1. `package.json` 的 `name`
2. `README.md` 中的 badge 链接、安装命令、`import` 示例
3. `PUBLISHING.md` 中所有命令里的包名
4. 示例代码中 `import ... from "vue-workflow-chart-plus"`（如有）

## 9. 常见错误

| 错误 | 原因 | 处理 |
| --- | --- | --- |
| `E404` / `Not found` | 包名可用（检查阶段），或访问了错误的 registry | 检查 `.npmrc` / `--registry` |
| `E403` | 包名已被占用、无权限或 2FA 未通过 | 更换包名或配置正确的组织 / OTP |
| `ENEEDAUTH` | 未登录 | 执行 `npm login` 后重试 |
| `EOTP` | 账号开启了两步验证 | 按提示输入验证码，或在 npm 网站生成 Automation Token |
| `EPUBLISHCONFLICT` / `E409` | 该版本号已存在 | 先 `npm version patch` 再发布 |
| 发布后 `node_modules` 里没有源码文件 | 被 `files` 白名单排除 | 检查 `package.json` 的 `files` 并重新发布新版本 |

## 10. 发布清单（Checklist）

- [ ] `npm whoami` 已登录
- [ ] `package.json` 的 `name` / `version` / `license` / `peerDependencies` 正确
- [ ] `LICENSE` 存在且为 GPL-3.0
- [ ] README 包含上游来源与改造说明
- [ ] README 包含“不要排除本包编译配置”的强要求说明（Vue 2 / Vue 3 均覆盖）
- [ ] `npm run build` 成功（示例可编译）
- [ ] `npm pack --dry-run` 文件列表正确
- [ ] `npm publish` 成功
- [ ] `npm view <包名> version` 返回新版本
- [ ] 临时目录安装并验证 Vue 2 / Vue 3 各一次，且使用方没有排除本包的编译配置
