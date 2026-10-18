import { expect, it } from "bun:test";
import { spawnSync } from "node:child_process";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

it("protects a representative cloned preprocessor rule in either plugin order", async () => {
  const root = await mkdtemp(join(tmpdir(), "teacss-rsbuild-preprocessor-"));
  try {
    // No Sass/Less plugin is installed in this workspace. This fixture follows
    // their rule-cloning lifecycle and creates the easing only in its loader.
    const script = String.raw`
      import assert from "node:assert/strict";
      import { writeFile, readFile, readdir } from "node:fs/promises";
      import { join } from "node:path";
      import { createRsbuild } from ${JSON.stringify(import.meta.resolve("@rsbuild/core"))};
      import { pluginTeacss } from ${JSON.stringify(pathToFileURL(join(import.meta.dir, "../dist/index.js")).href)};
      const root = ${JSON.stringify(root)};
      const loader = join(root,"preprocessor.cjs");
      await writeFile(loader,'module.exports = function(source) { return source.replaceAll("EASING_TOKEN", "cubic-bezier(calc(-1),-2,calc(2),3)"); };');
      await writeFile(join(root,"main.js"),'import "./styles.fixture";');
      await writeFile(join(root,"styles.fixture"),'@import "./imported.fixture";.preprocessed{animation-timing-function:EASING_TOKEN}');
      await writeFile(join(root,"imported.fixture"),'.imported{transition-timing-function:EASING_TOKEN}');
      for (const before of [true,false]) {
        let originalImportLoaders;
        const clonePlugin = {name:"fixture-preprocessor",setup(api){
          api.modifyBundlerChain((chain,{CHAIN_ID})=>{
            const source = chain.module.rule(CHAIN_ID.RULE.CSS).oneOf(CHAIN_ID.ONE_OF.CSS_MAIN);
            const copy = chain.module.rule("fixture-preprocessor").test(/\.fixture$/).oneOf(CHAIN_ID.ONE_OF.CSS_MAIN);
            copy.merge(source.entries());
            for (const [name,use] of Object.entries(source.uses.entries())) copy.use(name).merge(use.entries());
            copy.use("fixture-preprocessor").loader(loader);
            copy.use(CHAIN_ID.USE.CSS).tap(options=>{
              originalImportLoaders = (options.importLoaders ?? 0) + 1;
              return {...options,importLoaders:originalImportLoaders};
            });
          });
          api.modifyRspackConfig(config=>{
            const find = rules => rules.flatMap(rule=>[rule,...find(rule.oneOf??[]),...find(rule.rules??[])]);
            const branch = find(config.module.rules).find(rule=>rule.use?.some(use=>use.loader===loader));
            const guards = branch.use.filter(use=>use.loader?.endsWith("/easing-loader.js"));
            assert.equal(guards.length,1,"preprocessor needs exactly one easing guard");
            const guardIndex = branch.use.indexOf(guards[0]);
            const nativeIndex = branch.use.findIndex(use=>use.loader==="builtin:lightningcss-loader");
            assert.ok(guardIndex > nativeIndex && guardIndex < branch.use.length-1,"guard must run after preprocessing and before Lightning CSS");
            const cssLoader = branch.use.find(use=>use.loader?.includes("css-loader") && !use.loader?.includes("lightningcss"));
            assert.equal(cssLoader.options.importLoaders,originalImportLoaders+1,"import pipeline includes the guard exactly once");
          });
        }};
        // Replaying the hook also models a rule that already inherited a guard.
        const tea = pluginTeacss({apply:false,optimize:false});
        const replayedTea = {...tea,setup(api){tea.setup({...api,modifyBundlerChain(hook){api.modifyBundlerChain(hook);api.modifyBundlerChain(hook);}});}};
        const outDir = join(root,String(before));
        const rsbuild = await createRsbuild({cwd:root,rsbuildConfig:{
          mode:"production",source:{entry:{main:join(root,"main.js")}},
          output:{distPath:{root:outDir},minify:true},
          plugins:before?[clonePlugin,replayedTea]:[replayedTea,clonePlugin],logLevel:"silent"
        }});
        await rsbuild.build();
        const cssDir = join(outDir,"static/css");
        const css = (await Promise.all((await readdir(cssDir)).filter(file=>file.endsWith(".css")).map(file=>readFile(join(cssDir,file),"utf8")))).join("\n").replace(/\s/g,"");
        assert.ok(css.includes(".preprocessed{animation-timing-function:cubic-bezier(0,-2,1,3)}"),css);
        assert.ok(css.includes(".imported{transition-timing-function:cubic-bezier(0,-2,1,3)}"),css);
      }
      console.log("authored easing: both preprocessor plugin orders verified");
    `;
    const result = spawnSync("node", ["--input-type=module", "-e", script], { encoding: "utf8", timeout: 60000 });
    expect(result.error).toBeUndefined();
    expect(result.stdout + result.stderr).not.toContain("AssertionError");
    expect(result.status).toBe(0);
    expect(result.stdout).toContain("authored easing: both preprocessor plugin orders verified");
  } finally {
    await rm(root, { recursive: true, force: true });
  }
}, 65000);
