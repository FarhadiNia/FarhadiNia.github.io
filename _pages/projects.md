---
layout: page
title: Projects
permalink: /projects/
description: Research projects in optics and photonics.
nav: true
nav_order: 5
---

<div class="research-projects">
  {% assign projects = site.projects | sort: "importance" %}
  {% for project in projects %}
  <section class="research-project">
    {% if project.category %}<p class="project-category">{{ project.category }}</p>{% endif %}
    <h2><a href="{{ project.project_url | default: project.url | relative_url }}">{{ project.title }}</a></h2>
    <p class="project-description">{{ project.description }}</p>
    <div class="project-actions">
      <a href="{{ project.project_url | default: project.url | relative_url }}">View project <span aria-hidden="true">→</span></a>
      {% if project.github %}
      <a href="{{ project.github }}"><i class="fab fa-github" aria-hidden="true"></i> GitHub</a>
      {% endif %}
      {% if project.paper %}
      <a href="{{ project.paper }}">Publication</a>
      {% endif %}
    </div>
  </section>
  {% endfor %}
</div>
