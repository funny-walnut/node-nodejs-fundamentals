import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const getAbsolutePath = async () => {
  try {
    const filePath = path.resolve(__dirname, "../../workspace");
    return await fs.promises.realpath(filePath);
  } catch {
    throw new Error("FS operation failed");
  }
};

const snapshot = async () => {
  const rootPath = await getAbsolutePath();

  let entries = [];
  const scan = async (absolutePath, relativePath = "") => {
    const startEntries = await fs.promises.readdir(absolutePath, {
      withFileTypes: true,
    });

    for (const entry of startEntries) {
      const absoluteEntryPath = path.join(absolutePath, entry.name);
      const relativeEntryPath = relativePath
        ? `${relativePath}/${entry.name}`
        : entry.name;

      if (entry.isFile()) {
        const size = (await fs.promises.stat(absoluteEntryPath)).size;

        const content = await fs.promises.readFile(absoluteEntryPath);
        entries.push({
          path: relativeEntryPath,
          type: "file",
          size,
          content: content.toString("base64"),
        });
      }
      if (entry.isDirectory()) {
        entries.push({ path: entry.name, type: "directory" });
        await scan(absoluteEntryPath, relativeEntryPath);
      }
    }
  };

  await scan(rootPath);
  const result = { rootPath, entries };

  const snapshotPath = path.join(rootPath, "..", "snapshot.json");
  await fs.promises.writeFile(snapshotPath, JSON.stringify(result, null, 2));
};

await snapshot();
