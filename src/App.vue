<script setup lang="ts">
import { Database, Home, Sparkles } from '@/icons'
import AppProvider from '@/plugins/AppProvider.vue'
</script>

<template>
  <AppProvider>
    <header class="app-header">
      <router-link to="/" class="app-logo">
        <Sparkles :size="18" />
        Vue3 TSX Template
      </router-link>
      <nav class="app-nav">
        <router-link to="/">
          <Home :size="16" />
          首页
        </router-link>
        <router-link to="/storage">
          <Database :size="16" />
          Storage
        </router-link>
      </nav>
    </header>
    <router-view />
  </AppProvider>
</template>
