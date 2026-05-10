import { defineComponent, ref } from 'vue'
import { NButton, NButtonGroup, NCard, NSpace, NStatistic, NText } from 'naive-ui'

export default defineComponent({
  name: 'JsxCounter',
  setup() {
    const count = ref(0)

    return () => (
      <NCard title="TSX 组件示例" bordered={false}>
        <NSpace vertical size={16}>
          <NStatistic label="当前计数" value={count.value} />
          <NButtonGroup>
            <NButton secondary type="primary" onClick={() => count.value--}>
              -1
            </NButton>
            <NButton type="primary" onClick={() => count.value++}>
              +1
            </NButton>
          </NButtonGroup>
          <NText depth={3}>这个组件来自 src/components/JsxCounter.tsx</NText>
        </NSpace>
      </NCard>
    )
  }
})
