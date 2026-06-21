# Web of Things 使用说明

基于 **Vue 3 + Vite + Tailwind CSS + Electron** 的物联网桌面控制台。通过 MQTT WebSocket 连接 Mosquitto Broker，订阅主题并下发控制指令，支持 LED 开关/调光、舵机四档与顺逆时针、温湿度等传感数据接收；设备列表与偏好设置保存在本机浏览器本地存储中。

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

启动后会打开无系统菜单栏的桌面窗口；开发模式下会自动打开开发者工具。首次进入为粉白可爱风格首页，点击 **进入仪表盘** 即可开始使用。

![启动后首页](src/assets/picture/首页.png)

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

启动后首先进入粉白可爱风格首页，展示应用标题、Logo、功能标签与 **进入仪表盘** 按钮。首页简要说明了 LED 调光、舵机四档、温湿度接收与多云端接入等核心能力。

![首页界面](src/assets/picture/首页.png)

点击 **进入仪表盘 →** 进入控制台；侧边栏底部 **返回首页** 可回到此页。

### 仪表盘布局

仪表盘左侧为固定 **OPTIONS** 侧边栏，包含「个人信息」「偏好设置」「设备控制」三个入口；右侧主区域随菜单切换显示对应页面。窄屏下侧边栏仅显示图标，宽屏显示完整文字。

![仪表盘布局（侧边栏 + 个人信息）](src/assets/picture/仪表板布局.png)

| 菜单 | 路由 | 功能 |
|------|------|------|
| 个人信息 | `/dashboard/profile` | 编辑昵称、邮箱、简介 |
| 偏好设置 | `/dashboard/preferences` | MQTT 连接、音量、语言等 |
| 设备控制 | `/dashboard/devices` | 注册与管理 IoT 设备、多模式控制 |

---

## 功能使用

### 个人信息

在 **个人信息** 页可查看与编辑用户资料。头像当前使用应用 Logo，可填写昵称、邮箱（选填）与简介，点击 **保存** 提交表单。

![个人信息页面](src/assets/picture/个人信息.png)

- 头像当前使用应用图标，后续可扩展为上传图片。
- 可填写 **昵称**、**邮箱**（选填）、**简介**。
- 界面采用柔和粉白 Gal 风格，与首页主题一致。

---

### 偏好设置

在 **偏好设置** 中配置 MQTT 连接与界面偏好。进入仪表盘后，若已勾选「启用 MQTT 订阅与下发」，应用会自动连接 Broker 并订阅相关主题。

![偏好设置 · MQTT 连接](src/assets/picture/偏好设置.png)

#### MQTT 连接

1. 查看当前 Broker 地址预览（如 `ws://117.72.154.85:8083/mqtt`）。
2. 设置 **默认 MQTT 主题**（如 `home/led`），修改后会自动重新连接。
3. 可选填写 **Python 后端 API** 地址，用于通过 HTTP 下发指令。
4. 勾选 **启用 MQTT 订阅与下发**：进入控制台后自动连接 Broker、订阅主题。
5. 查看 **连接状态**（如「已连接并订阅」）与 **已订阅主题** 列表。
6. 点击 **重新连接** 手动重连；**测试 API 下发** 可验证后端 `POST /send_command` 是否可用。
7. 底部 **MQTT 消息日志** 实时显示 Broker 收发的消息。

![MQTT 连接与消息日志](src/assets/picture/MQTT下发测试.png)

#### 其他偏好

- **音量**、**文字速度**：滑块调节。
- **语言**：中文 / English / 日本語 / Русский。
- **AI 输出语言**：留空或填 `default` 表示跟随界面语言。

MQTT 相关选项（默认主题、是否启用同步、API 地址）会保存到本机 `localStorage`。

---

### 设备控制

设备控制分为三个阶段：**首次注册** → **设备列表** → **控制面板**。

#### 首次注册（无设备时）

首次使用需在 **设备控制** 页完成注册：

1. 填写 **设备名称**（必填），如「客厅主灯」。
2. 选择 **设备类型**：LED、RGB、继电器、舵机、温湿度、蜂鸣器、风扇、电机等 14 种常见元件。
3. 选择 **云端接入方式**：MQTT 直连、阿里云 IoT、腾讯云 IoT、华为云、ThingsBoard、AWS IoT、自定义 HTTP 等。
4. 按类型填写专属配置：
   - **LED**：模式 1 开关（on/off）或模式 2 调光（滑条 0–100）
   - **舵机**：初始档位 1–4、顺时针 / 逆时针
   - **温湿度**：只读接收，等待 MQTT 上报 JSON
5. 点击 **注册并进入控制**。

注册成功后设备写入本机持久化存储（`localStorage`），并进入控制面板。

#### 设备列表（已有设备时）

设备列表展示已注册设备的名称、类型、元件说明与当前状态摘要（如 LED 开/关、舵机档位与方向、温湿度数值等）。

![设备列表](src/assets/picture/设备控制.png)

- **改名**：inline 编辑设备名称。
- **删除**：从列表移除（需确认）。
- 点击设备卡片或 **进入设备控制** 进入多模式控制页。

