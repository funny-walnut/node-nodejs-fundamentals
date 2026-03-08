import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const restore = async () => {
  try {
    const rootPath = path.resolve(__dirname, "../..");

    const snapshotPath = path.join(rootPath, "snapshot.json");
    const workspaceRestoredPath = path.join(rootPath, "workspace_restored");

    await fs.promises.access(snapshotPath);
    const content = await fs.promises.readFile(snapshotPath);
    const snapshot = JSON.parse(content);
    try {
      await fs.promises.access(workspaceRestoredPath);
      throw new Error("FS operation failed");
    } catch {}

    await fs.promises.mkdir(workspaceRestoredPath);

    for (const entry of snapshot.entries) {
      const restoredPath = path.join(workspaceRestoredPath, entry.path);

      if (entry.type === "directory") {
        await fs.promises.mkdir(restoredPath, { recursive: true });
      }

      if (entry.type === "file") {
        const buffer = Buffer.from(entry.content, "base64");

        await fs.promises.mkdir(path.dirname(restoredPath), {
          recursive: true,
        });

        await fs.promises.writeFile(restoredPath, buffer);
      }
    }
  } catch {
    throw new Error("FS operation failed");
  }
};

await restore();
