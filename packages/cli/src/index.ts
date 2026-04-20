import packageJson from "../package.json";

export const CLI_VERSION = packageJson.version;

const HELP_TEXT = `TeaCSS CLI

Usage:
  teacss help
  teacss version`;

type CliOutput = Pick<typeof console, "error" | "log">;

export const formatHelpText = (): string => HELP_TEXT;

export const runCli = (argv: readonly string[], output: CliOutput = console): number => {
  const [command] = argv;

  if (!command || command === "help" || command === "--help" || command === "-h") {
    output.log(HELP_TEXT);
    return 0;
  }

  if (command === "version" || command === "--version" || command === "-v") {
    output.log(CLI_VERSION);
    return 0;
  }

  output.error(`Unknown command: ${command}`);
  output.log(HELP_TEXT);
  return 1;
};
