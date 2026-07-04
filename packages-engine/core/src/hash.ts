import crypto from "node:crypto";

const hash: (algorithm: string, data: string, outputEncoding: crypto.BinaryToTextEncoding) => string =
  // crypto.hash is supported in Node 21.7.0+, 20.12.0+
  crypto.hash ?? ((algorithm, data, outputEncoding) => crypto.createHash(algorithm).update(data).digest(outputEncoding));

export function getHash(input: string, length = 8) {
  return hash("sha256", input, "hex").substring(0, length);
}
