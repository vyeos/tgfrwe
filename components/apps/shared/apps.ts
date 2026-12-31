export type AppId = "leaf" | "still" | "reel" | "hull";
export type System = "windows" | "mac" | "linux";

export type File = { system: System; name: string; label: string; size: number; how?: string };

export type App = {
  id: AppId;
  name: string;
  what: string;
  /** The newest release when the site was built; the page asks GitHub for a newer one. */
  version: string;
  files: File[];
};

const threeSystems = (id: string, sizes: [number, number, number, number, number, number]): File[] => [
  { system: "windows", name: `${id}-windows-x64-setup.exe`, label: "Windows, installer", size: sizes[0], how: "No admin rights needed" },
  { system: "windows", name: `${id}-windows-x64.zip`, label: "Windows, portable zip", size: sizes[1] },
  { system: "mac", name: `${id}-macos.dmg`, label: "macOS, Apple Silicon and Intel", size: sizes[2] },
  { system: "linux", name: `${id}-linux-x64.deb`, label: "Ubuntu, Debian, Mint", size: sizes[3] },
  { system: "linux", name: `${id}-linux-x64.rpm`, label: "Fedora, openSUSE", size: sizes[4] },
  { system: "linux", name: `${id}-linux-x64.tar.gz`, label: "Any other Linux, tar.gz", size: sizes[5] },
];

export const apps: Record<AppId, App> = {
  leaf: {
    id: "leaf",
    name: "Leaf",
    what: "PDF reader",
    version: "3.0.1",
    files: threeSystems("leaf", [8979737, 9927704, 20638319, 16178912, 16669087, 15722116]),
  },
  still: {
    id: "still",
    name: "Still",
    what: "Image viewer",
    version: "3.0.1",
    files: threeSystems("still", [6770834, 7209482, 15782697, 13892750, 14270505, 13522100]),
  },
  reel: {
    id: "reel",
    name: "Reel",
    what: "Video player",
    version: "3.0.1",
    files: threeSystems("reel", [6212364, 6080060, 13354750, 12394964, 12759416, 11971601]),
  },
  hull: {
    id: "hull",
    name: "Hull",
    what: "Shell for Windows 11",
    version: "3.1.0",
    files: [
      { system: "windows", name: "hull-windows-x64-setup.exe", label: "Windows 11 x64, installer", size: 4642844, how: "No admin rights needed" },
      { system: "windows", name: "hull-windows-x64.zip", label: "Windows 11 x64, portable zip", size: 3697582 },
    ],
  },
};

export const repo = (id: AppId) => `https://github.com/vyeos/${id}`;
/** GitHub sends this address to the newest release, whatever its number. */
export const latest = (id: AppId, file: string) => `${repo(id)}/releases/latest/download/${file}`;
export const megabytes = (bytes: number) => `${(bytes / 1e6).toFixed(1)} MB`;

export const terminal = (id: AppId): { system: System; label: string; command: string }[] => {
  const base = `https://raw.githubusercontent.com/vyeos/${id}/main/scripts`;
  const windows = { system: "windows" as const, label: "PowerShell", command: `irm ${base}/install.ps1 | iex` };
  return id === "hull" ? [windows] : [windows, { system: "mac", label: "macOS and Linux", command: `curl -fsSL ${base}/install.sh | sh` }];
};

export const page = (id: AppId) => `/projects/${id}`;

export const others = (id: AppId) => (["leaf", "still", "reel", "hull"] as const).filter((x) => x !== id).map((x) => apps[x]);
