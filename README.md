# BiliQuickBlock · B 站评论头像右键拉黑

在 Microsoft Edge 的 B 站网页上，右键点击主评论或楼中楼回复的头像，核对菜单里的昵称，再点 **加入黑名单**。不用把鼠标移到评论最右侧找三个点。

> [!WARNING]
> 点击 **加入黑名单** 会直接执行拉黑，扩展会自动确认 B 站的拉黑提示。按 B 站的提示，拉黑会同时解除关注和对该用户的合集订阅。只右键打开菜单不会拉黑任何人，按 Esc 或点击空白处即可取消。

**[下载扩展 ZIP](https://github.com/spring-phy99/BiliQuickBlock/releases/latest/download/BiliQuickBlock.zip)** · [版本记录](https://github.com/spring-phy99/BiliQuickBlock/releases) · [隐私说明](PRIVACY.md)

## 在 Edge 中安装

1. 下载上方的 ZIP，解压到一个可以长期保留的文件夹。
2. 在 Edge 地址栏输入 `edge://extensions/`，打开「开发人员模式」。
3. 点击「加载解压缩的扩展」，选择包含 `manifest.json` 和 `block.js` 的文件夹。选择窗口可能只显示子文件夹，看起来为空时也可以直接点「选择文件夹」。
4. 刷新已打开的 B 站页面，登录后即可使用。

更新时，将新版 ZIP 解压到原文件夹并替换这两个文件，在扩展管理页点击「重新加载」，然后刷新 B 站页面。

## 使用

| 操作 | 效果 |
| --- | --- |
| 右键点击评论头像 | 在鼠标旁显示「加入黑名单」和作者昵称 |
| 按住 Shift 右键点击头像 | 打开浏览器原有的右键菜单 |
| 左键点击头像 | 打开该用户的个人空间 |
| 悬停在头像上 | 不显示悬浮资料卡 |
| 悬停在昵称上 | 保留 B 站的资料卡 |

扩展使用 B 站网页自带的拉黑操作，结果以 B 站反馈为准。若评论已被替换，或无法核对头像和作者的 UID，扩展会停止操作。B 站改版、菜单文案变化或其他插件修改评论区时，快捷菜单可能不出现，或仍需在原生弹窗中确认。

## 源码与反馈

扩展仅包含 [manifest.json](manifest.json) 和 [block.js](block.js)，没有后台服务或构建步骤。可以直接在 Edge 中加载仓库根目录。

遇到问题可在 [Issues](https://github.com/spring-phy99/BiliQuickBlock/issues) 说明 Edge 版本、页面类型以及问题出现在主评论还是楼中楼。请遮挡截图中的个人信息，勿提交 Cookie 或登录凭据。

本项目为第三方扩展，与哔哩哔哩及微软无隶属关系。采用 [MIT 许可证](LICENSE)。
