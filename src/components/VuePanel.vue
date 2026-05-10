<script setup lang="ts">
interface Props {
  title?: string
}

const props = withDefaults(defineProps<Props>(), {
  title: 'Vue SFC 组件示例'
})
</script>

<template>
  <n-card :title="props.title" :bordered="false">
    <n-space vertical :size="14" class="vue-panel">
      <n-text>这里使用的是 Vue3 单文件组件语法，并启用了 TypeScript。</n-text>
      <n-space>
        <n-tag type="success" size="small">script setup</n-tag>
        <n-tag type="info" size="small">template</n-tag>
        <n-tag type="warning" size="small">lang="ts"</n-tag>
      </n-space>
    </n-space>
  </n-card>
</template>

<style scoped lang="less">
.vue-panel {
  :deep(.n-tag) {
    font-weight: 600;
  }
}
</style>
