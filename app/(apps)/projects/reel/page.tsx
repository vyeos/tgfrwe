import { Bars } from "@/components/apps/shared/bars";
import { Download, DownloadFacts, Downloads, GitHubButton, Terminal } from "@/components/apps/shared/download";
import { Home } from "@/components/apps/shared/home";
import { Family } from "@/components/apps/shared/family";
import { Player } from "@/components/apps/reel/player";
import { Strip } from "@/components/apps/reel/strip";
import { first, memory, processor } from "./measured";

const chapters = [
  { id: "watch", name: "Watch" },
  { id: "cut", name: "Cut" },
  { id: "frames", name: "Frame by frame" },
  { id: "speed", name: "Against VLC" },
  { id: "features", name: "Everything else" },
  { id: "download", name: "Get Reel" },
];

function Shot({ name, alt, sizes = "(min-width: 1000px) 70vw, 100vw" }: { name: string; alt: string; sizes?: string }) {
  return <img className="shot" src={`/projects/reel/shots/${name}.webp`} srcSet={`/projects/reel/shots/${name}-1100.webp 1100w, /projects/reel/shots/${name}.webp 2218w`} sizes={sizes} width={2218} height={1389} alt={alt} loading="lazy" />;
}

const features: [string, string][] = [
  ["Continue watching", "Longer files remember their place and wait on the first page with a picture. Home starts over."],
  ["Look before you jump", "Rest on the seek bar for a small picture of that moment."],
  ["Subtitles and sound tracks", "Choose among the file’s own, or drop an .srt on the window. S steps through them."],
  ["0.25× to 3×", "The [ and ] keys, or the menu."],
  ["Next in the folder", "N and P go through the videos beside this one."],
  ["Seek your way", "An arrow key goes 5, 10, 15 or 30 seconds, whichever you set."],
  ["Rotate and crop", "Fix a sideways phone video. Clips, trims and saved frames keep the change."],
  ["Volume you can read", "A number beside the slider, the mouse wheel, and M to mute."],
  ["The screen stays on", "While a video plays, and not once it is paused or over."],
  ["The system’s own decoder", "Media Foundation on Windows, AVFoundation on macOS, GStreamer on Linux, in hardware where there is any."],
  ["Your look", "Controls on islands, on one bar, or right on the picture. Dark or light, any accent, your fonts."],
];

