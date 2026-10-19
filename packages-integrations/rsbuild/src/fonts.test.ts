import { expect, test } from "bun:test";
import { spawnSync } from "node:child_process";
import { mkdir, mkdtemp, rm } from "node:fs/promises";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

test("Rsbuild emits font assets before CSS content hashing with source maps intact", async () => {
  await mkdir(join(import.meta.dir, ".tmp"), { recursive: true });
  const root = await mkdtemp(join(import.meta.dir, ".tmp/fonts-"));
  try {
    const script = `
      import assert from 'node:assert/strict';
      import {writeFile,readFile,readdir} from 'node:fs/promises';
      import {join,dirname,resolve} from 'node:path';
      import {createRsbuild} from ${JSON.stringify(import.meta.resolve("@rsbuild/core"))};
      import {pluginTeacss} from ${JSON.stringify(pathToFileURL(join(import.meta.dir, "../dist/index.js")).href)};
      const root=${JSON.stringify(root)};
      await writeFile(join(root,'main.js'),'import "./index.css"; console.log("font fixture");');
      await writeFile(join(root,'index.css'),'@presets "standard"; @source ""; @teacss; .authored{color:red}');
      const app=await createRsbuild({cwd:root,rsbuildConfig:{mode:'production',source:{entry:{main:join(root,'main.js')}},output:{distPath:{root:join(root,'dist')},assetPrefix:'/product/',sourceMap:{css:true},filename:{css:'nested/[name].[contenthash:8].css'}},plugins:[pluginTeacss({contents:[]})],logLevel:'silent'}});
      await app.build();
      const dir=join(root,'dist/static/css/nested');
      const cssName=(await readdir(dir)).find(name=>name.endsWith('.css'));
      const css=await readFile(join(dir,cssName),'utf8');
      assert.ok(!css.includes('data:font/woff2'));
      const urls=[...css.matchAll(/url\\(["']?([^"')]+\\.woff2)["']?\\)/g)].map(match=>match[1]);
      assert.equal(urls.length,4);
      for(const url of urls) assert.equal((await readFile(resolve(dir,url))).toString('ascii',0,4),'wOF2');
      const map=JSON.parse(await readFile(join(dir,cssName+'.map'),'utf8'));
      assert.ok(map.sources.some(source=>source.includes('index.css')));
      console.log('font assets, nested CSS, content hash and map verified');
    `;
    const result = spawnSync("node", ["--input-type=module", "-e", script], { encoding: "utf8", timeout: 60000 });
    expect(result.error).toBeUndefined();
    expect(result.stdout + result.stderr).not.toContain("AssertionError");
    expect(result.status).toBe(0);
    expect(result.stdout).toContain("font assets, nested CSS, content hash and map verified");
  } finally {
    await rm(root, { recursive: true, force: true });
  }
}, 65000);
