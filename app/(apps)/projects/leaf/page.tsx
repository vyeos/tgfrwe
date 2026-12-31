import { DownloadFacts, Download, Downloads, GitHubButton, Terminal } from "@/components/apps/shared/download";
import { Bars } from "@/components/apps/shared/bars";
import { Family } from "@/components/apps/shared/family";
import { Ask } from "@/components/apps/leaf/ask";
import { Back } from "@/components/apps/leaf/back";
import { Keyboard } from "@/components/apps/leaf/keyboard";
import { numberOf, type PageId } from "@/components/apps/leaf/pages";
import { Reader } from "@/components/apps/leaf/reader";
import { Snip } from "@/components/apps/leaf/snip";
import { Tones } from "@/components/apps/leaf/tones";
import { memory, opening } from "./measured";

function Sheet({ id, children, className = "" }: { id: PageId; children: React.ReactNode; className?: string }) {
  return (
    <section id={id} className={`sheet ${className}`}>
      <div className="sheet-in">{children}</div>
      <p className="folio">{numberOf(id)}</p>
    </section>
  );
}

function Plate({ name, alt, caption, eager = false }: { name: string; alt: string; caption: string; eager?: boolean }) {
  return (
    <figure className="plate">
      <img
        src={`/projects/leaf/shots/${name}.webp`}
        srcSet={`/projects/leaf/shots/${name}-1200.webp 1200w, /projects/leaf/shots/${name}.webp 2218w`}
        sizes="(min-width: 1100px) 80vw, 100vw"
        width={2218}
        height={1389}
        alt={alt}
        loading={eager ? "eager" : "lazy"}
      />
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

export default function Page() {
  return (
    <>
      <a className="skip" href="#pages">
        Skip to the page
      </a>
      <Reader>
        <div className="spread">
          <Sheet id="title" className="title-page">
            <img src="/projects/leaf/icon.webp" alt="" width={72} height={72} />
            <h1>Leaf</h1>
            <p className="subtitle">A calm, fast PDF reader for Windows, macOS and Linux</p>
            <hr />
            <div className="actions">
              <Download app="leaf" />
              <GitHubButton app="leaf" />
            </div>
            <DownloadFacts app="leaf" />
          </Sheet>
          <Sheet id="glance" className="glance">
            <img className="glance-photo" src="/projects/leaf/photos/falling.webp" srcSet="/projects/leaf/photos/falling-960.webp 960w, /projects/leaf/photos/falling.webp 1920w" sizes="(min-width: 1100px) 45vw, 100vw" width={1920} height={1280} alt="A single brown maple leaf in the air, in front of a dark wood" />
            <h2>Light enough to forget about</h2>
            <dl className="glance-facts">
              <div>
                <dt>0.4 s</dt>
                <dd>from the click to page one of a 500-page PDF</dd>
              </div>
              <div>
                <dt>56 MB</dt>
                <dd>of memory with that file open. Acrobat takes 799</dd>
              </div>
              <div>
                <dt>9 MB</dt>
                <dd>to download. No account, no adverts, nothing to subscribe to</dd>
              </div>
            </dl>
            <p className="aside">
              This site works the way Leaf does. Press <kbd>/</kbd> to find a word, <kbd>T</kbd> to change the paper, and use the islands below to turn pages.
            </p>
          </Sheet>
        </div>

        <Plate eager name="reading" alt="Leaf with a book about trees open as two pages side by side, a fir wood on the left and a road through an autumn forest on the right; thumbnails in the sidebar, three tabs above and three small islands of controls below" caption="Leaf 3 on Windows 11. The window is the document; everything else sits on three islands." />

        <div className="spread">
          <Sheet id="place">
            <h2>Finding your place</h2>
            <figure className="figure">
              <img src="/projects/leaf/shots/recent.webp" width={1560} height={1120} alt="Leaf’s first screen: Pick up where you left off, with the covers of seven books and the page each was left at" loading="lazy" />
            </figure>
            <h3>Closed it last week? Same page, same zoom.</h3>
            <p>Your last eight files wait by their covers, each with the page you were on.</p>
            <div className="pair">
              <div>
                <img className="crop" src="/projects/leaf/shots/tabs.webp" width={1130} height={560} alt="Three PDFs in tabs above the pages" loading="lazy" />
                <h3>A tab for every file</h3>
                <p>Drag one out of the window and it becomes a window of its own.</p>
              </div>
              <div>
                <Back />
                <h3>There and back</h3>
                <p>Follow a note or a link, then go back to the line you left. Try it.</p>
              </div>
            </div>
          </Sheet>
          <Sheet id="search">
            <h2>Every match, counted</h2>
            <p>
              Every match is marked on the page, on the scroll bar and under its thumbnail, so you see which chapter a word lives in. It works here too: try <Ask find="page">page</Ask>, <Ask find="Ctrl">Ctrl</Ask>{" "}
              or <Ask find="island">island</Ask> and look at both edges of the window.
            </p>
            <figure className="figure">
              <img src="/projects/leaf/shots/found.webp" width={928} height={1175} alt="Leaf’s find field over a page about the beech: 6 of 10, with the word marked in gold and small marks on the scroll bar" loading="lazy" />
              <figcaption>“Beech”, the sixth of ten. The gold marks on the right edge are the others.</figcaption>
            </figure>
          </Sheet>
        </div>

        <div className="spread">
          <Sheet id="tone">
            <h2>Paper in three tones</h2>
            <Tones />
            <p>
              One page, three ways. Pick a strip and this site changes too. The tone belongs to the pages and leaves the window alone, drawings and photos take it on as well, and what you print or copy keeps its own colours.
            </p>
          </Sheet>
          <Sheet id="area">
            <h2>Copy an area</h2>
            <p>
              <kbd>Ctrl Shift C</kbd>, then drag a box around a diagram, a table or an equation. Leaf copies it as a sharp image in the document’s own colours. Drag one here:
            </p>
            <Snip />
          </Sheet>
        </div>

        <Plate name="find" alt="Leaf with dark pages and the word leaf found 26 times: marked on the pages, counted under the thumbnails and marked along the scroll bar" caption="A dark page at night, with every “leaf” in the book marked down the right edge." />

        <div className="spread">
          <Sheet id="speed">
            <h2>How fast it opens</h2>
            <p className="lead">A 500-page PDF, from the click to its first page on the screen.</p>
            {opening.length > 0 && <Bars race title="Time to the first page" note="Shorter is better. Bars run in real time." unit="ms" rows={opening} />}
            <Bars title="Memory with the file open" note="Private memory, after 7 seconds" unit="MB" rows={memory} />
          </Sheet>
          <Sheet id="method">
            <h2>How it was measured</h2>
            <p>
              Each program opened the same 500-page file five times on one laptop: Ryzen AI 9 465, 32 GB of memory, Windows 11, a 120 Hz screen. The middle of the five counts. The clock starts when the program is launched with the
              file and stops when the page on screen has settled into its final picture. A first launch before the five warms the disk and is not counted. Memory is the private working set of all of a program’s processes, the
              middle of three.
            </p>
            <h3>Where Leaf loses</h3>
            <p>SumatraPDF needs 8 MB where Leaf needs 56, and it opens far more formats than PDF. If memory is all you care about, use SumatraPDF. It is very good.</p>
            <h3>What Leaf leaves out</h3>
            <p>Leaf reads. It does not sign, fill in forms, annotate or edit. Acrobat does all of that, and carries it whether you use it or not.</p>
            <p className="small">Opening times with Leaf 2.3.0, memory with Leaf 3.0.1. SumatraPDF 3.6.1, Adobe Acrobat 26.3, Ely PDF, Brave 159. December 2026, by Leaf’s author, so try it on your own machine.</p>
          </Sheet>
        </div>

        <div className="spread">
          <Sheet id="index">
            <h2>And the rest of it</h2>
            <div className="shelf">
              <figure className="s-menu">
                <img src="/projects/leaf/shots/menu.webp" width={530} height={492} alt="A menu with three page layouts and three reading tones, each a small picture" loading="lazy" />
                <figcaption>
                  <strong>Choose by picture</strong> Scrolling, one page or two, in any of the three tones.
                </figcaption>
              </figure>
              <figure className="s-outline">
                <img src="/projects/leaf/shots/outline.webp" width={378} height={1000} alt="The outline of a book with the current section marked in gold" loading="lazy" />
                <figcaption>
                  <strong>The outline follows you</strong> The section you are in stays marked.
                </figcaption>
              </figure>
              <figure className="s-settings">
                <img src="/projects/leaf/shots/settings.webp" width={1404} height={1084} alt="Leaf’s settings: background, accent, corners, controls, fonts and text size" loading="lazy" />
                <figcaption>
                  <strong>Make it yours</strong> Dark or light, any accent, your fonts, sharp or round.
                </figcaption>
              </figure>
            </div>
            <ul className="also">
              <li>Prints through your system’s own dialog, with a preview</li>
              <li>Says where a link leads before you click, and never lets one start a program</li>
              <li>Fills the screen and puts its controls away</li>
              <li>Tabs you are not reading give their memory back</li>
              <li>Updates when you click, not when it likes</li>
            </ul>
          </Sheet>
          <Sheet id="keys">
            <h2>Hands on the keys</h2>
            <p>Everything in Leaf has one. Point at an action, or press the keys yourself. On a Mac, Ctrl is Cmd.</p>
            <Keyboard />
          </Sheet>
        </div>

        <div className="spread">
          <Sheet id="download">
            <h2>Get Leaf</h2>
            <p>These links always give the newest release.</p>
            <Downloads app="leaf" />
            <img className="end-photo" src="/projects/leaf/photos/veins-960.webp" width={960} height={640} alt="Light through a green leaf, with every vein showing" loading="lazy" />
          </Sheet>
          <Sheet id="colophon">
            <h2>Colophon</h2>
            <h3>From a terminal</h3>
            <p>Run it again to update.</p>
            <Terminal app="leaf" />
            <h3>On a Mac, the first time</h3>
            <p>Leaf is not notarised by Apple, so macOS stops it once. Open System Settings, Privacy &amp; Security, and click Open Anyway. The terminal install skips this.</p>
            <h3>What it is made of</h3>
            <p>Leaf is written in Rust. It draws with GPUI, the library behind the Zed editor, and reads PDFs with PDFium, the engine in Chrome.</p>
            <p className="small">The book in the pictures is a sample made for this site. Its photographs are by Marko Blažević, Macie Jones, Alex Iby, Arno Smit, Maria Mekht, Aleksandra Boguslawska, Annie Spratt, Aaron Burden, Maximilian Wachter, Johannes Groll, Braxton Stuntz, Lance Asper, Joe Mania and Samuel Zeller, given to everyone (CC0) on Unsplash; the oak and the beech are from Thomé’s Flora of 1885.</p>
            <Family app="leaf" />
          </Sheet>
        </div>
      </Reader>
    </>
  );
}
