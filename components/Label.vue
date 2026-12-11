<template>
  <div
    class="vue-workflow-chart-label vue-workflow-chart-element"
    :style="position"
    @click="$emit('click')"
    v-text="text"
  />
</template>

<script>
export default {
  name: "ChartLabel",
  // Vue 3 中未声明的 click 会同时作为原生监听透传到根元素，导致事件重复触发；
  // Vue 2 会忽略该选项，声明后两版行为一致
  emits: ["click"],
  props: {
    text: {
      type: String,
      required: true,
    },
    anchor: {
      type: Object,
      default: () => ({ x: 0, y: 0 }),
    },
  },
  computed: {
    position() {
      return {
        top: this.anchor.y + "px",
        left: this.anchor.x + "px",
      };
    },
  },
};
</script>
<style lang="scss">
.vue-workflow-chart-label {
  display: inline-block;
  white-space: nowrap;
  transform: translate(-50%, -50%);
  z-index: 1;
  white-space: pre;
  text-align: center;
}
</style>
