import { Bars } from "@/components/apps/shared/bars";
import { Download, DownloadFacts, Downloads, GitHubButton, Terminal } from "@/components/apps/shared/download";
import { Family } from "@/components/apps/shared/family";
import { Clip } from "@/components/apps/hull/clip";
import { photo } from "@/components/apps/hull/looks";
import { Desktop } from "@/components/apps/hull/shell";
import { Loupe, TextOf } from "@/components/apps/hull/tools";
import { Commands, Edges, Examples, Looks, SearchButton } from "@/components/apps/hull/tries";
import { downloads } from "./measured";

const Keys = ({ k }: { k: string[] }) => (
  <p className="caps">
    {k.map((x) => (
      <kbd key={x}>{x}</kbd>
    ))}
  </p>
);

function Chapter({ on, wide, children }: { on: string; wide?: boolean; children: React.ReactNode }) {
  return (
    <section className={wide ? "chapter wide" : "chapter"}>
      <img className="chapter-photo" src={photo(on)} srcSet={`${photo(on, true)} 960w, ${photo(on)} 1920w`} sizes="100vw" alt="" loading="lazy" />
      {children}
    </section>
  );
}

const Panel = ({ name, w, h, on, alt, children }: { name: string; w: number; h: number; on: string; alt: string; children: React.ReactNode }) => (
  <li className={`tool ${name}`}>
    <div className="tool-photo" style={{ backgroundImage: `url(${photo(on, true)})` }}>
      <img src={`/projects/hull/panels/${name}.webp`} width={w} height={h} alt={alt} loading="lazy" />
    </div>
    {children}
  </li>
);

const rest: [string, string][] = [
  ["Send a window away", "Win Ctrl 1 to 9 take the window in front to that desktop, and you with it."],
  ["Screenshots wait for you", "On a card under the bar for a few seconds. Draw on one, or drag it into any window."],
  ["Shelf", "Drag files onto the dock or the bar to hold them there, then drag them all out where you need them."],
  ["The live island", "A running timer, the next appointment, a sign-in code to copy, what is using your microphone."],
  ["Snap layouts", "Win Z, or drag a window to the top."],
  ["Coding agents", "The island says when Claude Code or Codex is done or waits for you."],
  ["Trackpad", "Three-finger tap for search, four for notifications, swipes for Task View and desktops."],
  ["Outside screens", "Their brightness too, over the cable."],
  ["Out of the way", "Hull hides behind games and films that fill the screen, with or without a border."],
];

