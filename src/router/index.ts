import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'

import { appEnv } from '@/config/env'
import { getAccessToken } from '@/utils/request'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'home',
    component: () => import('@/views/HomeView.vue'),
    meta: {
      title: '首页',
      icon: 'Home',
      keepAlive: true
    }
  },
  {
    path: '/storage',
    name: 'storage',
    component: () => import('@/views/StorageView.vue'),
    meta: {
      title: '浏览器存储',
      icon: 'Database',
      requiresAuth: false
    }
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/'
  }
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  scrollBehavior() {
    return { top: 0 }
  }
})

router.beforeEach(to => {
  const title = to.meta.title

  if (typeof title === 'string') {
    document.title = `${title} - ${appEnv.title}`
  }

  if (to.meta.requiresAuth && !getAccessToken()) {
    window.$message?.warning('请先登录')
    return '/'
  }

  return true
})

export default router
