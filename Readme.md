# Web of Things 使用说明

基于 **Vue 3 + Vite + Tailwind CSS + Electron** 的物联网桌面控制台。通过 MQTT WebSocket 连接 Mosquitto Broker，订阅主题并下发 `on` / `off` 指令，控制 LED、继电器、舵机、传感器等外设；设备列表与偏好设置保存在本机浏览器本地存储中。

---

## 目录

1. [环境要求](#环境要求)
2. [安装与启动](#安装与启动)
3. [环境配置](#环境配置)
4. [界面概览](#界面概览)
5. [功能使用](#功能使用)
6. [MQTT 连接说明](#mqtt-连接说明)
7. [打包发布](#打包发布)
8. [常见问题](#常见问题)

---

## 环境要求

| 项目 | 说明 |
|------|------|
| Node.js | 建议 18.x 或更高 |
| npm | 随 Node.js 安装 |
| 操作系统 | Windows / macOS / Linux（Electron 桌面端） |
| 网络 | 需能访问 MQTT Broker 的 WebSocket 端口（默认 `8083`） |

---

## 安装与启动

### 1. 克隆或解压项目

进入项目根目录（包含 `package.json` 的目录）。

### 2. 安装依赖

```bash
npm install
```

### 3. 配置环境变量

复制示例文件并按需修改：

```bash
copy .env.example .env
```

详见 [环境配置](#环境配置)。

### 4. 启动方式

| 命令 | 用途 |
|------|------|
| `npm run dev` | 仅启动 Web 前端（浏览器访问 `http://localhost:5174`） |
| `npm run electron:dev` | **推荐**：同时启动 Vite 与 Electron 桌面窗口 |
| `npm run build` | 构建 Web 静态资源到 `dist/` |
| `npm run electron:build` | 构建并打包 Electron 应用（输出到 `release/`） |
| `npm run electron:portable` | 构建 Windows 便携版（x64） |

**桌面开发示例：**

```bash
npm run electron:dev
```

启动后会打开无边框菜单栏的桌面窗口，开发模式下会自动打开开发者工具。

[]

---

## 环境配置

在项目根目录创建或编辑 `.env` 文件（可参考 `.env.example`）：

```env
# MQTT Broker WebSocket（Mosquitto 默认路径 /mqtt）
VITE_MQTT_HOST=117.72.154.85
VITE_MQTT_WS_PORT=8083
VITE_MQTT_PATH=/mqtt
VITE_MQTT_TOPIC=home/led

# 可选：Python 后端 API 基址
VITE_MQTT_API_BASE=http://127.0.0.1:8000
```

| 变量 | 说明 |
|------|------|
| `VITE_MQTT_HOST` | MQTT Broker 主机地址 |
| `VITE_MQTT_WS_PORT` | WebSocket 端口（Mosquitto 常见为 `8083`） |
| `VITE_MQTT_PATH` | WebSocket 路径（常见为 `/mqtt`） |
| `VITE_MQTT_TOPIC` | 默认 MQTT 主题，设备未单独指定主题时使用 |
| `VITE_MQTT_API_BASE` | 可选，对应 Python FastAPI 的 `POST /send_command` 接口 |

修改 `.env` 后需**重启**开发服务器或重新打包后生效。

---

## 界面概览

应用分为 **首页** 与 **仪表盘** 两大部分。仪表盘采用左侧固定侧边栏 + 右侧可滚动主内容区布局。

### 首页

启动后首先进入首页，展示应用标题、Logo 与「进入仪表盘」按钮。

[]

点击 **进入仪表盘** 进入控制台；侧边栏底部 **返回首页** 可回到此页。

### 仪表盘布局

[]

左侧侧边栏包含三个菜单项：

| 菜单 | 路由 | 功能 |
|------|------|------|
| 个人信息 | `/dashboard/profile` | 编辑昵称、邮箱、简介 |
| 偏好设置 | `/dashboard/preferences` | MQTT 连接、音量、语言等 |
| 设备控制 | `/dashboard/devices` | 注册与管理 IoT 设备、开关控制 |

窄屏下侧边栏仅显示图标；宽屏显示完整文字标签。

---

## 功能使用

### 个人信息

[]

- 头像当前使用应用 Logo，后续可扩展为上传图片。
- 可填写 **昵称**、**邮箱**（选填）、**简介**。
- 点击 **保存** 提交表单（当前为前端展示，数据未持久化到服务端）。

---

### 偏好设置

[]

#### MQTT 连接

1. 查看当前 Broker 地址预览（如 `ws://117.72.154.85:8083/mqtt`）。
2. 设置 **默认 MQTT 主题**（如 `home/led`），修改后会自动重新连接。
3. 可选填写 **Python 后端 API** 地址，用于通过 HTTP 下发指令。
4. 勾选 **启用 MQTT 订阅与下发**：进入仪表盘后自动连接 Broker 并订阅相关主题。
5. 查看 **连接状态** 与 **已订阅主题** 列表。
6. 点击 **重新连接** 手动重连；**测试 API 下发** 可验证后端 `POST /send_command` 是否可用。
7. 底部 **实时消息日志** 显示 Broker 收发的 MQTT 消息。

[]

#### 其他偏好

- **音量**、**文字速度**：滑块调节（预留 UI，与 Gal 风格一致）。
- **语言**：中文 / English / 日本語 / Русский。
- **AI 输出语言**：留空或填 `default` 表示跟随界面语言。

MQTT 相关选项（默认主题、是否启用同步、API 地址）会保存到本机 `localStorage`。

---

### 设备控制

设备控制分为三个阶段：**首次注册** → **设备列表** → **控制面板**。

#### 首次注册（无设备时）

[]

1. 填写 **设备名称**（必填），如「客厅主灯」。
2. 选择 **设备类型**：LED / 照明、继电器、舵机、传感器。
3. 可选填写 **MQTT 主题**；留空则使用偏好设置中的默认主题。
4. 可选填写 **备注**（元件型号、位置等）。
5. 点击 **注册并进入控制**。

注册成功后设备写入本机持久化存储（`localStorage`），并进入控制面板。

#### 设备列表（已有设备时）

[]

- 列表展示已注册设备：名称、类型、元件说明、MQTT 主题。
- **改名**： inline 编辑设备名称。
- **删除**：从列表移除（需确认）。
- 点击设备卡片或 **进入设备控制** 进入开关控制页。

#### 控制面板

[]

- 每个设备一张 **开关卡片**：左侧为状态与类型图标，右侧为开关按钮。
- 开启 MQTT 同步后，切换开关会向对应主题发布 `on` 或 `off`。
- 顶部显示 MQTT 订阅状态；底部 **实时消息** 区域可查看下发与 Broker 回传。
- **返回设备列表**：回到列表页进行改名、删除。
- **添加更多设备**：从模板批量添加 LED、继电器、舵机、传感器。

[]

**批量添加设备** 弹窗中可多选模板，系统自动生成不重复的设备名称。

---

## MQTT 连接说明

### 工作流程

```
应用启动 → 进入仪表盘 → 自动连接 ws://HOST:PORT/mqtt
         → 订阅默认主题 + 各设备独立主题
         → 用户切换开关 → 发布 on/off 到对应主题
         → Broker 回传消息 → 更新 UI 与消息日志
```

### 主题规则

- 设备注册时可指定 **MQTT 主题**；未指定则使用偏好设置中的 **默认 MQTT 主题**。
- 主题格式：字母数字及 `/`、`-`、`_`，如 `home/led`、`devices/living-room/light`。
- 须 **先订阅成功** 才能下发指令（与 HTML 版 Mosquitto 控制台行为一致）。

### 消息格式

| 方向 | 载荷 | 说明 |
|------|------|------|
| 下发 | `on` / `off` | 字符串，控制开关 |
| 上行 | `on` / `off` | 同步本地设备开关状态 |
| 上行 | JSON | 支持 `{"on": true}` 或 `{"led": true}` 等 |

### 可选 Python API

若部署了配套 FastAPI 服务（如 `text/Bass/main.py`），可在偏好设置中配置 API 基址，通过 **测试 API 下发** 调用：

```
POST {API_BASE}/send_command
```

日常设备控制推荐直接使用 WebSocket 直连 MQTT，无需后端。

---

## 打包发布

### 构建 Web 版

```bash
npm run build
npm run preview   # 本地预览 dist
```

### 构建 Electron 桌面版

```bash
npm run electron:build
```

产物位于 `release/` 目录。Windows 下可额外生成便携版：

```bash
npm run electron:portable
```

[]

打包后的应用无系统菜单栏，窗口图标使用 `src/assets/icon/logo.jpg`。

---

## 常见问题

### 连接状态一直显示「连接中」或「未连接」

1. 检查 `.env` 中 `VITE_MQTT_HOST`、`VITE_MQTT_WS_PORT` 是否正确。
2. 确认 Broker 已开启 WebSocket 监听（Mosquitto 需在 `8083` 等端口配置 `listener`）。
3. 检查防火墙与网络是否允许访问 Broker。
4. 在偏好设置中点击 **重新连接**，并确认已勾选 **启用 MQTT 订阅与下发**。

### 开关切换后设备无反应

1. 确认连接状态为 **已连接并订阅**。
2. 核对设备 MQTT 主题与硬件/固件订阅的主题一致。
3. 在 **实时消息** 日志中查看是否有 outbound 记录及 Broker 回显。
4. 硬件端是否监听同一 Broker 与主题。

### 设备列表丢失

设备数据保存在浏览器 `localStorage`（键名 `wot-device-registry`）。清除站点数据、换浏览器或重装系统会导致丢失。重要配置请自行备份。

### 开发端口被占用

Vite 固定使用 **5174** 端口（见 `vite.config.js`）。若冲突，请关闭占用该端口的进程或修改配置后同步更新 `electron/main.cjs` 中的加载地址。

### Electron 窗口空白

1. 先确认 `npm run dev` 能否在浏览器正常打开 `http://localhost:5174`。
2. 使用 `npm run electron:dev` 时，`wait-on` 会等待 Vite 就绪后再启动 Electron。
3. 生产环境需先执行 `npm run build` 再打包。

---

## 项目结构（简要）

```
App/
├── electron/          # Electron 主进程
├── src/
│   ├── views/         # 页面：首页、个人信息、偏好、设备控制
│   ├── components/    # UI 组件（侧边栏、设备卡片、MQTT 日志等）
│   ├── stores/        # Pinia 状态（设备、MQTT）
│   ├── services/      # MQTT 客户端
│   └── config/env.js  # 环境变量读取
├── .env.example       # 环境变量示例
└── package.json       # 脚本与依赖
```

---

## 快速上手 checklist

- [ ] 安装 Node.js 并执行 `npm install`
- [ ] 复制 `.env.example` 为 `.env` 并填写 MQTT 地址
- [ ] 运行 `npm run electron:dev` 打开桌面应用
- [ ] 在 **偏好设置** 中确认 MQTT 已连接并订阅
- [ ] 在 **设备控制** 中注册第一个设备并测试开关
- [ ] 在消息日志中确认 `on` / `off` 已下发

如有硬件联调需求，请确保 Mosquitto 与终端设备使用相同的 Broker 地址与主题配置。
# Bass
