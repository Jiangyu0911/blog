---
layout: page
title: 分类
permalink: /categories/
---

<p class="page-intro">共 {{ site.categories.size }} 个分类，{{ site.posts.size }} 篇文章。</p>

{% assign cats = site.categories | sort %}
{% for cat in cats %}
<h2 id="{{ cat[0] }}" class="cat-heading">{{ cat[0] }} <span class="cat-count">{{ cat[1].size }}</span></h2>
<ul class="cat-list">
  {% for post in cat[1] %}
  <li>
    <span class="cat-date">{{ post.date | date: "%Y-%m-%d" }}</span>
    <a href="{{ post.url | relative_url }}">{{ post.title }}</a>
  </li>
  {% endfor %}
</ul>
{% endfor %}
