# GitHub Pages 部署指南 | GitHub Pages Deployment Guide

本项目为纯前端静态站点，已适配 GitHub Pages。按以下步骤即可发布到线上：

## 一、准备文件

确保以下文件都在根目录：
- `index.html`（主页面）
- `app.js`（核心逻辑）
- `.nojekyll`（禁止Jekyll处理）
- `README.md`（说明文档）

## 二、创建仓库并上传

### 方法A：GitHub 网页上传（简单）

1. 打开 https://github.com/new 创建新仓库
   - 仓库名：如 `class-management-system`
   - 选择 Public（公开）或 Private（私有）
   - 不要勾选 "Initialize this repository with a README"

2. 上传文件：
   - 点击 "uploading an existing file"
   - 将 `C:\Users\User\老师记录缺课补课` 文件夹内的所有文件拖拽上传
   - 点击 "Commit changes"

### 方法B：命令行上传（进阶）

```bash
cd "C:\Users\User\老师记录缺课补课"
git init
git add .
git commit -m "Initial commit: Class Management System"
git branch -M main
git remote add origin https://github.com/<你的用户名>/<仓库名>.git
git push -u origin main
```

## 三、开启 GitHub Pages

1. 进入仓库页面，点击 **Settings**（设置）
2. 左侧菜单找到 **Pages**（页面）
3. 在 **Source** 部分：
   - Branch: 选择 `main`
   - Folder: 选择 `/(root)`
4. 点击 **Save**（保存）
5. 等待 1-2 分钟，GitHub 会生成访问地址

## 四、访问地址

部署完成后，你的系统地址将是：
```
https://<你的用户名>.github.io/<仓库名>/
```

例如：
```
https://username.github.io/class-management-system/
```

## 五、数据持久化说明

### ⚠️ 重要提示

**数据存储方式：**
- 本系统使用浏览器的 `localStorage` 存储数据
- 数据保存在每个用户的浏览器本地
- **不会跨设备同步**

**数据保留方案：**

1. **定期导出备份**（推荐）：
   - 在系统中点击"导出数据"按钮
   - 保存 JSON 文件到安全位置（电脑、云盘等）
   - 建议每周或每月备份一次

2. **数据恢复**：
   - 点击"导入数据"按钮
   - 选择之前导出的备份文件即可恢复

3. **多设备使用**：
   - 在不同设备上使用"导入数据"功能
   - 导入相同的备份文件即可同步数据

### 📋 最佳实践

- ✅ 定期导出备份（建议每周一次）
- ✅ 将备份文件保存到云盘（Google Drive、OneDrive、百度网盘等）
- ✅ 重要数据建议导出多个备份
- ✅ 更换设备时记得导入备份

## 六、更新系统

如果需要更新代码：

### 方法A：网页更新
1. 在 GitHub 仓库页面点击文件
2. 点击编辑（铅笔图标）
3. 修改后点击 "Commit changes"

### 方法B：命令行更新
```bash
cd "C:\Users\User\老师记录缺课补课"
git add .
git commit -m "Update system"
git push
```

更新后，GitHub Pages 会自动重新部署（通常需要几分钟）。

## 七、常见问题

### Q: 页面显示 404？
A: 检查：
- 仓库是否为 Public，或已开启 Pages
- `.nojekyll` 文件是否存在
- 文件是否在仓库根目录

### Q: 数据丢失了怎么办？
A: 
- 如果之前有导出备份，使用"导入数据"恢复
- 浏览器数据未清除的情况下，数据仍在 localStorage 中
- 建议定期备份，避免数据丢失

### Q: 可以多人同时使用吗？
A: 
- 可以，但每个用户的数据是独立的（存储在各自的浏览器中）
- 如需共享数据，可以：
  1. 导出数据后分享给其他人
  2. 其他人导入相同的备份文件

### Q: 如何清除浏览器数据？
A: 
- Chrome: 设置 → 隐私和安全 → 清除浏览数据
- 清除前请先导出备份！

## 八、技术支持

如有问题，请检查：
1. 浏览器控制台（F12）是否有错误
2. 网络连接是否正常
3. 文件是否完整上传到 GitHub

---

**部署成功后，你的系统就可以在任何地方通过浏览器访问了！** 🎉

