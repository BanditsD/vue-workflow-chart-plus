<template>
  <div class="flow-chart-root">
    <flow-chart-viewer
      v-if="viewer"
      :min-zoom="viewerMinZoom"
      :max-zoom="viewerMaxZoom"
      :zoom-step="viewerZoomStep"
      :padding="viewerPadding"
      :fit-on-resize="fitOnResize"
      :show-toolbar="showToolbar"
    >
      <div class="vue-workflow-chart" :style="chartStyle">
        <chart-state
          v-for="state in layout.states"
          :id="state.id"
          :ref="state.id"
          :key="state.id"
          :label="state.label"
          :center="state.center"
          :stylingClass="state.stylingClass"
          @click="onStateClicked"
        />
        <chart-transition
          v-for="transition in layout.transitions"
          :id="transition.id"
          :ref="transition.id"
          :key="transition.id"
          :transitionPath="transition.path"
          :transitionPathRadius="transitionPathRadius"
          :label="transition.label"
          :stylingClass="transition.stylingClass"
          @click="onTransitionClicked"
        />
      </div>
    </flow-chart-viewer>
    <template v-else>
      <div class="vue-workflow-chart" :style="chartStyle">
        <chart-state
          v-for="state in layout.states"
          :id="state.id"
          :ref="state.id"
          :key="state.id"
          :label="state.label"
          :center="state.center"
          :stylingClass="state.stylingClass"
          @click="onStateClicked"
        />
        <chart-transition
          v-for="transition in layout.transitions"
          :id="transition.id"
          :ref="transition.id"
          :key="transition.id"
          :transitionPath="transition.path"
          :transitionPathRadius="transitionPathRadius"
          :label="transition.label"
          :stylingClass="transition.stylingClass"
          @click="onTransitionClicked"
        />
      </div>
    </template>
  </div>
</template>
<script>
import Layout from "./lib/layout";
import Workflow from "./lib/workflow";
import { size as sizeCalculation } from "./lib/DivElement";
import ChartState from "./components/State.vue";
import ChartTransition from "./components/Transition.vue";
import FlowChartViewer from "./Viewer.vue";

export default {
  name: "FlowChart",
  components: {
    ChartState,
    ChartTransition,
    FlowChartViewer,
  },
  emits: ["size-change", "state-click", "transition-click"],
  props: {
    /**
     * 连线列表，dagre 会根据 source/target 自动计算边的走向
     * @type {Array<{id: string, source: string, target: string, label?: string, stylingClass?: string}>}
     */
    transitions: {
      type: Array,
      required: true,
    },
    /**
     * 状态节点列表
     * @type {Array<{id: string, label: string, stylingClass?: string}>}
     */
    states: {
      type: Array,
      required: true,
    },
    /**
     * 语义 → 样式类映射。按 id 匹配 states 或 transitions 的 target，命中后写入 stylingClass，
     * 最终生成 vue-workflow-chart-state-{cls} / vue-workflow-chart-transition-path-{cls} 等类名，
     * 外部可据此定制单个节点/连线的外观
     * @type {Array<{id: string, classname: string}>}
     */
    stateSemantics: {
      type: Array,
      default: () => [],
    },
    /** 连线圆角半径（px），值为 0 时为折线 */
    transitionPathRadius: {
      type: Number,
      default: 12,
    },
    /** dagre 布局方向：vertical → TB（从上到下），horizontal → LR（从左到右） */
    orientation: {
      type: String,
      default: "horizontal",
      validator: (v) => ["horizontal", "vertical"].includes(v),
    },

    // ===== 视口层 props（默认开启，可整体或单项关闭）=====

    /** 是否启用视口层（缩放 / 平移 / 自适应）。静态嵌入式场景可关闭，仅渲染纯图形 */
    viewer: {
      type: Boolean,
      default: true,
    },
    /** 视口最小缩放比 */
    viewerMinZoom: {
      type: Number,
      default: 0.2,
    },
    /** 视口最大缩放比 */
    viewerMaxZoom: {
      type: Number,
      default: 2,
    },
    /** 滚轮每次缩放倍率（向上放大、向下缩小，倒数关系） */
    viewerZoomStep: {
      type: Number,
      default: 1.2,
    },
    /** fit-view（适应视图）时四周留白（px） */
    viewerPadding: {
      type: Number,
      default: 24,
    },
    /** 容器尺寸或图表数据变化时，是否自动重新执行 fit-view。关闭后用户手动缩放过的视角不会被重置 */
    fitOnResize: {
      type: Boolean,
      default: true,
    },
    /** 是否显示右上角缩放工具栏（− / 百分比 / + / 适应） */
    showToolbar: {
      type: Boolean,
      default: true,
    },
  },
  computed: {
    layout() {
      const workflow = new Workflow({
        states: this.states,
        transitions: this.transitions,
      });

      const workflowForLayouting = workflow
        .addStylingClassesFor(this.stateSemantics)
        .addLabelSize(sizeCalculation);

      return Layout.from(workflowForLayouting, this.orientation);
    },
    chartStyle() {
      // 子节点全部绝对定位，容器自身没有内容高度，这里显式撑开，父级才能约束尺寸
      return {
        width: `${this.layout.size.width}px`,
        height: `${this.layout.size.height}px`,
      };
    },
  },
  watch: {
    layout() {
      this.emitSize();
    },
  },
  mounted() {
    this.emitSize();
  },
  methods: {
    emitSize() {
      this.$emit("size-change", this.layout.size);
    },
    onStateClicked(event) {
      this.$emit("state-click", event);
    },
    onTransitionClicked(event) {
      this.$emit("transition-click", event);
    },
  },
};
</script>
<style lang="scss">
@import "./styling.scss";
/* 根容器本身不生产内容尺寸，完全继承父级；
   viewer=true 时 Viewer 的 width/height:100% 需要一个有显式尺寸的父级 */
.flow-chart-root {
  width: 100%;
  height: 100%;
}
.vue-workflow-chart {
  position: relative;
}
.vue-workflow-chart-element {
  position: absolute;
}
</style>
