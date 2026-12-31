"use client";

import { useState } from "react";
import { apps, latest, megabytes, repo, terminal, type AppId } from "./apps";
import { GitHubMark, Icon } from "./icon";
import { useRelease } from "./use-release";
import { useSystem } from "./use-system";

const systems = { windows: "Windows", mac: "macOS", linux: "Linux" };

/** The one button: the newest release for the visitor's system. */
export function Download({ app, small = false }: { app: AppId; small?: boolean }) {
  const system = useSystem();
  const { sizes } = useRelease(app);
  const { name, files } = apps[app];
  if (system === "phone") {
    return (
      <a className="btn btn-main" href="#download">
        <Icon name="update" /> {small ? "Get it" : `Get ${name} for your computer`}
      </a>
    );
  }
  const file = files.find((f) => f.system === system) ?? files[0];
  return (
    <a className="btn btn-main" href={latest(app, file.name)} title={`${file.name}, ${megabytes(sizes[file.name] ?? file.size)}`}>
      <Icon name="update" /> {small ? "Download" : `Download for ${app === "hull" ? "Windows 11" : systems[file.system]}`}
    </a>
  );
}

/** Version, size and what it costs, under the button. */
export function DownloadFacts({ app }: { app: AppId }) {
  const system = useSystem();
  const { version, sizes } = useRelease(app);
  const file = apps[app].files.find((f) => f.system === system) ?? apps[app].files[0];
  return (
    <p className="facts">
      <span>Version {version}</span>
      <span>{megabytes(sizes[file.name] ?? file.size)}</span>
      <span>Free</span>
    </p>
  );
}

export function GitHubButton({ app, children = "Source on GitHub" }: { app: AppId; children?: React.ReactNode }) {
  return (
    <a className="btn" href={repo(app)}>
      <GitHubMark /> {children}
    </a>
  );
}

/** Every file of the newest release. */
export function Downloads({ app }: { app: AppId }) {
  const { version, sizes } = useRelease(app);
  const system = useSystem();
  return (
    <div className="downloads">
      <ul>
        {apps[app].files.map((f) => (
          <li key={f.name}>
            <a href={latest(app, f.name)} data-yours={f.system === system || undefined}>
              <span className="downloads-label">
                {f.label}
                {f.how && <small>{f.how}</small>}
              </span>
              <span className="downloads-size">{megabytes(sizes[f.name] ?? f.size)}</span>
              <Icon name="update" />
            </a>
          </li>
        ))}
      </ul>
      <p className="downloads-more">
        Version {version}. <a href={`${repo(app)}/releases/latest`}>What is new</a>, <a href={`${repo(app)}/releases`}>older versions</a> and{" "}
        <a href={latest(app, "SHA256SUMS")}>checksums</a>.
      </p>
    </div>
  );
}

export function Copy({ text, label }: { text: string; label: string }) {
  const [done, setDone] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setDone(true);
      setTimeout(() => setDone(false), 1600);
    } catch {}
  };
  return (
    <button type="button" className="btn btn-small" onClick={copy} aria-label={`Copy the ${label} command`}>
      {done ? (
        <>
          <Icon name="check" size={14} /> Copied
        </>
      ) : (
        "Copy"
      )}
    </button>
  );
}

/** The same install from a terminal. */
export function Terminal({ app }: { app: AppId }) {
  return (
    <div className="terminal">
      {terminal(app).map((t) => (
        <div key={t.label}>
          <div className="terminal-head">
            <span>{t.label}</span>
            <Copy text={t.command} label={t.label} />
          </div>
          <code tabIndex={0}>{t.command}</code>
        </div>
      ))}
    </div>
  );
}
