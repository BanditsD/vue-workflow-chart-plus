import type { DefineComponent } from "vue";

/** 布局方向：horizontal → LR（从左到右），vertical → TB（从上到下） */
export type WorkflowChartOrientation = "horizontal" | "vertical";

/** 状态节点 */
export interface WorkflowChartState {
  /** 唯一标识，与 transitions 的 source / target 对应 */
  id: string;
  /** 节点显示文案 */
  label: string;
  /** 额外样式类后缀，渲染为 .vue-workflow-chart-state-{stylingClass} */
  stylingClass?: string;
}

/** 连线 */
export interface WorkflowChartTransition {
  /** 唯一标识 */
  id: string;
  /** 起始状态 id */
  source: string;
  /** 目标状态 id */
  target: string;
  /** 连线标签文案 */
  label?: string;
  /** 额外样式类后缀，渲染为 .vue-workflow-chart-transition-*-{stylingClass} */
  stylingClass?: string;
}

/** 语义 → 样式类映射：state 按 id 匹配，transition 按 target 匹配 */
export interface WorkflowChartStateSemantic {
  id: string;
  classname: string;
}

/** size-change 事件参数 */
export interface WorkflowChartSize {
  width: number;
  height: number;
}

/** 组件 props */
export interface WorkflowChartProps {
  /** 连线列表 */
  transitions: WorkflowChartTransition[];
  /** 状态节点列表 */
  states: WorkflowChartState[];
  /** 语义 → 样式类映射，默认 [] */
  stateSemantics?: WorkflowChartStateSemantic[];
  /** 连线圆角半径（px），0 为折线，默认 12 */
  transitionPathRadius?: number;
  /** 布局方向，默认 horizontal */
  orientation?: WorkflowChartOrientation;
  /** 是否启用视口层（自适应 / 缩放 / 平移），默认 true */
  viewer?: boolean;
  /** 视口最小缩放比，默认 0.2 */
  viewerMinZoom?: number;
  /** 视口最大缩放比，默认 2 */
  viewerMaxZoom?: number;
  /** 滚轮每次缩放倍率，默认 1.2 */
  viewerZoomStep?: number;
  /** fit-view 时四周留白（px），默认 24 */
  viewerPadding?: number;
  /** 容器尺寸或图表数据变化时是否自动重新 fit，默认 true */
  fitOnResize?: boolean;
  /** 是否显示右上角缩放工具栏，默认 true */
  showToolbar?: boolean;
}

/** 组件事件映射，可用于 $emit / 模板事件类型推导 */
export interface WorkflowChartEventMap {
  "state-click": (id: string) => void;
  "transition-click": (id: string) => void;
  "size-change": (size: WorkflowChartSize) => void;
}

declare const WorkflowChart: DefineComponent<
  WorkflowChartProps,
  {},
  {},
  {},
  {},
  {},
  {},
  WorkflowChartEventMap
>;

export default WorkflowChart;
