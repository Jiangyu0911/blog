# frozen_string_literal: true
#
# 旧站（minima）的文章 URL 是 /:categories/:year/:month/:day/:title.html，
# 换成 Chirpy 后变成 /posts/:title/。这里为每篇旧文章生成一个跳转页，
# 保证老链接（以及外部引用）不会 404。

module Jekyll
  class LegacyRedirectPage < PageWithoutAFile
    def initialize(site, legacy_path, target_url)
      super(site, site.source, File.dirname(legacy_path), File.basename(legacy_path))
      self.data['permalink'] = legacy_path
      self.data['sitemap'] = false
      self.data['layout'] = nil
      absolute = "#{site.config['url']}#{target_url}"
      self.content = <<~HTML
        <!DOCTYPE html>
        <html lang="zh-CN">
        <head>
          <meta charset="utf-8">
          <title>页面已移动</title>
          <link rel="canonical" href="#{absolute}">
          <meta http-equiv="refresh" content="0; url=#{target_url}">
          <script>location.replace(#{target_url.to_json});</script>
        </head>
        <body>
          <p>页面已移动到 <a href="#{target_url}">#{target_url}</a>。</p>
        </body>
        </html>
      HTML
    end
  end

  class LegacyRedirectsGenerator < Generator
    safe true
    priority :low

    def generate(site)
      site.posts.docs.each do |post|
        categories = Array(post.data['categories']).map(&:to_s).reject(&:empty?)
        date = post.date
        legacy_path = "/#{categories.join('/')}/#{date.strftime('%Y/%m/%d')}/#{post.data['slug']}.html"
        legacy_path = legacy_path.gsub(%r{/+}, '/')

        next if legacy_path == post.url

        site.pages << LegacyRedirectPage.new(site, legacy_path, post.url)
      end
    end
  end
end
