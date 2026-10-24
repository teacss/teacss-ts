import { enableNodeCompileCache } from "@teacss/runtime/internal/compile-cache";
import { startCli } from "./cli-start";
import { handleError } from "./errors";

enableNodeCompileCache();
startCli().catch(handleError);
