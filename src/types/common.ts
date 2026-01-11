// 通用响应结构
export interface BaseResponse<T = any> {
  code: number
  data: T
  message: string
}

// 分页请求参数
export interface PageRequest {
  current: number
  pageSize: number
  sortField?: string
  sortOrder?: string
}

// 分页响应
export interface PageResponse<T> {
  records: T[]
  total: number
  current: number
  pageSize: number
}
