# Mochii Desktop

**[Download Mochii.exe - Windows x64](https://github.com/rnxl/mochii/releases/download/v1.0.0-desktop-pre.1/Mochii.exe)**

Download the EXE and open it. No installation, Python, Node or separate browser is required. It contains the browser and runtime, starts its own loopback server and Wisp gateway, and opens the liquid glass interface. Allow a moment for its bundled files to extract on launch.

[Installer](https://github.com/rnxl/mochii/releases/download/v1.0.0-desktop-pre.1/Mochii-Setup-1.0.0.exe) | [Source ZIP](https://github.com/rnxl/mochii/releases/download/v1.0.0-desktop-pre.1/Mochii-Source-1.0.0.zip) | [Release details](https://github.com/rnxl/mochii/releases/tag/v1.0.0-desktop-pre.1)

## Use Mochii

Open `Mochii.exe` to run directly, or use the Setup EXE if you want desktop and Start menu shortcuts. The installer contains the full app and installs offline. Close the app to stop its local servers. Preferences and libraries are saved in its local browser profile.

The servers bind only to `127.0.0.1`, normally on ports 37840 and 37841, with another local pair used if busy. The desktop launcher uses its own gateway and ignores public bind addresses and remote proxy settings.

Live websites, game files, music, movies, cloud gaming, the temporary inbox and emulator images still require their original internet services. Some catalogs and artwork contact their providers directly. The EXE does not contain offline copies of those services. Coding help is unavailable in the local server.

These Windows builds are unsigned.

## Build from source

Developers need Node 22.12 or newer and pnpm 11:

```sh
pnpm install --frozen-lockfile
pnpm dist:win
```

Outputs: `release/Mochii.exe` and `release/Mochii-Setup-1.0.0.exe`. The build downloads Electron and NSIS when first used; users of the resulting EXEs do not need build tools.

For development, use `pnpm desktop`. If the Electron development binary is missing, run `pnpm exec install-electron` once. `pnpm start` runs a browser development server at `http://127.0.0.1:3000/`.

```sh
pnpm check
pnpm test
```

Source work and release builds use the `pre-release` branch. The Windows workflow uploads both EXE artifacts.

Original code and attribution are retained under [LICENSE](LICENSE). See [third-party sources](docs/THIRD-PARTY-SOURCES.md), [notices](licenses/NOTICE.txt), and the source archives in `licenses/sources/`. The styling process used Unslop by Damir Sokolovsky ([@heydamir](https://x.com/heydamir)), CC BY 4.0; the requested glass direction was implemented specifically for Mochii.
