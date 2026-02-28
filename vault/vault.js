import { promises as fs } from "fs";

const fileName = "vault.json";
const path = `./${fileName}`;

async function ensureFile(path) {
  try {
    await fs.access(path);
  } catch {
    const data = { version: "1.0", entries: {} };
    await fs.writeFile(path, JSON.stringify(data, null, 2));
  }
}

export async function addEntry(serviceId, basePhrase, url) {
  await ensureFile(path); //Creating file if not present

  let data = {};
  try {
    data = JSON.parse(await fs.readFile(path, "utf8"));
  } catch {
    data = { version: "1.0", entries: {} };
  }

  data.entries[serviceId] = { basePhrase, url };

  await fs.writeFile(path, JSON.stringify(data, null, 2));
  return true;
}

export async function getEntry(serviceId) {
  await ensureFile(path);

  const data = JSON.parse(await fs.readFile(path, "utf8"));
  return data.entries?.[serviceId] ?? null;
}

export async function removeEntry(serviceId) {
  await ensureFile(path);
  const data = JSON.parse(await fs.readFile(path, "utf8"));

  delete data.entries[serviceId];
  await fs.writeFile(path, JSON.stringify(data, null, 2));
}

export async function listEntries() {
  await ensureFile(path);
  return JSON.parse(await fs.readFile(path, "utf8")).entries;
}
