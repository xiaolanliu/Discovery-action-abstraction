# Action Abstraction

**Unsupervised Discovery of Kinematics-Regularized Action Abstractions for Robotic Manipulation**

Project website: https://xiaolanliu.github.io/Discovery-action-abstraction/

This repository contains the static paper website, selected manuscript figures, curated demonstration videos, aggregate task statistics, and recorded routing probabilities. It does not contain training or inference implementations, model checkpoints, the manuscript source, or the paper PDF. The Paper and Code resource buttons are intentionally disabled pending release.

## Page structure

- Full paper title, method introduction, and the manuscript's framework figure.
- Shared kinematic templates, joint skill-and-boundary inference, and causal expert execution.
- Main experimental focus: the RoboDojo interactive discovery explorer (default: Skill 2), followed by three complete demonstrations with synchronized skill timelines and the full corpus statistics.
- Expert prediction-error analysis connecting discovered skills to complementary action capabilities.
- Three real-robot recordings: a full-width towel sequence, followed by T-shirt and pants folding side by side. The supplied H.264 video streams are preserved in faststart MP4 containers.
- A default-visible RoboDojo closed-loop evaluation section after the real-robot recordings: three successful recorded episodes, clickable executed-expert sequences, and synchronized five-expert routing probabilities. The discovery tabs do not hide these recordings.
- A consolidated quantitative summary at the end, ordered RoboTwin, RoboDojo, and real-robot results. No standalone benchmark leaderboard or routing-ablation table is shown.

The 35-task / 3,500-demonstration explorer describes the RoboDojo training corpus; the reported benchmark evaluation covers 42 tasks. The figures and quantitative results follow the supplied manuscript. Qualitative recordings retain their original protocol and are not an estimate of overall success.

## Preview and publishing

The site is buildless. Serve this directory with a static HTTP server; video seeking requires byte-range support. GitHub Pages publishes the root of the `main` branch with Jekyll disabled by `.nojekyll`. All display resources use relative paths.

The page's presentation was informed by ACAP and Ocula; its implementation and research content are independent. Self-hosted Inter fonts are distributed under the license in `assets/fonts/OFL.txt`.
