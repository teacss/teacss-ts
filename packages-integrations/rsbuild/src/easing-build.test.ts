import { expect, it } from "bun:test";
import { spawnSync } from "node:child_process";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

it("protects authored imports, modules, and PostCSS output before native Rsbuild optimization", async () => {
  const root = await mkdtemp(join(tmpdir(), "teacss-rsbuild-easing-"));
  try {
    const script = String.raw`
      import assert from "node:assert/strict";
      import { mkdir, writeFile, readFile, readdir } from "node:fs/promises";
      import { join } from "node:path";
      import { createRsbuild } from ${JSON.stringify(import.meta.resolve("@rsbuild/core"))};
      import { pluginTeacss } from ${JSON.stringify(pathToFileURL(join(import.meta.dir, "../dist/index.js")).href)};
      const root = ${JSON.stringify(root)};
      const curve = "cubic-bezier(calc(-1),-2,calc(2),3)";
      await mkdir(join(root, "nested"));
      await writeFile(join(root, "main.js"), 'import "./ordinary.css"; import styles from "./styles.module.css"; console.log(styles.panel);');
      await writeFile(join(root, "ordinary.css"), '@import "./nested/imported.css"; .ordinary{animation:1s '+curve+' slide}.literal{transition-timing-function:cubic-bezier(-1,-2,2,3)}.postcss{animation-timing-function:linear}');
      await writeFile(join(root, "nested/imported.css"), '.imported{animation-timing-function:'+curve+';background:url(./asset.svg)}@keyframes slide{from{animation-timing-function:'+curve+';opacity:0}to{opacity:1}}');
      await writeFile(join(root, "nested/asset.svg"), '<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"><path d="M0 0h1v1H0z"/></svg>');
      await writeFile(join(root, "styles.module.css"), '.panel{transition:opacity 1s '+curve+'}');
      for (const [minify, nativeLoader] of [[false,true],[true,true],[true,false],[false,false]]) {
        const outDir = join(root, String(minify)+String(nativeLoader));
        const rsbuild = await createRsbuild({cwd:root, rsbuildConfig:{
          mode:"production", source:{entry:{main:join(root,"main.js")}},
          output:{distPath:{root:outDir},minify,sourceMap:{css:true},cleanDistPath:true},
          plugins:[pluginTeacss({apply:false,optimize:false})],
          tools:{lightningcssLoader:nativeLoader ? {} : false,postcss:{postcssOptions:{plugins:[{
            postcssPlugin:"fixture-easing", Declaration(decl){if(decl.parent.selector === ".postcss" && decl.prop === "animation-timing-function" && decl.value !== curve) decl.value=curve;}
          }]}}},
          logLevel:"silent"
        }});
        await rsbuild.build();
        const cssDir = join(outDir,"static/css");
        const cssFiles = (await readdir(cssDir)).filter(file=>file.endsWith(".css"));
        const css = (await Promise.all(cssFiles.map(file=>readFile(join(cssDir,file),"utf8")))).join("\n").replace(/\s/g,"");
        const expected = nativeLoader || minify ? "cubic-bezier(0,-2,1,3)" : curve;
        assert.ok(css.includes("animation-timing-function:"+expected));
        assert.ok(css.includes("transition:opacity1s"+expected));
        assert.match(css,/transition-timing-function:cubic-bezier\(-1,-2,2,3\)/);
        for (const selector of ["ordinary","imported","postcss"]) {
          const body = css.match(new RegExp("\\."+selector+"\\{([^}]*)\\}"))?.[1];
          assert.ok(body?.includes(expected), selector+": "+body);
        }
        assert.ok(css.includes("data:image/svg+xml") || css.includes("asset."));
        assert.ok(!css.includes("animation-timing-function:cubic-bezier(-1,-2,2,3)"));
        const map = JSON.parse(await readFile(join(cssDir,cssFiles[0]+".map"),"utf8"));
        assert.ok(map.sources.some(source=>source.includes("imported.css")));
        assert.ok(map.sources.some(source=>source.includes("styles.module.css")));
      }
      console.log("authored easing: four Rsbuild builds verified");
    `;
    const result = spawnSync("node", ["--input-type=module", "-e", script], { encoding: "utf8", timeout: 60000 });
    expect(result.error).toBeUndefined();
    expect(result.stdout + result.stderr).not.toContain("AssertionError");
    expect(result.status).toBe(0);
    expect(result.stdout).toContain("authored easing: four Rsbuild builds verified");
  } finally {
    await rm(root, { recursive: true, force: true });
  }
}, 65000);
