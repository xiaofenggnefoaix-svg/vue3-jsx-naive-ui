import axios, { type AxiosError, type AxiosRequestConfig, type AxiosResponse } from 'axios'

import { appEnv } from '@/config/env'
import { localStorageService } from '@/utils/storage'

declare module 'axios' {
  export interface AxiosRequestConfig {
    skipAuth?: boolean
    repeatRequestCancel?: boolean
    showErrorMessage?: boolean
    showLoading?: boolean
    _retry?: boolean
  }
}

type SuccessCode = 0 | 200 | '0' | '200'

interface ApiResponse<T = unknown> {
  code?: number | string
  data?: T
  message?: string
  msg?: string
  [key: string]: unknown
}

interface RefreshTokenResult {
  accessToken?: string
  token?: string
  refreshToken?: string
  [key: string]: unknown
}

const successCodes: SuccessCode[] = [0, 200, '0', '200']
const pendingRequests = new Map<string, AbortController>()
const refreshSubscribers: Array<(token: string | null) => void> = []

let loadingRequestCount = 0
let isRefreshingToken = false

const request = axios.create({
  baseURL: appEnv.apiBaseUrl || '/api',
  timeout: appEnv.requestTimeout,
  headers: {
    'Content-Type': 'application/json;charset=utf-8'
  }
})

request.interceptors.request.use(
  config => {
    addPendingRequest(config)
    startLoading(config)

    const token = getAccessToken()

    if (!config.skipAuth && token) {
      config.headers.Authorization = `Bearer ${token}`
    }

    return config
  },
  error => Promise.reject(error)
)

request.interceptors.response.use(
  response => {
    removePendingRequest(response.config)
    finishLoading(response.config)
    return response
  },
  async (error: AxiosError<ApiResponse>) => {
    const config = error.config

    if (config) {
      removePendingRequest(config)
      finishLoading(config, true)
    }

    if (axios.isCancel(error) || error.code === 'ERR_CANCELED') {
      return Promise.reject(error)
    }

    if (error.response?.status === 401 && config && !config.skipAuth && !config._retry) {
      config._retry = true
      const nextToken = await refreshAccessTokenWithQueue()

      if (nextToken) {
        config.headers.Authorization = `Bearer ${nextToken}`
        return request(config)
      }

      clearAuthTokens()
    }

    if (config?.showErrorMessage !== false) {
      window.$message?.error(resolveErrorMessage(error))
    }

    return Promise.reject(error)
  }
)

export function getAccessToken() {
  return localStorageService.get(appEnv.authStorageKey, '')
}

export function getRefreshToken() {
  return localStorageService.get(appEnv.refreshStorageKey, '')
}

export function setAuthTokens(accessToken: string, refreshToken?: string) {
  localStorageService.set(appEnv.authStorageKey, accessToken)

  if (refreshToken) {
    localStorageService.set(appEnv.refreshStorageKey, refreshToken)
  }
}

export function clearAuthTokens() {
  localStorageService.remove(appEnv.authStorageKey)
  localStorageService.remove(appEnv.refreshStorageKey)
}

function addPendingRequest(config: AxiosRequestConfig) {
  if (config.repeatRequestCancel === false) {
    return
  }

  removePendingRequest(config, true)

  const controller = new AbortController()
  config.signal = config.signal || controller.signal
  pendingRequests.set(createPendingKey(config), controller)
}

function removePendingRequest(config: AxiosRequestConfig, abort = false) {
  if (config.repeatRequestCancel === false) {
    return
  }

  const pendingKey = createPendingKey(config)
  const controller = pendingRequests.get(pendingKey)

  if (controller && abort) {
    controller.abort()
  }

  pendingRequests.delete(pendingKey)
}

function createPendingKey(config: AxiosRequestConfig) {
  const { method = 'get', url = '', params, data } = config
  return [method.toUpperCase(), url, stringifyRequestData(params), stringifyRequestData(data)].join(
    '&'
  )
}

function stringifyRequestData(data: unknown) {
  if (data instanceof FormData) {
    return '[form-data]'
  }

  if (data instanceof Blob) {
    return '[blob]'
  }

  try {
    return JSON.stringify(data ?? {})
  } catch {
    return String(data)
  }
}

function startLoading(config: AxiosRequestConfig) {
  if (config.showLoading === false) {
    return
  }

  loadingRequestCount += 1

  if (loadingRequestCount === 1) {
    window.$loadingBar?.start()
  }
}

function finishLoading(config: AxiosRequestConfig, failed = false) {
  if (config.showLoading === false || loadingRequestCount <= 0) {
    return
  }

  loadingRequestCount -= 1

  if (loadingRequestCount === 0) {
    if (failed) {
      window.$loadingBar?.error()
    } else {
      window.$loadingBar?.finish()
    }
  }
}

async function refreshAccessTokenWithQueue() {
  if (isRefreshingToken) {
    return new Promise<string | null>(resolve => {
      refreshSubscribers.push(resolve)
    })
  }

  isRefreshingToken = true

  try {
    const token = await refreshAccessToken()
    refreshSubscribers.splice(0).forEach(resolve => resolve(token))
    return token
  } finally {
    isRefreshingToken = false
  }
}

