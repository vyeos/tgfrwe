# tgfrwe

The portfolio of Rudra Patel (vyeos): one page, a pixel Ahmedabad, and a few games.
Built with Next.js, React and Tailwind CSS, and served as static files.

```sh
bun install
bun dev        # http://localhost:3000
bun run build
bun run lint
```

| Where | What |
| --- | --- |
| `data/site.ts` | All the words: projects, skills, education, links |
| `lib/scene.ts` | The riverfront and the kite game, drawn on a small canvas |
| `lib/sprites.ts` | Icons and characters, drawn as text |
| `components/games/` | Snake, Pairs and Typing |
| `public/shots/` | Project screenshots, 1344 by 840 WebP |
| `public/resume.pdf` | The résumé |

Best scores, the theme and the sound setting stay in the visitor's browser.
