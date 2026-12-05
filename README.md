# Action Abstraction

**Unsupervised Discovery of Kinematics-Regularized Action Abstractions for Robotic Manipulation**

Project website: https://xiaolanliu.github.io/Discovery-action-abstraction/

This repository contains the static paper website, selected manuscript figures, curated demonstration videos, aggregate task statistics, and recorded routing probabilities. It does not contain training or inference implementations, model checkpoints, the manuscript source, or the paper PDF. The Paper and Code resource buttons are intentionally disabled pending release.

## Page structure

- Full paper title, method introduction, and the manuscript's framework figure.
- Shared kinematic templates, joint skill-and-boundary inference, and causal expert execution.
- Main experimental focus: RoboDojo benchmark results, complete demonstrations, cross-task shared skills, temporal structure, recorded routing, and corpus coverage. The interactive explorer's default view is Skill 2.
- Expert prediction-error analysis and the RoboDojo memory/refinement ablation.
- Compact supporting RoboTwin and real-robot evaluations.

The 35-task / 3,500-demonstration explorer describes the RoboDojo training corpus; the reported benchmark evaluation covers 42 tasks. The figures and quantitative results follow the supplied manuscript. Qualitative recordings retain their original protocol and are not an estimate of overall success.

## Preview and publishing

The site is buildless. Serve this directory with a static HTTP server; video seeking requires byte-range support. GitHub Pages publishes the root of the `main` branch with Jekyll disabled by `.nojekyll`. All display resources use relative paths.

The page's presentation was informed by ACAP and Ocula; its implementation and research content are independent. Self-hosted Inter fonts are distributed under the license in `assets/fonts/OFL.txt`.
