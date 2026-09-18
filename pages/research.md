---
layout: page
title: Research
permalink: /research/
weight: 1
project_tags: [bug reports, bug localization, fault localization, bug characteristics, program analysis, program comprehension, mining software repositories, software metrics, fix patterns, patches, program repair, debugging, fix ingredients, code change actions, donor code, patch generation, code representations, patch assessment, bug classification, repository analysis, vulnerability repair, bug detection]
---

### **Research**


My research interests lie in the general area of software engineering, with particular emphasis on automated program repair. My work draws on data mining, program analysis, and fault localization and aims to improve the automated program repair agenda towards boosting its adaption by practitioners.
<br>

<!-- #### Research Interests:
* Automated Program Repair
* Automated Fault Localization
* Fix Pattern Mining
* Mining Software Repositories
* Machine Learning and Natural Language Processing for Software Engineering
* Empirical Software Engineering. -->

##### Research Group:

<div class="card border-primary mb-4 shadow-sm hover-effect">
  <div class="card-body text-center py-4">
    <h4 class="card-title text-primary" style="font-weight: 700;">APR-TSM Research Group</h4>
    <p class="card-text">Automated Program Repair and Tools for Software Maintenance</p>
    <a href="https://aprtsm.github.io/" target="_blank" class="btn btn-primary px-4 py-2">
       <i class="fas fa-external-link-alt mr-2"></i> Visit Research Group Site
    </a>
  </div>
</div>



##### Prospective Students:

<div class="card card-body">
	<div class="alert alert-danger text-left">
Are you a motivated student looking for <u>PhD / master thesis project</u> in 
software engineering and/or tools for software maintenance ? 
<a href="{{ '/' | relative_url }}">Contact me!</a>
</div>
	<div class="alert alert-danger text-left">
Are you a motivated student looking for <u>research experience</u> in 
software engineering and/or tools for software maintenance ? 
<a href="{{ '/' | relative_url }}">Contact me!</a>
</div>
	<h5 class="card-title">
		Keywords:
	</h5>
	<p class="card-text">
		{%- for tag in page.project_tags -%}
		<span class="badge badge-pill text-primary border border-primary ml-1">{{ tag }}</span>
		{%- endfor -%}
	</p>
</div>



