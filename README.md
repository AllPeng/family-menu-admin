# 家宴 Family Menu 管理后台

基于 Vue 3、TypeScript、Vite、Element Plus、Vue Router、Pinia 与 Axios 的管理端基础架构。管理页目前使用本地示例数据，不包含实际业务写入或后端接口。

## 启动

```sh
npm install
npm run dev
```

开发服务器默认地址为 Vite 输出的本地 URL。

## 生产构建

```sh
npm run build
npm run preview
```

## API 配置

复制 `.env.example` 为 `.env.local`，按环境设置 `VITE_API_BASE_URL`。Axios 实例位于 `src/utils/request.ts`，会在请求时从 Pinia 认证 store 读取 Token 并添加 Bearer Authorization 请求头。后端 API 尚未接入。
