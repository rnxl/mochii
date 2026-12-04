# Mochii Desktop

Mochii is a Windows application with a liquid glass interface and its own local app server and Wisp gateway. The installer contains Chromium, Node and the app’s assets. You do not need Python, Node, pnpm or a separate browser installed to use it.

## Install and open

Run `Mochii-Setup-1.0.0.exe` from the `release` folder. Choose an installation directory, finish setup, then open **Mochii** from the desktop or Start menu. The app starts its servers automatically, opens its own window and shuts the servers down when you exit. There is no terminal to keep open and no separate setup command.

The app and proxy listen only on `127.0.0.1`, normally on ports 37840 and 37841. If those ports are busy, the app tries another local pair. The desktop launcher ignores public bind addresses and remote proxy settings. It uses a local gateway to make outgoing connections directly to destination websites. Libraries and preferences are kept in the app’s local browser profile and preserved by the uninstaller.

The application is self-hosted. Live websites, game files, music, movies, cloud gaming, the temporary inbox and emulator images still require their original internet services. Some catalog and artwork requests go directly to their providers. The installer does not contain offline copies of those services. Coding help is unavailable in the bundled local server.

The installer is unsigned. A signing certificate is not included in this repository.

## Build from source

Developers need Node 22.12 or newer and pnpm 11:

```sh
pnpm install --frozen-lockfile
pnpm dist:win
```

The output is `release/Mochii-Setup-1.0.0.exe`. Build tools download Electron and NSIS when first used. The end-user installer includes those runtime requirements and installs offline.

`pnpm desktop` stages and opens the desktop version during development. If the Electron development binary is not installed yet, run `pnpm exec install-electron` once. `pnpm start` remains available for browser development at `http://127.0.0.1:3000/`.

```sh
pnpm check
pnpm test
```

Original code and attribution are retained under [LICENSE](LICENSE). See [third-party sources](docs/THIRD-PARTY-SOURCES.md) and bundled dependency licenses. The styling process used Unslop by Damir Sokolovsky ([@heydamir](https://x.com/heydamir)), CC BY 4.0; the requested glass direction was implemented specifically for Mochii.
