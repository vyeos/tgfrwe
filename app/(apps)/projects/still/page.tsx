import { Bars } from "@/components/apps/shared/bars";
import { Download, DownloadFacts, Downloads, GitHubButton, Terminal } from "@/components/apps/shared/download";
import { Home } from "@/components/apps/shared/home";
import { Family } from "@/components/apps/shared/family";
import { Bench } from "@/components/apps/still/bench";
import { Dive } from "@/components/apps/still/dive";
import { thanks } from "@/components/apps/still/photos";
import { Roll } from "@/components/apps/still/roll";
import { Scale } from "@/components/apps/still/scale";
import { Viewer } from "@/components/apps/still/viewer";
import { memoryBig, memorySmall, openingBig, openingSmall } from "./measured";

function Shot({ name, alt }: { name: string; alt: string }) {
  return <img src={`/projects/still/shots/${name}.webp`} srcSet={`/projects/still/shots/${name}-1100.webp 1100w, /projects/still/shots/${name}.webp 2218w`} sizes="(min-width: 1000px) 66vw, 100vw" width={2218} height={1469} alt={alt} loading="lazy" />;
}

const features: [string, string][] = [
  ["Copy, paste and print", "Ctrl C copies the picture as you see it, Ctrl V opens a copied one, Ctrl P prints it on one page."],
  ["Delete, and take it back", "Delete moves the file to the Recycle Bin or Trash and shows the next. Ctrl Z brings it back."],
  ["Files that come and go", "A picture added to the folder, renamed or removed while Still is open is noticed at once."],
  ["Lets go of memory", "Leave it alone after editing a 50-megapixel photo and it settles at 48 MB."],
  ["Updates itself, when you say so", "It looks for a new release and installs it when you click Update. You can turn that off."],
];

export default function Page() {
  return (
    <>
      <a className="skip" href="#main">
        Skip to the page
      </a>
      <header className="top">
        <Home />
        <a href="#main" className="brand">
          <img src="/projects/still/icon.webp" alt="" width={30} height={30} /> Still
        </a>
        <nav aria-label="Site">
          <a href="#speed">Speed</a>
          <a href="#features">Features</a>
          <a href="https://github.com/vyeos/still">GitHub</a>
        </nav>
        <Download app="still" small />
      </header>

      <main id="main">
        <section className="hero">
          <Viewer>
            <h1>Look at the picture.</h1>
            <p>Still is a small, fast image viewer for Windows, macOS and Linux. It opens the photo, steps through the folder, rotates and crops.</p>
            <div className="actions">
              <Download app="still" />
              <GitHubButton app="still" />
            </div>
            <DownloadFacts app="still" />
          </Viewer>
        </section>

        <p className="placard try">
          <strong>That toolbar works</strong>
          Rotate the bird, crop it, undo. Pinch or hold Ctrl with the wheel to zoom, then drag. Open or drop in a photo of your own if you like: it stays in your browser and goes nowhere.
        </p>

        <Roll>
          <h2>Open one photo. The whole folder is there.</h2>
          <p>
            <kbd>←</kbd> <kbd>→</kbd> step through it here too. The pictures on either side are already loaded, and <kbd>I</kbd> tells you when it was taken, with which camera, and how.
          </p>
        </Roll>

        <section className="table">
          <h2>Then do the small thing you came to do.</h2>
          <p className="table-lead">Turn it, trim it, send it on. These all work, so try them.</p>
          <Bench />
        </section>

        <Dive />

        <section className="exhibit">
          <Shot name="crop" alt="Still 3 cropping a photo of a mountain lake to 16 to 9: white corners around the cut, and below it the ratios, the size in pixels, Cancel and Apply" />
          <div className="placard">
            <strong>All of it, in one quiet window</strong>
            <p>The photo in the middle, two small islands of buttons under it, and the file’s name in the corner. Dark or light, in any accent colour, with round corners or sharp ones.</p>
            <p>
              Every action has a key. Press <kbd>?</kbd> to see them all.
            </p>
          </div>
        </section>

        <section id="speed" className="speed">
          <h2>Fifty megapixels, 58 megabytes</h2>
          <Scale width={8660} height={5773} />
          {openingBig.length > 0 && (
            <div className="charts">
              <Bars race title="Opening 50 megapixels" note="Shorter is better. Bars run in real time." unit="ms" rows={openingBig} />
              <Bars race title="Opening 8.6 megapixels" note="From launch to the picture on screen" unit="ms" rows={openingSmall} />
            </div>
          )}
          <div className="charts">
            <Bars title="Memory with a 50-megapixel photo" note="Private memory, after 7 seconds" unit="MB" rows={memoryBig} />
            <Bars title="Memory with an 8.6-megapixel photo" note="3600 × 2400" unit="MB" rows={memorySmall} />
          </div>
          <div className="method">
            <p>
              On an ordinary photo IrfanView is the lighter program and the quicker one, and it does a hundred things Still does not: batch conversion, effects, scanning, plug-ins. Still’s advantage is that the size of the photo stops mattering: 56 MB
              for a small one, 58 MB for a huge one.
            </p>
            <p>
              Measured on one laptop with a Ryzen AI 9 465, 32 GB of memory and Windows 11, by Still’s author. Opening is timed from the launch to the finished picture on a 120 Hz screen, the middle of five runs after a warm-up. Memory is the private working set of all of a program’s processes, the middle of three. Opening times with Still 2.2.0, memory with Still 3.0.1. IrfanView 4.76, Windows Photos 2026. December 2026.
            </p>
          </div>
        </section>

        <section id="features" className="features">
          <h2>And the rest of it</h2>
          <dl>
            {features.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section id="download" className="get">
          <div>
            <h2>Take Still home</h2>
            <p>Free, open source under the MIT licence, no account. These links always give the newest release.</p>
            <Downloads app="still" />
          </div>
          <div>
            <h3>From a terminal</h3>
            <p>Run it again to update.</p>
            <Terminal app="still" />
            <h3>On a Mac, the first time</h3>
            <p>Still is not notarised by Apple, so macOS stops it once. Open System Settings, Privacy &amp; Security, and click Open Anyway. The terminal install skips this.</p>
            <h3>How finished it is</h3>
            <p>Windows is where Still is made and used daily. The macOS and Linux builds are tested by machine and have seen less real use, so tell me what breaks.</p>
          </div>
        </section>
      </main>
      <p className="credit">
        The kingfisher was photographed by Frank-2.0, who <a href="https://commons.wikimedia.org/wiki/File:Eisvogel_kingfisher.jpg">gave the picture to everyone</a> (CC0). The other photos are by {thanks.slice(0, -1).join(", ")} and {thanks.at(-1)}, who did the same on{" "}
        <a href="https://commons.wikimedia.org/wiki/Category:Images_from_Unsplash">Unsplash</a>. The aurora was filmed by NASA from the space station.
      </p>
      <Family app="still" />
    </>
  );
}
