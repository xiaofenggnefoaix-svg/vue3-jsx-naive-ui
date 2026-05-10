<script setup lang="ts">
import { defineComponent, onUnmounted } from 'vue'
import { useDialog, useLoadingBar, useMessage, useNotification } from 'naive-ui'

import { naiveThemeOverrides } from './naive'

const FeedbackRegister = defineComponent({
  name: 'FeedbackRegister',
  setup() {
    window.$message = useMessage()
    window.$dialog = useDialog()
    window.$notification = useNotification()
    window.$loadingBar = useLoadingBar()

    onUnmounted(() => {
      delete window.$message
      delete window.$dialog
      delete window.$notification
      delete window.$loadingBar
    })

    return () => null
  }
})
</script>

<template>
  <n-config-provider :theme-overrides="naiveThemeOverrides">
    <n-global-style />
    <n-loading-bar-provider>
      <n-message-provider>
        <n-dialog-provider>
          <n-notification-provider>
            <FeedbackRegister />
            <slot />
          </n-notification-provider>
        </n-dialog-provider>
      </n-message-provider>
    </n-loading-bar-provider>
  </n-config-provider>
</template>
