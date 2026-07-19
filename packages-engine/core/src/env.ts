export function getEnvFlags() {
  const isNode = typeof process !== "undefined" && !!process.stdout;
  const isVSCode = isNode && !!process.env.VSCODE_CWD;
  const isESLint = isNode && !!process.env.ESLINT;

  return {
    isNode,
    isVSCode,
    isESLint,
  };
}
