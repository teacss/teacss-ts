# @teacss/inspector

**Development inspector for TeaCSS Vite projects.**

## Purpose

The inspector mounts a small UI at `/__teacss` and exposes project, module, and
REPL data from the live TeaCSS generator context.

Use this package alongside `@teacss/vite` when developers need to inspect the
current dev server's scanned modules and generated CSS. It consumes the Vite
plugin's live TeaCSS context and runs only during development; it neither
generates the application's production stylesheet nor provides editor
language features.

## Usage

```ts
import { defineConfig } from "vite";
import { pluginTeacss } from "@teacss/vite";
import { pluginInspector } from "@teacss/inspector";

export default defineConfig({
  plugins: [pluginTeacss(), pluginInspector()],
});
```

Start Vite and open `http://localhost:5173/__teacss/`.

## Local access

Inspector project data and module source are available only when both the
request `Host` and the request's actual socket peer are loopback. IPv4, IPv6,
and IPv4-mapped loopback connections are supported. Exposing the Vite server
on a network interface does not implicitly expose Inspector API data to remote
clients.

## Status

Pre-1.0. The inspector reflects modules loaded by the current dev server.