export default function Page() {
  return (
    <>
      <a className="skip" href="#tour">
        Skip to the tour
      </a>
      <Desktop>
        <main>
          <section id="hull" className="hero">
            <h1>A new shell for Windows 11</h1>
            <div className="hero-side">
              <p>Hull puts a dock, a top bar, one search box and a control centre where the taskbar and Start used to be. You are looking at it: everything around this page works.</p>
              <div className="actions">
                <Download app="hull" />
                <GitHubButton app="hull" />
              </div>
              <DownloadFacts app="hull" />
            </div>
            <div className="grow">
              <Clip name="tour" w={1600} h={900} alt="A desktop under Hull: the search box, the control centre, notifications, Task View, Alt Tab and the dock moving round the screen" />
            </div>
          </section>

          <div id="tour" className="tour">
            <Chapter on="embers">
              <div className="chapter-words">
                <Keys k={["Win"]} />
                <h2>One box for everything</h2>
                <p>Apps, files on every disk, open windows, Windows’ own settings, sums, timers and Hull’s commands, in one list. It works on this page too.</p>
                <Examples />
                <SearchButton>
                  Open it here <kbd>Ctrl K</kbd>
                </SearchButton>
              </div>
              <Clip name="search" w={1280} h={800} alt="The search box unfolds, finds apps and commands for the letters re, then works out 19.99 times 12" />
            </Chapter>

            <Chapter on="blossom">
              <div className="chapter-words">
                <Keys k={["Win", "A"]} />
                <h2>A control centre you arrange</h2>
                <p>Wi-Fi and Bluetooth open their lists in place. Sound has a slider for every app and switches the output. Click the pencil and move the pieces, or drag one out onto the dock.</p>
              </div>
              <Clip name="control" w={1280} h={800} alt="The control centre opens, quiet and awake are switched on, the volume rises and the list of Wi-Fi networks unfolds" />
            </Chapter>

            <Chapter on="waves">
              <div className="chapter-words">
                <Keys k={["Win", "N"]} />
                <h2>Notifications that come and go</h2>
                <p>They slide out of the clock, wait behind the bell, and leave a dot on the app’s tile. Switch on do not disturb and they only wait.</p>
              </div>
              <Clip name="notes" w={1280} h={800} alt="A notification slides out of the clock and goes back, then the panel opens with three of them" />
            </Chapter>

            <Chapter on="firs" wide>
              <div className="chapter-words">
                <Keys k={["Win", "Tab"]} />
                <h2>Every window, live</h2>
                <p>All your windows as they are at this moment, with your virtual desktops above them.</p>
              </div>
              <Clip name="overview" w={1600} h={900} alt="Two windows spread into Task View with four windows and four desktops, and go back" />
            </Chapter>

            <Chapter on="lofoten" wide>
              <div className="chapter-words">
                <Keys k={["Alt", "Tab"]} />
                <h2>Go by picture, or by name</h2>
                <p>
                  Type to narrow it, <kbd>1</kbd> to <kbd>9</kbd> to go there, <kbd>Delete</kbd> to close one.
                </p>
              </div>
              <Clip name="alttab" w={1600} h={900} alt="Alt Tab steps through four live previews over a desktop with the northern lights" />
            </Chapter>
          </div>

          <section id="looks" className="looks-stage">
            <Looks />
          </section>

          <section className="win edges-win">
            <div>
              <h2>Any edge you like</h2>
              <p className="lead">Bottom, top, left or right. Floating islands or one bar. Always there, or hidden until you touch the edge. Move this page’s dock:</p>
              <Edges />
            </div>
            <Clip name="edges" w={1440} h={810} alt="The dock moves to the left, the right and the top of the screen, back to the foot, and its tiles grow under the pointer" />
          </section>

          <section id="tools" className="win">
            <h2>Small tools, close by</h2>
            <p className="lead">The ones you would install five programs for. The first two work here, so try them.</p>
            <ul className="bento">
              <li className="tool pick">
                <Loupe />
                <h3>Any colour on the screen</h3>
                <p>
                  <kbd>Win</kbd> <kbd>Shift</kbd> <kbd>C</kbd> and a click copies it, as hex, RGBA, OKLCH or HSL.
                </p>
              </li>
              <li className="tool read">
                <TextOf />
                <h3>Text out of pictures</h3>
                <p>Draw a box around it, in a photo, a film or a locked PDF. Windows’ own text recognition reads it, on your PC.</p>
              </li>
              <Panel name="clipboard" w={1640} h={1160} on="lofoten" alt="The clipboard history: copied texts, links, colours and a picture, with a preview beside the list">
                <h3>Everything you copied</h3>
                <p>
                  <kbd>Win</kbd> <kbd>V</kbd>. Texts and pictures, searchable and saved encrypted. What password managers mark private is skipped.
                </p>
              </Panel>
              <Panel name="calendar" w={588} h={720} on="dunes" alt="A calendar of December 2026 with a design review today">
                <h3>A calendar under the clock</h3>
                <p>Your days and appointments, to add and change in place.</p>
              </Panel>
              <Panel name="todo" w={680} h={532} on="blossom2" alt="A short to-do list with one thing done">
                <h3>To-dos</h3>
                <p>Type “+ call Ana tomorrow 15:00” in the search and it is on the list.</p>
              </Panel>
              <Panel name="load" w={680} h={524} on="arches" alt="Processor, memory, network and disk use with small graphs">
                <h3>How busy the PC is</h3>
                <p>On the bar, on the dock or here. Something stuck? Force it to quit from the search.</p>
              </Panel>
              <Panel name="weather" w={680} h={652} on="snow" alt="Six days of weather">
                <h3>Weather</h3>
                <p>For a town you name. Until you do, nobody is asked.</p>
              </Panel>
            </ul>
            <dl className="rest">
              {rest.map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section className="win">
            <div className="split">
              <div>
                <h2>Or say it in a terminal</h2>
                <p className="lead">
                  <code>hull</code> does what the shell does, for scripts and agents. Every setting lives in one text file that applies as you save it, so your desktop can live with your dotfiles.
                </p>
              </div>
              <Commands />
            </div>
          </section>

          <section id="numbers" className="win">
            <h2>One program of seven megabytes</h2>
            <p className="lead">No Electron, no web view, no account, no telemetry. Hull is Rust, and draws only when something changes.</p>
            <div className="split numbers">
              <Bars title="Size of the download" note="Other ways to replace the taskbar" unit="MB" digits={1} rows={downloads} />
              <dl className="stats">
                <div>
                  <dt>Memory it keeps for itself</dt>
                  <dd>59 MB</dd>
                </div>
                <div>
                  <dt>On disk</dt>
                  <dd>6.8 MB</dd>
                </div>
                <div>
                  <dt>Colours, fonts and settings</dt>
                  <dd>1 file</dd>
                </div>
              </dl>
            </div>
            <div className="split honest">
              <p>
                <strong>Hull does not make Windows lighter.</strong> Explorer keeps running out of sight, because Store apps need it, so Hull’s memory comes on top. What you get for it is a desktop that answers at once.
              </p>
              <p className="quiet">
                Downloads: the newest Windows x64 installers on GitHub on 31 December 2026, Hull 3.1.0, YASB 2.1.0 and Seelen UI 2.9.0. They do different things, and both others do some that Hull does not. Memory: private working set of Hull 3.0.1 after three hours of
                ordinary use, its guard included. Hull has not been timed against Windows’ own Start.
              </p>
            </div>
          </section>

          <section id="install" className="win">
            <div className="split top">
              <div>
                <h2>Try it, leave when you like</h2>
                <p className="lead">Quit Hull and the taskbar, Start and everything else is back as it was. A small guard brings them back even if Hull crashes.</p>
                <Downloads app="hull" />
              </div>
              <div>
                <h3>If Windows says it “protected your PC”</h3>
                <p>
                  Hull is not code-signed yet. Choose <b>More info</b>, then <b>Run anyway</b>. Every release is built from its tag by a public workflow and lists its checksums.
                </p>
                <h3>From a terminal</h3>
                <Terminal app="hull" />
                <h3>To leave</h3>
                <p>
                  Right-click the start button and choose Quit Hull, or run <code>hull stop</code>. If anything ever stays hidden, <code>hull --restore</code> brings it back.
                </p>
                <h3>Know this first</h3>
                <p>Windows 11 on an x64 PC only. Hull is made and used daily on one laptop; nobody has tried it on a second screen yet. Programs that also replace the taskbar will fight with it, so use one at a time.</p>
              </div>
            </div>
          </section>
          <div className="win foot-win">
            <Family app="hull" />
            <p className="quiet">
              The films and pictures of Hull are its own drawing, with sample data, over photographs. The night sky is{" "}
              <a href="https://commons.wikimedia.org/wiki/File:Milky_Way_over_the_valley_of_Marukha_River,_Arkhyz,_Russi%D0%B0.jpg">Milky Way over the valley of Marukha River</a> by Alexander Kurilov, <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>, cropped and with a little more
              contrast. The others are by Braxton Stuntz, Tim Marshall, Christian Seeling, Simon Launay, Rubén Bagüés, Annie Spratt, Alan Labisch, Carmine De Fazio, Samuel Zeller, Dmitrii Bogdanov, Arno Smit, Lance Asper and Johannes Groll, who gave them to everyone (CC0) on Unsplash. Hull itself is MIT licensed.
            </p>
          </div>
        </main>
      </Desktop>
    </>
  );
}
