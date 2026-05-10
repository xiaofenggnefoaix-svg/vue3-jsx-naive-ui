<script setup lang="ts">
import { ref } from 'vue'
import { storeToRefs } from 'pinia'

import { useBrowserStorageStore } from '@/stores/browserStorage'

const storageStore = useBrowserStorageStore()
const { localValue, sessionValue, localUpdatedAt, sessionUpdatedAt } = storeToRefs(storageStore)

const localDraft = ref(localValue.value)
const sessionDraft = ref(sessionValue.value)

function handleSaveLocal() {
  storageStore.setLocalStorage(localDraft.value)
  window.$message?.success('localStorage 已保存')
}

function handleReadLocal() {
  storageStore.readLocalStorage()
  localDraft.value = localValue.value
  window.$message?.success('localStorage 已读取')
}

function handleClearLocal() {
  storageStore.clearLocalStorage()
  localDraft.value = ''
  window.$message?.success('localStorage 已清除')
}

function handleSaveSession() {
  storageStore.setSessionStorage(sessionDraft.value)
  window.$message?.success('sessionStorage 已保存')
}

function handleReadSession() {
  storageStore.readSessionStorage()
  sessionDraft.value = sessionValue.value
  window.$message?.success('sessionStorage 已读取')
}

function handleClearSession() {
  storageStore.clearSessionStorage()
  sessionDraft.value = ''
  window.$message?.success('sessionStorage 已清除')
}
</script>

<template>
  <main class="page-shell storage-page">
    <section class="storage-hero">
      <n-space vertical :size="12">
        <n-tag type="info" round>Vue Router + Pinia</n-tag>
        <h1>浏览器存储示例</h1>
        <p>通过 Pinia 管理页面状态，并封装工具函数读写 localStorage 与 sessionStorage。</p>
      </n-space>
    </section>

    <section class="content-grid storage-grid">
      <n-card title="localStorage" :bordered="false">
        <n-space vertical :size="14">
          <n-input
            v-model:value="localDraft"
            type="textarea"
            placeholder="写入 localStorage 的内容"
            :autosize="{ minRows: 3, maxRows: 5 }"
          />
          <n-space>
            <n-button type="primary" @click="handleSaveLocal">保存</n-button>
            <n-button secondary @click="handleReadLocal">读取</n-button>
            <n-button tertiary type="error" @click="handleClearLocal">清除</n-button>
          </n-space>
          <n-descriptions bordered :column="1" size="small">
            <n-descriptions-item label="当前值">{{ localValue || '暂无数据' }}</n-descriptions-item>
            <n-descriptions-item label="更新时间">{{
              localUpdatedAt || '暂无记录'
            }}</n-descriptions-item>
          </n-descriptions>
        </n-space>
      </n-card>

      <n-card title="sessionStorage" :bordered="false">
        <n-space vertical :size="14">
          <n-input
            v-model:value="sessionDraft"
            type="textarea"
            placeholder="写入 sessionStorage 的内容"
            :autosize="{ minRows: 3, maxRows: 5 }"
          />
          <n-space>
            <n-button type="primary" @click="handleSaveSession">保存</n-button>
            <n-button secondary @click="handleReadSession">读取</n-button>
            <n-button tertiary type="error" @click="handleClearSession">清除</n-button>
          </n-space>
          <n-descriptions bordered :column="1" size="small">
            <n-descriptions-item label="当前值">{{
              sessionValue || '暂无数据'
            }}</n-descriptions-item>
            <n-descriptions-item label="更新时间">{{
              sessionUpdatedAt || '暂无记录'
            }}</n-descriptions-item>
          </n-descriptions>
        </n-space>
      </n-card>
    </section>
  </main>
</template>
