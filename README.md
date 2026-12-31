# tgfrwe

The portfolio of Rudra Patel (vyeos): a pixel Ahmedabad, a few games, and a page for each of the desktop apps.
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
| `app/(home)/` | The home page and `/projects`, in pixels |
| `app/(apps)/projects/<app>/` | The pages of Hull, Leaf, Still and Reel. Each is a document of its own, with its own fonts and styles |
| `components/apps/` | What those pages are made of, and `shared/` for what they have in common |
| `components/apps/shared/apps.ts` | Version numbers and download sizes. An open page also asks GitHub for the newest |
| `public/projects/<app>/` | Their pictures and film |
| `lib/scene.ts` | The riverfront and the kite game, drawn on a small canvas |
| `lib/sprites.ts` | Icons and characters, drawn as text |
| `components/games/` | Snake, Pairs and Typing |
| `public/shots/` | Project screenshots, 1344 by 840 WebP |
| `public/resume.pdf` | The résumé |

`/hull`, `/leaf`, `/still` and `/reel` lead to the app pages.

## Pictures and film

| What | From | Licence |
| --- | --- | --- |
| Reel's film, *one day on Earth* | [Mixkit](https://mixkit.co/free-stock-video/) | [Stock Video Free License](https://mixkit.co/license/) |
| Hull's first wallpaper | [Alexander Kurilov](https://commons.wikimedia.org/wiki/File:Milky_Way_over_the_valley_of_Marukha_River,_Arkhyz,_Russi%D0%B0.jpg) | CC BY 4.0: the credit on the page must stay |
| Still's kingfisher | [Frank-2.0](https://commons.wikimedia.org/wiki/File:Eisvogel_kingfisher.jpg) | CC0 |
| Still's aurora clip | NASA | Public domain |
| The other photographs | Unsplash, by the people named on each page | CC0 |

Best scores, the theme and the sound setting stay in the visitor's browser.
