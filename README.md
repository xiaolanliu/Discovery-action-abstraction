# Action Abstraction

Project website: **https://xiaolanliu.github.io/Discovery-action-abstraction/**

A research presentation of temporally extended action abstractions and shared bimanual motion structure across manipulation tasks.

This repository contains the static project website, curated demonstration videos, figures, aggregate task statistics, and recorded routing probabilities. Training and inference implementations, model weights, raw robot datasets, and local monitoring services are not included.

## Website contents

- Three complete demonstrations with synchronized, seekable skill timelines.
- A shared-skill gallery, with Skill 2 selected by default, and learned geometric templates.
- Six complete held-out demonstrations with original temporal boundaries and camera selection.
- Three recorded successful closed-loop simulation episodes and their actual routing probabilities.
- A real-world towel-manipulation figure; its example-specific skill IDs are distinguished from those of the simulation model.
- The complete task–skill frame-fraction matrix for 35 tasks and 3,500 demonstrations.

The featured demonstrations are qualitative examples. They do not replace corpus-level or closed-loop evaluation. Skill names describe observed motion statistics and are not predefined semantic training labels.

## Local preview

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open `http://127.0.0.1:8000/`. The site is buildless and has no package dependencies. All paths are relative so the page works at a GitHub Pages project URL.

## Publishing

GitHub Pages serves the root of the `main` branch. `.nojekyll` disables Jekyll processing. No application server or access to the original data directories is required.

The page structure was informed by the ACAP project presentation, with original implementation and our own research materials.
