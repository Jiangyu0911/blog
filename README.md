# BG6HMA 的博客

个人博客源码：<https://blog.bg6hma.top>

- 主题：[Jekyll Theme Chirpy](https://github.com/cotes2020/jekyll-theme-chirpy) v7.6.0
- 托管：GitHub Pages（Actions 构建）
- 域名：`blog.bg6hma.top`，DNS 托管在 Cloudflare

## 写文章

在 `_posts/` 下新建 `YYYY-MM-DD-标题.md`，头部 front matter：

```yaml
---
title: 标题
date: 2026-12-11 20:00:00 +0800
categories: [折腾]
tags: [标签1, 标签2]
---
```

正文用 Markdown。文末请保留 AI 生成声明（本站约定）：

```markdown
> 说明：本文由 AI 生成，经 Jiangyu 校对后发布。
```

## 部署

推送到 `main` 即触发 `.github/workflows/pages-deploy.yml` 构建发布，无需本地 Ruby 环境。

本地预览（需 Ruby）：`bundle install && bundle exec jekyll s`。

## 许可

文章内容 CC BY 4.0，代码部分 MIT。
