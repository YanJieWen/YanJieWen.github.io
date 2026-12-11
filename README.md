# 个人学术主页（灰色主题）

## 打开
直接双击 index.html 即可浏览，所有页面、样式与数据无需安装依赖。若需跨页面实时同步动态，推荐运行 start-preview.bat，然后访问 http://localhost:8766 。关闭命令窗口即可停止服务。需要 Node.js（现有电脑已安装）。

## 文件
- index.html：主页与录用轮播
- research.html：研究方向，支持锚点和关联论文跳转
- publications.html：检索、主题筛选、摘要展开
- teaching.html：教学与指导
- resources.html：资源外链
- contact.html：联系方式
- news.html：完整录用历史
- manage.html：新增、编辑、删除、导出录用动态
- data/news.js：录用记录，每条包含 id、date（YYYY-MM-DD）、title、venue、summary、url、demo
- data/publications.js：论文条目
- assets/css/style.css：响应式灰色主题
- assets/js/：交互代码
- assets/images/：原创 SVG 示意素材
- preview.cjs / start-preview.bat：仅本机可访问的预览服务

## 更新录用动态
1. 推荐在本地预览服务中打开 manage.html。
2. 添加真实日期、标题、期刊/会议，取消“演示数据”标记，保存。
3. 主页按日期倒序排序，每 6 秒轮播；支持上一条/下一条/暂停；鼠标悬停或键盘焦点进入时暂停。系统要求减少动画时默认不自动轮播。
4. 点击“导出 news.js”，用下载文件替换 data/news.js，保留同样文件名。
5. 浏览器保存优先于文件。若手动修改 data/news.js 后仍显示旧数据，可在开发者工具 Application > Local Storage 中删除 academic-homepage-news-v1，再刷新。无痕窗口也可以读取文件中的版本。
6. file:// 下浏览器可能隔离各页面的 localStorage；此时导出替换文件后刷新即可。推荐 localhost 预览以实时跨页同步。

## 个性化
搜索 HTML 中“您的姓名”“YOUR NAME”“待补充”进行替换。论文条目全部为示例，请填写真实资料。身份栏暂用对话中提供的中国民用航空飞行学院、空中交通管理学院信息，请核对后发布。研究介绍依据所讨论方向编写，不包含未经确认的头衔、荣誉或成果数量。

## 范围
这是本地多页面 HTML 项目，无服务器后台、无账号系统，不会自动查询期刊系统或邮箱中的录用结果。“动态”指从数据文件/本地存储加载、按日期排序、自动轮播及手动更新。公开托管前可不上传 manage.html；不要存储敏感信息。外部资源链接需要联网，其余内容可离线浏览。

## 设计参考
参考 https://minjiang.github.io/ 的学术信息组织方式，独立编写布局、文案和代码；未复制其个人信息、论文记录或肖像。

