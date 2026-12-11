<template>
  <div class="demo">
    <header class="demo__header">
      <div class="demo__intro">
        <h1>vue-workflow-chart-plus</h1>
        <p>Vue 2 / Vue 3 通用流程图组件 · 自适应父容器 · 拖拽平移 · 滚轮缩放</p>
      </div>
      <div class="demo__controls">
        <label>
          <input v-model="viewer" type="checkbox" />
          视口层
        </label>
        <label>
          <input v-model="showToolbar" type="checkbox" :disabled="!viewer" />
          工具栏
        </label>
        <label>
          <input v-model="fitOnResize" type="checkbox" :disabled="!viewer" />
          尺寸变化自动适配
        </label>
        <label>
          布局方向
          <select v-model="orientation">
            <option value="horizontal">水平</option>
            <option value="vertical">垂直</option>
          </select>
        </label>
      </div>
    </header>

    <div class="demo__canvas">
      <workflow-chart
        :transitions="transitions"
        :states="states"
        :state-semantics="stateSemantics"
        :orientation="orientation"
        :viewer="viewer"
        :show-toolbar="showToolbar"
        :fit-on-resize="fitOnResize"
        @state-click="onElementClick('state', $event)"
        @transition-click="onElementClick('transition', $event)"
        @size-change="onSizeChange"
      />
    </div>

    <footer class="demo__footer">
      <span>图表内容尺寸：{{ size.width }} × {{ size.height }} px</span>
      <span v-if="lastClicked">最近点击：{{ lastClicked }}</span>
    </footer>
  </div>
</template>

<script>
import WorkflowChart from "../index.vue";

export default {
  name: "DemoApp",
  components: {
    WorkflowChart,
  },
  data: () => ({
    orientation: "horizontal",
    viewer: true,
    showToolbar: true,
    fitOnResize: true,
    size: { width: 0, height: 0 },
    lastClicked: "",
    states: [
      {
        id: "J4zloua",
        label: "Auditing",
      },
      {
        id: "Jcxrmx",
        label: "Released",
      },
      {
        id: "Tu2vqbl",
        label: "Verification by responsible",
      },
      {
        id: "static_state_deleted",
        label: "Deleted",
      },
      {
        id: "static_state_new",
        label: "New",
      },
    ],
    transitions: [
      {
        id: "Dz2un1r",
        label: "ask for auditing",
        target: "J4zloua",
        source: "Tu2vqbl",
      },
      {
        id: "Ev0huzn",
        label: "restore",
        target: "static_state_new",
        source: "static_state_deleted",
      },
      {
        id: "Fst7op",
        label: "release",
        target: "Jcxrmx",
        source: "Tu2vqbl",
      },
      {
        id: "Lwed6qb",
        label: "discard draft",
        target: "static_state_deleted",
        source: "Tu2vqbl",
      },
      {
        id: "Mmpn8w",
        label: "discard request",
        target: "static_state_deleted",
        source: "J4zloua",
      },
      {
        id: "Qw136br",
        label: "delete",
        target: "static_state_deleted",
        source: "Jcxrmx",
      },
      {
        id: "Stf8g2b",
        label: "revise request",
        target: "J4zloua",
        source: "static_state_new",
      },
      {
        id: "Tznk4f5",
        label: "start new revision",
        target: "J4zloua",
        source: "Jcxrmx",
      },
      {
        id: "Usvtzqi",
        label: "release revision",
        target: "Tu2vqbl",
        source: "J4zloua",
      },
    ],
    stateSemantics: [
      {
        classname: "delete",
        id: "static_state_deleted",
      },
    ],
  }),
  created() {
    const approveLabel = (state) => state.label === "Released";
    const semantic = (item) => ({ id: item.id, classname: "approve" });

    const approvedState = this.states.filter(approveLabel).map(semantic);
    this.stateSemantics = [...this.stateSemantics, ...approvedState];
  },
  methods: {
    onElementClick(type, id) {
      this.lastClicked = `${type} / ${id}`;
    },
    onSizeChange(size) {
      this.size = size;
    },
  },
};
</script>

<style lang="scss">
$approve-color: #1eb2a4;
$delete-color: #d64b61;

.demo {
  max-width: 1120px;
  margin: 0 auto;
  padding: 24px;
  font-family: "Open Sans", "PingFang SC", "Microsoft YaHei", sans-serif;
  color: #11353d;
}

.demo__header {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: 16px;
}

.demo__intro {
  h1 {
    margin: 0 0 4px;
    font-size: 20px;
  }

  p {
    margin: 0;
    font-size: 13px;
    color: #56676b;
  }
}

.demo__controls {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  align-items: center;
  font-size: 13px;

  label {
    display: inline-flex;
    gap: 4px;
    align-items: center;
  }

  select {
    padding: 2px 6px;
  }
}

.demo__canvas {
  height: 60vh;
  min-height: 420px;
  overflow: hidden;
  background-color: #fafbfc;
  border: 1px dashed #d5dbe0;
  border-radius: 8px;
}

.demo__footer {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  margin-top: 12px;
  font-size: 12px;
  color: #56676b;
}

.vue-workflow-chart-state {
  &-approve {
    color: white;
    background: $approve-color;
  }

  &-delete {
    color: white;
    background: $delete-color;
  }
}

.vue-workflow-chart-transition-arrow {
  &-approve {
    fill: $approve-color;
  }

  &-delete {
    fill: $delete-color;
  }
}

.vue-workflow-chart-transition-path {
  &-approve {
    stroke: $approve-color;
  }

  &-delete {
    stroke: $delete-color;
  }
}
</style>
