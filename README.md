# Workflow Charts for Vue.js（Vue 2 / Vue 3 通用增强版）

![Workflow Chart of an investment proposal](https://cdn.jsdelivr.net/gh/BanditsD/vue-workflow-chart-plus@main/assets/workflow-chart.png)

- [这是什么](#这是什么)
- [改造来源与协议](#改造来源与协议)
- [环境要求](#环境要求)
- [安装](#安装)
- [快速开始](#快速开始)
- [完整示例](#完整示例)
- [属性](#属性)
- [事件](#事件)
- [视口层（Viewer）](#视口层viewer)
- [样式](#样式)
- [给节点赋予语义](#给节点赋予语义)
- [与上游的差异](#与上游的差异)
- [发布到 npm](#发布到-npm)
- [LICENSE](#license)

## 这是什么

`vue-workflow-chart-plus` 用于把流程 / 工作流可视化。工作流由「状态（states）」和「连线（transitions）」组成，把数据传入组件后，内部会使用 [@dagrejs/dagre](https://github.com/dagrejs/dagre) 自动计算布局并渲染。

本项目基于 [vue-workflow-chart](https://github.com/vue-workflow-chart/vue-workflow-chart) 改造而来，在保留原有 API 与样式体系的前提下：

- 支持 **Vue 2** 与 **Vue 3**（上游 0.5.x 仅支持 Vue 3）；
- 新增 **视口层（Viewer）**：自动适应父元素宽高、滚轮缩放、拖拽平移、缩放工具栏；
- 其余行为（布局、点击事件、语义样式）尽量与上游保持一致。

## 改造来源与协议

- 上游项目：**vue-workflow-chart**（<https://github.com/vue-workflow-chart/vue-workflow-chart>）
- 上游协议：**GPL-3.0-or-later**
- 本项目是社区增强版，**并非上游官方版本**，与上游作者无隶属关系；同样以 **GPL-3.0-or-later** 发布，完整协议见 [LICENSE](./LICENSE)。

主要改造点：

| 改造项         | 上游（0.5.x）                    | 本项目                                                              |
| -------------- | -------------------------------- | ------------------------------------------------------------------- |
| Vue 版本       | 仅 Vue 3                         | Vue 2.6+ / Vue 3.2+                                                 |
| 组件写法       | `<script setup>` + `defineEmits` | Options API + `emits` 选项（Vue 2 会忽略该选项）                    |
| 箭头 marker id | `$.uid`（仅 Vue 3）              | 模块级自增 id（两版通用）                                           |
| 卸载清理       | 无                               | `beforeDestroy` + `beforeUnmount` 双钩子清理监听与 `ResizeObserver` |
| 视口能力       | 无                               | 新增 `Viewer.vue`，支持 fit / 缩放 / 平移 / 工具栏                  |
| 根容器         | 无固定尺寸                       | `.flow-chart-root` 撑满父容器，便于 Viewer 自适应                   |

## 环境要求

作为使用方：

- Vue `^2.6.14 || ^3.2.0`
- 构建工具能编译 `.vue` 单文件组件：
  - Vue 2：`vue-loader`（webpack）或 `@vitejs/plugin-vue2`（Vite）
  - Vue 3：`vue-loader`（webpack）或 `@vitejs/plugin-vue`（Vite）
- 安装 `sass`（组件样式使用 SCSS）
- 运行环境需要 DOM，**不支持 SSR**

本地开发 / 预览示例需要 Node.js `>=16`。

> 本包以**源码（SFC）形式发布**，由使用方的构建工具按自己的 Vue 版本编译。因此同一份代码可以同时服务 Vue 2 与 Vue 3，但不会提供预编译的 UMD 产物。

## 安装

```bash
npm i vue-workflow-chart-plus
# 样式使用 scss，需要在使用方项目中安装 sass
npm i -D sass
```

### 强要求：不要排除本包的编译配置

本包发布的是 `.vue` 源码，**使用方的构建工具必须编译 `node_modules/vue-workflow-chart-plus` 下的 `.vue` 与 `.scss` 文件**。请务必确认没有把本包排除在编译范围之外，否则会出现 `Module parse failed`、`.vue` 无法解析、样式丢失等问题。

| 场景               | 必须确认的配置                                                                                           |
| ------------------ | -------------------------------------------------------------------------------------------------------- |
| Vue 3 + webpack    | `vue-loader` 规则没有 `exclude` 本包；若写了 `include`，必须包含本包路径                                 |
| Vue 2 + webpack    | 同上，且 `vue-loader@15` 与 `vue-template-compiler` 版本一致                                             |
| Vue 3 + Vite       | `@vitejs/plugin-vue` 没有 `exclude` 本包；默认 `include: /\.vue$/` 即可，若自定义 `include` 必须覆盖本包 |
| Vue 2 + Vite       | `@vitejs/plugin-vue2` 同上                                                                               |
| Vue CLI（Vue 2/3） | `transpileDependencies` 加入 `vue-workflow-chart-plus`，且 `chainWebpack` 中没有排除本包                 |

webpack 示例（Vue 2 / Vue 3 通用，Vue 2 使用 `vue-loader@15`）：

```js
// webpack.config.js
const path = require("path");
const { VueLoaderPlugin } = require("vue-loader");

module.exports = {
  module: {
    rules: [
      {
        test: /\.vue$/,
        loader: "vue-loader",
        // 如果设置了 include，必须包含本包，不能只写 src
        include: [
          path.resolve(__dirname, "src"),
          path.resolve(__dirname, "node_modules/vue-workflow-chart-plus"),
        ],
      },
      {
        test: /\.scss$/,
        use: ["style-loader", "css-loader", "sass-loader"],
      },
    ],
  },
  plugins: [new VueLoaderPlugin()],
};
```

Vite 示例（Vue 3 用 `@vitejs/plugin-vue`，Vue 2 用 `@vitejs/plugin-vue2`）：

```js
// vite.config.js
import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue"; // Vue 2 改为 @vitejs/plugin-vue2

export default defineConfig({
  plugins: [
    vue({
      // 不要写 exclude: [/vue-workflow-chart-plus/]
      // 默认 include: /\.vue$/ 已经覆盖本包；若自定义 include，需包含本包
    }),
  ],
});
```

Vue CLI 示例：

```js
// vue.config.js
module.exports = {
  // 让本包参与转译（兼容旧浏览器时需要）
  transpileDependencies: ["vue-workflow-chart-plus"],
};
```

> 注意：`optimizeDeps.exclude` 只影响 Vite 的依赖预构建，**不会跳过 SFC 编译**，因此可以按需使用；真正需要避免的是把本包从 `vue-loader` / `plugin-vue` / `plugin-vue2` 的编译范围里排除。

### TypeScript

包内置 `index.d.ts`，包含 `props`、事件及数据结构的类型：

```ts
import WorkflowChart from "vue-workflow-chart-plus";
import type {
  WorkflowChartState,
  WorkflowChartTransition,
  WorkflowChartStateSemantic,
  WorkflowChartSize,
} from "vue-workflow-chart-plus";

const states: WorkflowChartState[] = [
  { id: "state_1", label: "State 1" },
];
const transitions: WorkflowChartTransition[] = [
  { id: "transition_1", source: "state_1", target: "state_2" },
];
```

说明：

- 类型基于 Vue 的 `DefineComponent`，Vue 3 与 Vue 2.7+ 均可获得 props / 事件提示；
- Vue 2.6 及以下版本的 TypeScript 类型系统没有 `DefineComponent`，可能无法获得完整类型提示（不影响 JS 使用）；
- 使用 Volar / Vetur 时无需额外配置。

## 快速开始

Vue 3：

```vue
<template>
  <!-- Viewer 默认开启，父容器必须有确定的高度 -->
  <div class="chart-container">
    <workflow-chart :states="states" :transitions="transitions" />
  </div>
</template>

<script>
import WorkflowChart from "vue-workflow-chart-plus";

export default {
  name: "App",
  components: { WorkflowChart },
  data: () => ({
    states: [
      { id: "state_1", label: "State 1" },
      { id: "state_2", label: "State 2" },
    ],
    transitions: [
      {
        id: "transition_1",
        label: "this is a transition",
        source: "state_1",
        target: "state_2",
      },
    ],
  }),
};
</script>

<style>
.chart-container {
  height: 600px;
}
</style>
```

Vue 2：

```js
import Vue from "vue";
import WorkflowChart from "vue-workflow-chart-plus";

Vue.component("WorkflowChart", WorkflowChart);
```

模板与 Vue 3 相同（`v-model`、`<script setup>` 等 Vue 3 专属语法请自行替换为 Vue 2 写法）。

## 属性

| 属性                   | 类型      | 默认值         | 说明                                                                                    |
| ---------------------- | --------- | -------------- | --------------------------------------------------------------------------------------- |
| `states`               | `Array`   | 必填           | 状态节点列表：`{ id, label, stylingClass? }`                                            |
| `transitions`          | `Array`   | 必填           | 连线列表：`{ id, source, target, label?, stylingClass? }`                               |
| `stateSemantics`       | `Array`   | `[]`           | 语义 → 样式类映射：`{ id, classname }`。state 按 `id` 匹配，transition 按 `target` 匹配 |
| `transitionPathRadius` | `Number`  | `12`           | 连线圆角半径（px），为 `0` 时渲染折线                                                   |
| `orientation`          | `String`  | `"horizontal"` | 布局方向：`horizontal`（LR，从左到右）/ `vertical`（TB，从上到下）                      |
| `viewer`               | `Boolean` | `true`         | 是否启用视口层；静态嵌入场景可关闭，仅渲染图形                                          |
| `viewerMinZoom`        | `Number`  | `0.2`          | 最小缩放比                                                                              |
| `viewerMaxZoom`        | `Number`  | `2`            | 最大缩放比                                                                              |
| `viewerZoomStep`       | `Number`  | `1.2`          | 每次缩放倍率                                                                            |
| `viewerPadding`        | `Number`  | `24`           | 适应视图时四周留白（px）                                                                |
| `fitOnResize`          | `Boolean` | `true`         | 容器尺寸或图表数据变化时是否自动重新 fit；关闭后手动视角不会被重置                      |
| `showToolbar`          | `Boolean` | `true`         | 是否显示右上角工具栏（缩小 / 百分比 / 放大 / 适应）                                     |

## 事件

| 事件               | 参数                                | 说明                                         |
| ------------------ | ----------------------------------- | -------------------------------------------- |
| `state-click`      | `stateId: string`                   | 点击状态节点                                 |
| `transition-click` | `transitionId: string`              | 点击连线（或其标签）                         |
| `size-change`      | `{ width: number, height: number }` | 图表内容尺寸变化（布局数据或文案变化时触发） |

```vue
<workflow-chart
  :states="states"
  :transitions="transitions"
  @state-click="onStateClick"
  @transition-click="onTransitionClick"
  @size-change="onSizeChange"
/>
```

```js
methods: {
  onStateClick(id) {
    console.log("clicked state:", id);
  },
  onTransitionClick(id) {
    console.log("clicked transition:", id);
  },
  onSizeChange(size) {
    console.log("chart size:", size.width, size.height);
  },
}
```

## 视口层（Viewer）

`viewer` 默认为 `true`，此时：

- 组件撑满父容器（`.flow-chart-root` 为 `100% × 100%`），**父容器必须有确定高度**（如 `height: 600px`、`flex: 1` 等）；
- 初始及容器尺寸变化时自动执行 fit-view（居中且不放大超过 100%）；
- 鼠标滚轮以指针为锚点缩放（`viewerZoomStep`、`viewerMinZoom`、`viewerMaxZoom`）；
- 按住左键拖拽平移（位移超过 3px 才视为拖拽，避免影响节点点击）；
- 右上角工具栏提供缩小 / 当前百分比 / 放大 / 适应；
- `fitOnResize` 为 `false` 时，首次 fit 之后不再响应尺寸变化，保留用户手动调整的视角。

如果只需要静态图形（例如自行放入滚动容器），设置 `:viewer="false"`。

## 样式

默认样式随组件自动注入（使用方需支持 SCSS）。可覆盖的基础类名：

- `.vue-workflow-chart-state`
- `.vue-workflow-chart-transition-arrow`
- `.vue-workflow-chart-transition-path`
- `.vue-workflow-chart-transition-label`

## 给节点赋予语义

通过 `stateSemantics` 为节点和指向它的连线追加样式类：

```vue
<workflow-chart
  :transitions="transitions"
  :states="states"
  :state-semantics="stateSemantics"
/>
```

```js
data: () => ({
  states: [
    { id: "static_state_deleted", label: "Deleted" },
    { id: "static_state_new", label: "New" },
  ],
  transitions: [
    {
      id: "delete",
      label: "delete",
      source: "static_state_new",
      target: "static_state_deleted",
    },
  ],
  stateSemantics: [{ classname: "delete", id: "static_state_deleted" }],
}),
```

可用的后缀类名：

- `.vue-workflow-chart-state-{classname}`：节点
- `.vue-workflow-chart-transition-arrow-{classname}`：箭头
- `.vue-workflow-chart-transition-path-{classname}`：连线
- `.vue-workflow-chart-transition-label-{classname}`：连线标签

```scss
.vue-workflow-chart-state-delete {
  color: white;
  background: red;
}

.vue-workflow-chart-transition-arrow-delete {
  fill: red;
}

.vue-workflow-chart-transition-path-delete {
  stroke: red;
}
```

## 与上游的差异

- 组件改用 Options API，补充 `emits` 声明：Vue 3 下 `click` 不会被误当作原生事件透传导致重复触发；Vue 2 会忽略 `emits`，行为不变。
- 箭头 marker id 改为模块级自增，Vue 2 / Vue 3 下都能保证唯一。
- `Viewer` 同时实现 `beforeDestroy`（Vue 2）与 `beforeUnmount`（Vue 3）清理，避免监听器与 `ResizeObserver` 泄漏。
- 新增 `.flow-chart-root` 根容器与 Viewer 相关 props / 工具栏样式。
- 节点样式微调：`min-width: 100px`、`max-width: 140px`，标签保留换行（`white-space: pre`）。
- 布局引擎依赖由 `dagre@0.8.5` 改为官方维护、自带 ESM 构建的 `@dagrejs/dagre@3.x`，解决 Vite 下安装包直接加载 CJS 导致的 `does not provide an export named 'default'` 报错；布局结果与上游可能有细微坐标差异。

已知限制：

- 依赖 DOM 测量（节点实际宽高），不支持 SSR；
- 使用方必须编译 SFC 与 SCSS，并确保没有把本包排除在 `vue-loader` / `plugin-vue` / `plugin-vue2` 的编译范围之外（详见[强要求](#强要求不要排除本包的编译配置)）；
- `@dagrejs/dagre` 的 ESM 构建包含 `class` 等 ES2015+ 语法，如需支持 IE11 等旧浏览器，请将其加入 Babel / 转译范围。

## LICENSE

[GPL-3.0-or-later](./LICENSE)

本项目包含来自 [vue-workflow-chart](https://github.com/vue-workflow-chart/vue-workflow-chart) 的代码，原作者版权归其所有。
