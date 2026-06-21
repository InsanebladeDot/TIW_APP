import { defaultApiBaseUrl } from '@/config/env'

/** 与 Baas README 一致的 HTTP 基址快捷项（下拉可搜可选） */
export const API_BASE_PRESETS = [
  {
    id: defaultApiBaseUrl,
    name: defaultApiBaseUrl.replace(/^https?:\/\//, ''),
    description: '本机 Baas（.env 默认）',
    group: '本机开发',
  },
  {
    id: 'http://localhost:8000',
    name: 'localhost:8000',
    description: '同上（主机名）',
    group: '本机开发',
  },
  {
    id: 'http://192.168.1.1:8000',
    name: '192.168.1.1:8000',
    description: '示例：路由器网段（请按实际修改）',
    group: '局域网示例',
  },
]
