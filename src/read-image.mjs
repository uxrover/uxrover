// File-system image loader for renderReport's readImage option.
import { readFileSync, statSync } from "node:fs";
import { extname, isAbsolute, resolve } from "node:path";
import { IMAGE_MIME as MIME } from "./schema.mjs";
const MAX_BYTES = 15 * 1024 * 1024;

/** readImage(path) resolving relative paths against baseDir; only image files; null when missing or unreadable. */
export function makeReadImage(baseDir) {
  return (path) => {
    if (typeof path !== "string" || !path) return null;
    const mime = MIME[extname(path).toLowerCase()];
    if (!mime) return null;
    const file = isAbsolute(path) ? path : resolve(baseDir, path);
    try {
      const st = statSync(file);
      if (!st.isFile() || st.size > MAX_BYTES) return null;
      return { mime, base64: readFileSync(file).toString("base64") };
    } catch {
      return null;
    }
  };
}
