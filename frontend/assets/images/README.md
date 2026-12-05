# Images

Every image is set in `frontend/assets/js/config/images.js`.

Already real (from `brand_assets/`):

| Key | File | What it shows |
|---|---|---|
| `meadow` | `blueprint-scene.svg` | Brand "blueprint lines" graphic: glass cards, indigo connectors, mint hub (expanding section) |
| `g1`–`g4` | `content/ai-team-*.jpg`, `content/workflow-infographic-*.jpg` | The AI-team and workflow infographics, light and dark (plans gallery) |
| `g5` | `blueprint-scene.svg` | Same blueprint graphic |
| logos | `brand/logo-fullcolor.png`, `brand/logo-reversed.png`, `brand/icon-*.png` | Nav, checkout, favicon |

Still placeholders (placehold.co in lilac/indigo). Drop the real photo in this folder and point the key at it:

| Key | Suggested file | Size | What it should show |
|---|---|---|---|
| `portrait` | `portrait.jpg` | 1600×1000 | A small-business owner at their desk, laptop open, calm light (no robots or glowing brains, per the guidelines) |
| `ritual1` | `process-audit.jpg` | 640×690 | An audit call between an owner and Asmionix |
| `ritual2` | `process-build.jpg` | 640×690 | A workflow map on a whiteboard or screen |
| `ritual3` | `process-launch.jpg` | 640×690 | A team training session |
| `ritual4` | `process-measure.jpg` | 640×690 | A results report on a laptop |
| `av1`–`av6` | `avatar-1.jpg` … | 96×96 | Real client photos or logos, to go with real quotes |

The agent container, task chips and icons are SVG drawn in `index.html` (they animate in pieces), so they need no image files.
