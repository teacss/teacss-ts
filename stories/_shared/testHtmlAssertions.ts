export function exampleHeadingCount(html: string, title: string) {
  return (html.match(new RegExp(`<h4[^>]*>${title}</h4>`, "g")) ?? []).length;
}
