<!--
 * @description 流程图画布视口：父容器约束尺寸、滚轮缩放、拖拽平移、适应视图
 -->
<template>
  <div
    ref="viewport"
    class="flow-viewer"
    :class="{ 'is-dragging': dragging }"
    @wheel="onWheel"
    @mousedown="onMouseDown"
  >
    <div
      ref="canvas"
      class="flow-viewer-canvas"
      :style="canvasStyle"
      @click.capture="onClickCapture"
    >
      <slot />
    </div>
    <div v-if="showToolbar" ref="toolbar" class="flow-viewer-toolbar">
      <button
        type="button"
        class="flow-viewer-toolbar__btn"
        title="缩小"
        @click="zoomBy(1 / zoomStep)"
      >
        −
      </button>
      <span class="flow-viewer-toolbar__scale">{{ Math.round(scale * 100) }}%</span>
      <button
        type="button"
        class="flow-viewer-toolbar__btn"
        title="放大"
        @click="zoomBy(zoomStep)"
      >
        +
      </button>
      <button
        type="button"
        class="flow-viewer-toolbar__btn"
        title="适应画布"
        @click="fit"
      >
        适应
      </button>
    </div>
  </div>
</template>

<script>
export default {
  name: "FlowChartViewer",
  props: {
    minZoom: {
      type: Number,
      default: 0.2,
    },
    maxZoom: {
      type: Number,
      default: 2,
    },
    zoomStep: {
      type: Number,
      default: 1.2,
    },
    // 适应视图时四周留白
    padding: {
      type: Number,
      default: 24,
    },
    // 容器尺寸变化后是否自动重新适应视图
    fitOnResize: {
      type: Boolean,
      default: true,
    },
    showToolbar: {
      type: Boolean,
      default: true,
    },
  },
  data() {
    return {
      scale: 1,
      translateX: 0,
      translateY: 0,
      dragging: false,
      moved: false,
      dragStart: { x: 0, y: 0 },
      origin: { x: 0, y: 0 },
      resizeObserver: null,
      frame: 0,
      fitted: false,
    };
  },
  computed: {
    canvasStyle() {
      return {
        transform: `translate(${this.translateX}px, ${this.translateY}px) scale(${this.scale})`,
      };
    },
  },
  mounted() {
    this.bindResize();
  },
  beforeDestroy() {
    this.teardown();
  },
  // Vue 3 不再触发 beforeDestroy，需用 beforeUnmount 承担同样的清理逻辑；
  // Vue 2 会忽略未识别的 beforeUnmount，两个钩子同时声明即可兼容两版
  beforeUnmount() {
    this.teardown();
  },
  methods: {
    teardown() {
      this.unbindDrag();
      if (this.resizeObserver) {
        this.resizeObserver.disconnect();
        this.resizeObserver = null;
      } else {
        window.removeEventListener("resize", this.scheduleFit);
      }
      cancelAnimationFrame(this.frame);
    },
    bindResize() {
      if (typeof ResizeObserver !== "undefined") {
        this.resizeObserver = new ResizeObserver(this.scheduleFit);
        // 视口变化、以及图表数据变化导致的画布尺寸变化都需要重新适配
        this.resizeObserver.observe(this.$refs.viewport);
        this.resizeObserver.observe(this.$refs.canvas);
      } else {
        window.addEventListener("resize", this.scheduleFit);
      }
      this.scheduleFit();
    },
    scheduleFit() {
      cancelAnimationFrame(this.frame);
      this.frame = requestAnimationFrame(() => {
        if (this.fitted && !this.fitOnResize) return;
        // 容器不可见（尺寸为 0）时 fit 会失败，此时不标记已适配，等下次尺寸变化重试
        this.fitted = this.fit();
      });
    },
    contentSize() {
      // offsetWidth / offsetHeight 不受 transform 影响
      return {
        width: this.$refs.canvas.offsetWidth,
        height: this.$refs.canvas.offsetHeight,
      };
    },
    fit() {
      const viewport = this.$refs.viewport;
      const { width, height } = this.contentSize();
      const viewWidth = viewport.clientWidth;
      const viewHeight = viewport.clientHeight;
      if (!width || !height || !viewWidth || !viewHeight) return false;
      this.scale = this.clampZoom(
        Math.min(
          (viewWidth - this.padding * 2) / width,
          (viewHeight - this.padding * 2) / height,
          1
        )
      );
      this.translateX = (viewWidth - width * this.scale) / 2;
      this.translateY = (viewHeight - height * this.scale) / 2;
      return true;
    },
    onWheel(event) {
      if (!event.deltaY || this.isToolbarEvent(event)) return;
      event.preventDefault();
      const rect = this.$refs.viewport.getBoundingClientRect();
      this.zoomAt(
        event.clientX - rect.left,
        event.clientY - rect.top,
        this.scale * (event.deltaY < 0 ? this.zoomStep : 1 / this.zoomStep)
      );
    },
    zoomBy(factor) {
      const viewport = this.$refs.viewport;
      this.zoomAt(
        viewport.clientWidth / 2,
        viewport.clientHeight / 2,
        this.scale * factor
      );
    },
    // 以 (px, py) 为锚点缩放，保证鼠标下的图元位置不漂移
    zoomAt(px, py, targetScale) {
      const next = this.clampZoom(targetScale);
      const ratio = next / this.scale;
      this.translateX = px - (px - this.translateX) * ratio;
      this.translateY = py - (py - this.translateY) * ratio;
      this.scale = next;
    },
    clampZoom(value) {
      return Math.min(this.maxZoom, Math.max(this.minZoom, value));
    },
    onMouseDown(event) {
      if (event.button !== 0 || this.isToolbarEvent(event)) return;
      this.dragging = true;
      this.moved = false;
      this.dragStart = { x: event.clientX, y: event.clientY };
      this.origin = { x: this.translateX, y: this.translateY };
      window.addEventListener("mousemove", this.onMouseMove);
      window.addEventListener("mouseup", this.onMouseUp);
    },
    onMouseMove(event) {
      const dx = event.clientX - this.dragStart.x;
      const dy = event.clientY - this.dragStart.y;
      // 位移超过阈值才算拖拽，避免影响节点的点击
      if (!this.moved && Math.abs(dx) + Math.abs(dy) > 3) {
        this.moved = true;
      }
      if (!this.moved) return;
      this.translateX = this.origin.x + dx;
      this.translateY = this.origin.y + dy;
    },
    onMouseUp() {
      this.unbindDrag();
      this.dragging = false;
    },
    // 拖拽结束后紧跟的 click 不能透传给节点
    onClickCapture(event) {
      if (!this.moved) return;
      event.preventDefault();
      event.stopPropagation();
      this.moved = false;
    },
    isToolbarEvent(event) {
      const toolbar = this.$refs.toolbar;
      return !!(toolbar && toolbar.contains(event.target));
    },
    unbindDrag() {
      window.removeEventListener("mousemove", this.onMouseMove);
      window.removeEventListener("mouseup", this.onMouseUp);
    },
  },
};
</script>

<style lang="scss" scoped>
.flow-viewer {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
  cursor: grab;
  user-select: none;

  &.is-dragging {
    cursor: grabbing;
  }
}

.flow-viewer-canvas {
  position: absolute;
  top: 0;
  left: 0;
  transform-origin: 0 0;
  will-change: transform;
}

.flow-viewer-toolbar {
  position: absolute;
  top: 8px;
  right: 8px;
  z-index: 5;
  display: flex;
  align-items: center;
  padding: 4px 6px;
  background-color: #fff;
  border-radius: 4px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.12);

  &__btn {
    min-width: 26px;
    height: 24px;
    padding: 0 6px;
    margin-left: 4px;
    font-size: 13px;
    line-height: 22px;
    color: #11353d;
    cursor: pointer;
    background-color: #fff;
    border: 1px solid #dcdfe6;
    border-radius: 3px;
    outline: none;

    &:first-child {
      margin-left: 0;
    }

    &:hover {
      color: #409eff;
      border-color: #409eff;
    }
  }

  &__scale {
    min-width: 42px;
    margin-left: 4px;
    font-size: 12px;
    color: #56676b;
    text-align: center;
  }
}
</style>
