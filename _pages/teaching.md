---
layout: page
permalink: /teaching/
title: Teaching
description: Technical and vocational education in electronics and electrotechnics.
nav: true
nav_order: 4
courses:
  - grade: 10
    title: Basic technical knowledge
    major: Electronics
    image: Course-1.jpg
  - grade: 10
    title: Basic technical knowledge
    major: Electrotechnics
    image: Course-2.jpg
  - grade: 10
    title: Introduction to electrical and electronic components
    major: Electronics
    image: Course-5.jpg
  - grade: 10
    title: Printed circuit board design and fabrication
    major: Electronics
    image: Course-6.jpg
  - grade: 10
    title: Physics
    major: All majors
    image: Course-8.jpg
  - grade: 10
    title: Workplace requirements
    major: All majors
    image: Course-9.jpg
  - grade: 11
    title: Assembly and disassembly of SMD components and documentation
    major: Electronics
    image: Course-7.jpg
  - grade: 11
    title: Design and installation of protective systems and smart buildings
    major: Electrotechnics
    image: Course-10.jpg
  - grade: 11
    title: Thinking and Media Literacy
    major: General studies
    image: Course-11.jpg
  - grade: 12
    title: Advanced technical knowledge
    major: Electronics
    image: Course-3.jpg
  - grade: 12
    title: Advanced technical knowledge
    major: Electrotechnics
    image: Course-4.jpg
---

I teach technical courses at a vocational school for students specializing in electronics and electrotechnics. My courses span grades 10 through 12, from foundational electrical and electronic concepts to specialized technical skills and practical applications.

{% assign grades = page.courses | group_by: "grade" | sort: "name" %}
<div class="teaching-courses">
{% for grade in grades %}
  <section class="teaching-grade">
    <h2>Grade {{ grade.name }}</h2>
    <div class="course-grid">
    {% for course in grade.items %}
      <figure class="course">
        <img src="{{ '/assets/img/' | append: course.image | relative_url }}" alt="{{ course.title | escape }} — {{ course.major | escape }}" loading="lazy">
        <figcaption>
          <strong>{{ course.title }}</strong>
          <span>{{ course.major }}</span>
        </figcaption>
      </figure>
    {% endfor %}
    </div>
  </section>
{% endfor %}
</div>
