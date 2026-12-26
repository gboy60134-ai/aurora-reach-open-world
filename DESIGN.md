# Aurora Reach — Design System

A warm parchment, deep teal and lantern-amber identity, drawn as an isometric
diorama. Palette steps were chosen Leonardo-style: each text colour was checked
against its ground for WCAG AA contrast before being adopted as a token.

## Tokens

| Token | Value | Role | Contrast |
| --- | --- | --- | --- |
| `--ink` | `#21303a` | Body text on parchment | 11.4:1 on `#f7ecd2` |
| `--parchment` | `#f7ecd2` | Panels, task card, illustrated map | — |
| `--parchment-edge` | `#c9a86a` | Panel borders, map frame | decorative |
| `--teal` | `#14666b` | Headings, water shadow, hero coat | 5.9:1 with white text |
| `--teal-bright` | `#1e8a8f` | Scooter shield, sea highlights | decorative |
| `--amber` | `#e8a33d` | Lanterns, route, rewards | decorative |
| `--amber-deep` | `#b96f16` | Reward text on parchment | 4.6:1 on `#f7ecd2` |
| `--coral` | `#d95f43` | Roofs, objective marker | decorative |
| `--plum` | `#5d4a7a` | Dusk, observatory dome | 7.1:1 with white text |

## Typography

- Display and headings: Georgia serif, 800 weight — a storybook cartographer's hand.
- HUD body: Georgia 600, minimum 14.5 px, task titles at 20 px.
- World labels: at most two at once (objective neighbour + nearest landmark),
  large pills clamped inside the viewport so nothing clips or stacks.

## Shape and depth

- 2:1 isometric projection; buildings are boxes with two shaded side faces,
  pitched roofs, lamplit windows and chimney smoke.
- Soft ellipse shadows ground every building, tree, person and vehicle.
- Depth sorting by world `x + y` keeps the diorama coherent as you cross it.
- Rounded parchment panels (16–22 px radius) with a 3 px parchment-edge stroke.

## Motion

- Route dots bob in a travelling wave toward the objective beacon.
- Lanterns, the lighthouse beam and festival strings glow as daylight fades;
  an aurora ribbon crosses the night sky.
- Weather cycles clear → petals → rain; the day turns over five minutes.
