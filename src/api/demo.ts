import { http } from '@/utils/request'

export interface UserProfile {
  id?: number | string
  name?: string
  avatar?: string
  [key: string]: unknown
}

export interface LoginParams {
  username: string
  password: string
}

export interface LoginResult {
  token: string
  [key: string]: unknown
}

export function getUserProfile() {
  return http.get<UserProfile>('/user/profile')
}

export function login(data: LoginParams) {
  return http.post<LoginResult, LoginParams>('/auth/login', data)
}