#### 控制面板

控制面板为每种设备提供对应的交互方式：

| 设备类型 | 控制方式 |
|----------|----------|
| LED（模式 1） | 开关按钮，下发 `on` / `off` |
| LED（模式 2） | 亮度滑条 0–100，下发 JSON `{"mode":"dimmer","brightness":N}` |
| 舵机 | 四档按钮 + 顺时针 / 逆时针，下发 `{"gear":N,"direction":"cw\|ccw"}` |
| 温湿度 | 只读显示温度、湿度，解析 `{"temperature":26.5,"humidity":58}` |
| 继电器 / 风扇 / 电机等 | 开关控制 |
| 其他传感器 | 显示对应遥测值（距离、土壤湿度、气体浓度等） |

![舵机控制与 MQTT 实时消息](src/assets/picture/多模式与下发测试.png)

- 顶部显示 MQTT 订阅状态；底部 **实时消息** 区域可查看下发与 Broker 回传。
- **返回设备列表**：回到列表页进行改名、删除。
- **添加更多设备**：从模板批量添加多种常见元器件。

**批量添加设备** 弹窗中可按分类多选模板（照明、开关、执行器、传感等），系统自动生成不重复的设备名称；批量添加默认使用 MQTT 直连，详细云端配置可在注册表单中设置。

---

## MQTT 连接说明

### 工作流程

```
应用启动 → 进入仪表盘 → 自动连接 ws://HOST:PORT/mqtt
         → 订阅默认主题 + 各设备独立主题
         → 用户操作设备 → 发布 on/off 或 JSON 到对应主题
         → Broker 回传消息 → 更新 UI 与消息日志
```

### 主题规则

- 设备注册时可指定 **MQTT 主题**（MQTT 直连模式）；未指定则使用偏好设置中的 **默认 MQTT 主题**。
- 主题格式：字母数字及 `/`、`-`、`_`，如 `home/led`、`devices/living-room/light`。
- 须 **先订阅成功** 才能下发指令。

### 消息格式

| 方向 | 载荷 | 说明 |
|------|------|------|
| 下发 | `on` / `off` | 字符串，开关类设备 |
| 下发 | `{"brightness":75}` | LED 调光模式 |
| 下发 | `{"gear":2,"direction":"cw"}` | 舵机档位与方向 |
| 上行 | `on` / `off` | 同步本地开关状态 |
| 上行 | `{"temperature":26.5,"humidity":58}` | 温湿度传感器 |
| 上行 | JSON | 支持 `{"on":true}`、`{"led":true}` 等 |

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

打包后的应用无系统菜单栏，窗口图标使用 `src/assets/icon/logo.jpg`，首页与控制台保持粉白可爱主题。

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
4. 确认硬件端监听同一 Broker 与主题。

### 温湿度一直显示 `--`

1. 确认传感器设备已注册且 MQTT 主题正确。
2. 硬件需按约定格式上报 JSON，例如 `{"temperature":26.5,"humidity":58}`。
3. 在消息日志中查看是否有对应主题的 inbound 消息。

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
├── electron/              # Electron 主进程
├── src/
│   ├── assets/picture/    # 文档截图（见 Readme 引用）
│   ├── views/             # 页面：首页、个人信息、偏好、设备控制
│   ├── components/        # UI 组件（侧边栏、设备卡片、MQTT 日志等）
│   ├── data/              # 设备目录、云端接入配置
│   ├── stores/            # Pinia 状态（设备、MQTT）
│   ├── services/          # MQTT 客户端
│   └── config/env.js      # 环境变量读取
├── .env.example           # 环境变量示例
└── package.json           # 脚本与依赖
```

---

## 截图索引
 
| 文件名 | 说明 |
|--------|------|
| [首页.png](src/assets/picture/首页.png) | 粉白可爱风格启动页 |
| [仪表板布局.png](src/assets/picture/仪表板布局.png) | 侧边栏 + 主内容区布局 |
| [个人信息.png](src/assets/picture/个人信息.png) | 用户资料编辑 |
| [偏好设置.png](src/assets/picture/偏好设置.png) | MQTT 连接与偏好配置 |
| [MQTT下发测试.png](src/assets/picture/MQTT下发测试.png) | 连接测试与消息日志 |
| [设备控制.png](src/assets/picture/设备控制.png) | 已注册设备列表 |
| [多模式与下发测试.png](src/assets/picture/多模式与下发测试.png) | 舵机多档控制与实时消息 |

---

## 快速上手 checklist

- [ ] 安装 Node.js 并执行 `npm install`
- [ ] 复制 `.env.example` 为 `.env` 并填写 MQTT 地址
- [ ] 运行 `npm run electron:dev` 打开桌面应用
- [ ] 在 **偏好设置** 中确认 MQTT 已连接并订阅
- [ ] 在 **设备控制** 中注册第一个设备并测试控制
- [ ] 在消息日志中确认指令已下发、传感数据已接收

如有硬件联调需求，请确保 Mosquitto 与终端设备使用相同的 Broker 地址与主题配置。
