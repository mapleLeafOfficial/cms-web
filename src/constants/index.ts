// API 基础路径
export const API_BASE_URL = '/api'

// 获取完整的资源 URL（图片等静态资源）
export function getResourceUrl(path: string): string {
  if (!path) return ''
  if (path.startsWith('http') || path.startsWith(API_BASE_URL)) {
    return path
  }
  return `${API_BASE_URL}${path}`
}