async function refreshAccessToken() {
  const refreshToken = getRefreshToken()

  if (!refreshToken || !appEnv.refreshTokenUrl) {
    return null
  }

  try {
    const response = await axios.post<ApiResponse<RefreshTokenResult> | RefreshTokenResult>(
      appEnv.refreshTokenUrl,
      { refreshToken },
      {
        baseURL: appEnv.apiBaseUrl || '/api',
        timeout: appEnv.requestTimeout,
        headers: {
          'Content-Type': 'application/json;charset=utf-8'
        }
      }
    )
    const data = unwrapResponse<RefreshTokenResult>(response)
    const nextAccessToken = data.accessToken || data.token

    if (!nextAccessToken) {
      return null
    }

    setAuthTokens(nextAccessToken, data.refreshToken)
    return nextAccessToken
  } catch {
    return null
  }
}

function unwrapResponse<T>(response: AxiosResponse<ApiResponse<T> | T>): T {
  if (response.config.responseType === 'blob') {
    return response as T
  }

  const { data } = response

  if (isApiResponse<T>(data) && 'code' in data) {
    if (successCodes.includes(data.code as SuccessCode)) {
      return (data.data ?? data) as T
    }

    const message = data.message || data.msg || '请求失败'
    window.$message?.error(message)
    throw new Error(message)
  }

  return data as T
}

function isApiResponse<T = unknown>(data: unknown): data is ApiResponse<T> {
  return data !== null && typeof data === 'object'
}

function resolveErrorMessage(error: AxiosError<ApiResponse>) {
  const status = error.response?.status

  return (
    error.response?.data?.message ||
    error.response?.data?.msg ||
    getStatusMessage(status) ||
    error.message ||
    '网络异常，请稍后重试'
  )
}

function getStatusMessage(status?: number) {
  const statusMap: Record<number, string> = {
    400: '请求参数错误',
    401: '登录已过期，请重新登录',
    403: '没有访问权限',
    404: '请求资源不存在',
    500: '服务器异常',
    502: '网关异常',
    503: '服务暂不可用'
  }

  return status ? statusMap[status] : undefined
}

function toFormData(data: FormData | Blob | Record<string, unknown>, fileFieldName = 'file') {
  if (data instanceof FormData) {
    return data
  }

  const formData = new FormData()

  if (data instanceof Blob) {
    formData.append(fileFieldName, data)
    return formData
  }

  Object.entries(data).forEach(([key, value]) => {
    if (value === undefined || value === null) {
      return
    }

    if (Array.isArray(value)) {
      value.forEach(item => formData.append(key, item instanceof Blob ? item : String(item)))
      return
    }

    formData.append(key, value instanceof Blob ? value : String(value))
  })

  return formData
}

function resolveDownloadFilename(response: AxiosResponse<Blob>, fallbackFilename: string) {
  const disposition = response.headers['content-disposition']

  if (!disposition) {
    return fallbackFilename
  }

  const utf8Filename = /filename\*=UTF-8''([^;]+)/i.exec(disposition)?.[1]
  const normalFilename = /filename="?([^"]+)"?/i.exec(disposition)?.[1]

  return decodeURIComponent(utf8Filename || normalFilename || fallbackFilename)
}

function triggerDownload(blob: Blob, filename: string) {
  const objectUrl = URL.createObjectURL(blob)
  const link = document.createElement('a')

  link.href = objectUrl
  link.download = filename
  link.click()
  URL.revokeObjectURL(objectUrl)
}

export const http = {
  async get<T = unknown>(
    url: string,
    params?: Record<string, unknown>,
    config: AxiosRequestConfig = {}
  ) {
    const response = await request.get<ApiResponse<T> | T>(url, { ...config, params })
    return unwrapResponse<T>(response)
  },

  async post<T = unknown, D = unknown>(url: string, data?: D, config: AxiosRequestConfig<D> = {}) {
    const response = await request.post<ApiResponse<T> | T, AxiosResponse<ApiResponse<T> | T>, D>(
      url,
      data,
      config
    )
    return unwrapResponse<T>(response)
  },

  async put<T = unknown, D = unknown>(url: string, data?: D, config: AxiosRequestConfig<D> = {}) {
    const response = await request.put<ApiResponse<T> | T, AxiosResponse<ApiResponse<T> | T>, D>(
      url,
      data,
      config
    )
    return unwrapResponse<T>(response)
  },

  async patch<T = unknown, D = unknown>(url: string, data?: D, config: AxiosRequestConfig<D> = {}) {
    const response = await request.patch<ApiResponse<T> | T, AxiosResponse<ApiResponse<T> | T>, D>(
      url,
      data,
      config
    )
    return unwrapResponse<T>(response)
  },

  async delete<T = unknown>(
    url: string,
    params?: Record<string, unknown>,
    config: AxiosRequestConfig = {}
  ) {
    const response = await request.delete<ApiResponse<T> | T>(url, { ...config, params })
    return unwrapResponse<T>(response)
  },

  async upload<T = unknown>(
    url: string,
    data: FormData | Blob | Record<string, unknown>,
    config: AxiosRequestConfig = {}
  ) {
    const response = await request.post<ApiResponse<T> | T>(url, toFormData(data), {
      ...config,
      headers: {
        ...config.headers,
        'Content-Type': 'multipart/form-data'
      }
    })

    return unwrapResponse<T>(response)
  },

  async download(
    url: string,
    params?: Record<string, unknown>,
    filename = 'download',
    config: AxiosRequestConfig = {}
  ) {
    const response = await request.get<Blob>(url, {
      ...config,
      params,
      responseType: 'blob'
    })
    const downloadFilename = resolveDownloadFilename(response, filename)

    triggerDownload(response.data, downloadFilename)
    return response
  }
}

export default request
