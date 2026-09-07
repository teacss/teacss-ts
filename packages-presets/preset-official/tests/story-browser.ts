// Run Storybook on localhost:3000, then run this file with Bun. The iframe's
// content viewport is independent of the outer browser window. Use browser
// tools inside #story to inspect computed styles, focus and rendered geometry.
// Optional fixturePort embeds a separately started local browser fixture;
// large=1 requests its 200% text mode, not browser zoom emulation.
const stories = (await Array.fromAsync(new Bun.Glob("{commons,components}/*.stories.tsx").scan(new URL("../../../stories/official/", import.meta.url).pathname))).map((path) => path.replace("/", "--").replace(".stories.tsx", "")).sort();

const server = Bun.serve({
  hostname: "127.0.0.1",
  port: 0,
  fetch(request) {
    const params = new URL(request.url).searchParams;
    const requested = params.get("story") ?? "components--menu";
    const story = stories.includes(requested) ? requested : "components--menu";
    const width = Math.min(1920, Math.max(320, Number(params.get("width")) || 320));
    const theme = params.get("theme") === "dark" ? "dark" : "light";
    const requestedPort = Number(params.get("fixturePort"));
    const fixturePort = Number.isInteger(requestedPort) && requestedPort > 0 && requestedPort <= 65535 ? requestedPort : undefined;
    const large = params.get("large") === "1";
    const source = fixturePort ? `http://127.0.0.1:${fixturePort}/${large ? "?large=1" : ""}` : `http://localhost:3000/iframe.html?id=official-${story}&viewMode=story&globals=theme:${theme}`;

    return new Response(
      `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
      <title>Official preset browser review</title>
      <style>body{margin:16px;font:14px/1.5 system-ui}form{display:flex;flex-wrap:wrap;gap:12px;margin-bottom:16px}label{display:grid;gap:4px}input,select,button{font:inherit}iframe{display:block;height:900px;border:1px solid #888;box-sizing:content-box}</style>
      <h1>Official preset browser review</h1>
      <form><label>Story<select name="story">${stories.map((name) => `<option${name === story ? " selected" : ""}>${name}</option>`).join("")}</select></label>
      <label>Content width<input name="width" type="number" min="320" max="1920" value="${width}"></label>
      <label>Theme<select name="theme"><option${theme === "light" ? " selected" : ""}>light</option><option${theme === "dark" ? " selected" : ""}>dark</option></select></label>
      <label>Local fixture port (optional)<input name="fixturePort" type="number" min="1" max="65535" value="${fixturePort ?? ""}"></label>
      <label>200% fixture text<input name="large" type="checkbox" value="1"${large ? " checked" : ""}></label>
      <button>Inspect</button></form>
      <iframe id="story" title="${story} at ${width}px" src="${source}" style="width:${width}px"></iframe></html>`,
      { headers: { "content-type": "text/html; charset=utf-8" } },
    );
  },
});

console.log(server.url.href);
