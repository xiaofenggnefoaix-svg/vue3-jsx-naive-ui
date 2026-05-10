<script setup lang="ts">
import { ref } from 'vue'

import { getUserProfile } from '@/api/demo'
import JsxCounter from '@/components/JsxCounter'
import VuePanel from '@/components/VuePanel.vue'

const loading = ref(false)
const responseText = ref('尚未请求')

async function handleRequestDemo() {
  loading.value = true

  try {
    const data = await getUserProfile()
    responseText.value = JSON.stringify(data, null, 2)
    window.$message?.success('请求成功')
  } catch (error) {
    responseText.value = error instanceof Error ? error.message : '请求失败'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <main class="page-shell">
    <section class="hero-band">
      <div class="hero-content">
        <n-space vertical :size="18">
          <n-space align="center" :size="10">
            <n-tag type="info" round>Vue3</n-tag>
            <n-tag type="success" round>TSX</n-tag>
            <n-tag type="warning" round>Naive UI</n-tag>
            <n-tag type="error" round>Axios</n-tag>
          </n-space>

          <div>
            <h1>Vue3 TSX Naive UI Template</h1>
            <p>一个同时支持 .vue、.ts 和 .tsx 开发方式的前端项目模板。</p>
          </div>

          <n-space>
            <n-button type="primary" :loading="loading" @click="handleRequestDemo">
              测试代理请求
            </n-button>
            <n-button secondary tag="a" href="https://www.naiveui.com/" target="_blank">
              Naive UI 文档
            </n-button>
          </n-space>
        </n-space>
      </div>
    </section>

    <section class="content-grid">
      <VuePanel />
      <JsxCounter />

      <n-card title="Axios 请求封装" :bordered="false" class="wide-card">
        <n-space vertical :size="14">
          <n-descriptions bordered :column="1" size="small">
            <n-descriptions-item label="请求入口">src/utils/request.ts</n-descriptions-item>
            <n-descriptions-item label="接口示例">src/api/demo.ts</n-descriptions-item>
            <n-descriptions-item label="本地代理">/api -> VITE_PROXY_TARGET</n-descriptions-item>
          </n-descriptions>

          <pre class="response-box">{{ responseText }}</pre>
        </n-space>
      </n-card>

      <n-card title="Tailwind CSS 示例" :bordered="false" class="wide-card">
        <div class="grid grid-cols-1 gap-3 md:grid-cols-3">
          <div class="rounded-md border border-slate-200 bg-slate-50 p-4">
            <p class="m-0 text-sm font-semibold text-slate-900">Utility First</p>
            <p class="mb-0 mt-2 text-sm leading-6 text-slate-600">
              页面中可以直接使用 Tailwind 工具类。
            </p>
          </div>
          <div class="rounded-md border border-brand-100 bg-brand-50 p-4">
            <p class="m-0 text-sm font-semibold text-brand-700">Theme Extend</p>
            <p class="mb-0 mt-2 text-sm leading-6 text-slate-600">
              tailwind.config.cjs 已扩展 brand 色板。
            </p>
          </div>
          <div class="rounded-md border border-emerald-200 bg-emerald-50 p-4">
            <p class="m-0 text-sm font-semibold text-emerald-700">Less Ready</p>
            <p class="mb-0 mt-2 text-sm leading-6 text-slate-600">
              全局 Less 和组件 scoped Less 都已配置。
            </p>
          </div>
        </div>
      </n-card>
    </section>
  </main>
</template>