export default function Page() {
  return (
    <>
      <a className="skip" href="#watch">
        Skip to the page
      </a>
      <header className="top">
        <Home />
        <a href="#top" className="brand">
          <img src="/projects/reel/icon.webp" alt="" width={30} height={30} /> Reel
        </a>
        <nav aria-label="Site">
          <a href="#speed">Speed</a>
          <a href="#features">Features</a>
          <a href="https://github.com/vyeos/reel">GitHub</a>
        </nav>
        <Download app="reel" small />
      </header>

      <main id="top">
        <section className="opening">
          <h1>A video player that can cut.</h1>
          <p>Play the file, mark the part you want, save it as a clip. Reel is small, fast and free, for Windows, macOS and Linux.</p>
          <div className="actions">
            <Download app="reel" />
            <GitHubButton app="reel" />
          </div>
          <DownloadFacts app="reel" />
        </section>

        <section id="watch" className="scene">
          <h2>Press play, and the player leaves</h2>
          <p className="say">The controls float on three small islands and go when the pointer rests. What stays is the video. This page does the same: press play below and take your hands away, or rest on the seek bar to see what is coming.</p>
          <Shot name="playing" alt="Reel paused on a red sunset behind palm trees: three islands of controls, a seek bar along the bottom, and over it a small picture of the northern lights that come later" />
        </section>

        <section id="cut" className="scene">
          <h2>In. Out. Save clip.</h2>
          <p className="say">
            Press <kbd>I</kbd> where it starts and <kbd>O</kbd> where it ends, or drag the marks on the seek bar. Then save that part as a new file, or trim the file down to it.
          </p>
          <Shot name="trim" alt="Reel over the northern lights with a clip marked on the seek bar, and an island with its start, length and end, exact or fast, trim file and save clip" />
          <div className="two">
            <div>
              <h3>Exact</h3>
              <p>Starts and ends on the very frames you marked, and keeps the rotation and crop you set. The clip is encoded anew as an MP4.</p>
            </div>
            <div>
              <h3>Fast</h3>
              <p>Copies the video as it is, without encoding, so nothing is lost. It starts on the nearest whole picture before your mark.</p>
            </div>
            <div>
              <h3>Safe</h3>
              <p>Every clip is opened again and checked before it gets its name. Trim a file and the original goes to the Recycle Bin or Trash.</p>
            </div>
          </div>
          <p className="try">The scissors below really cut: mark a piece of this day and save it.</p>
        </section>

        <section id="frames" className="scene">
          <h2>One frame at a time</h2>
          <p className="say">
            <kbd>.</kbd> and <kbd>,</kbd> step a single frame, and the clock counts them. Copy the one you want with <kbd>Ctrl C</kbd>, or save it as a PNG at the video’s own size with <kbd>Shift S</kbd>.
          </p>
          <Strip />
        </section>

        <section id="speed" className="scene">
          <h2>Against VLC</h2>
          <p className="say">VLC plays anything and has for twenty-five years. Here is where a small player wins, and where it does not.</p>
          <div className="panel charts">
            <Bars title="Memory, playing 4K at 60" note="Private memory" unit="MB" rows={memory.uhd} />
            <Bars title="Memory, playing 1080p at 30" unit="MB" rows={memory.hd} />
            <Bars race title="First picture, 4K" note="Shorter is better. Bars run in real time." unit="ms" rows={first.uhd} />
            <Bars race title="First picture, 1080p" unit="ms" rows={first.hd} />
            <Bars title="Processor, 4K at 60" note="Share of one core" unit="%" digits={1} rows={processor.uhd} />
            <Bars title="Processor, 1080p at 30" unit="%" digits={1} rows={processor.hd} />
          </div>
          <div className="two plain">
            <p>
              <strong>Reel needs about a quarter of the memory at 4K,</strong> because it holds a couple of frames at the size you see them: the one on screen and the next.
            </p>
            <p>
              <strong>VLC shows its first picture sooner</strong> and asks less of the processor. It also plays formats your system cannot, streams, discs and playlists. Reel plays what the system can decode.
            </p>
            <p className="fine">
              The same two files, three runs each, on one laptop with a Ryzen AI 9 465, 32 GB of memory and Windows 11, by Reel’s author. Reel 2.2.0 and VLC 3.0.24, December 2026. Reel 3 is out since and needs less memory; it has not been put through this test yet.
            </p>
          </div>
        </section>

        <section id="features" className="scene">
          <h2>Everything else</h2>
          <div className="rest">
            <dl className="panel">
              {features.map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
            <Shot name="speed" alt="Reel’s speed menu over a sailing boat under a low sun, from 0.25 to 3 times, with 1.5 chosen" sizes="(min-width: 1000px) 45vw, 100vw" />
          </div>
        </section>

        <section id="download" className="scene last">
          <h2>Get Reel</h2>
          <div className="get">
            <div className="panel">
              <p>Free and open source under the MIT licence. These links always give the newest release.</p>
              <Downloads app="reel" />
            </div>
            <div className="panel">
              <h3>From a terminal</h3>
              <p>Run it again to update.</p>
              <Terminal app="reel" />
              <h3>What it plays</h3>
              <p>Windows plays MP4, MKV, MOV, AVI and WMV at once; HEVC, VP9 and AV1 need their extensions from the Microsoft Store. macOS plays MP4, MOV and M4V. Linux plays what its GStreamer plug-ins do.</p>
              <h3>On a Mac, the first time</h3>
              <p>Reel is not notarised by Apple. Open System Settings, Privacy &amp; Security, and click Open Anyway. The terminal install skips this.</p>
            </div>
          </div>
          <p className="credit">
            The film behind this page is one day on Earth, from dawn to the northern lights, cut from free clips by <a href="https://mixkit.co/free-stock-video/">Mixkit</a>.
          </p>
          <Family app="reel" />
        </section>
      </main>
      <Player chapters={chapters} />
    </>
  );
}
