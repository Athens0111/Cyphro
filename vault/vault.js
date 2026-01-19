import { promises as fs } from "fs";

const fileName = "vault.json";
const path = `./${fileName}`;

async function ensureFile(path) {
  try {
    await fs.access(path);
  } catch {
    await fs.writeFile(path, "{}");
  }
}

export async function addEntry(serviceId, basePhrase, url) {
  await ensureFile(path); //Creating file if not present

  let data = {};
  try {
    data = JSON.parse(await fs.readFile(path, "utf8"));
  } catch {
    data = {};
  }
  data[serviceId] = { basePhrase, url };

  await fs.writeFile(path, JSON.stringify(data, null, 2));
  return "200";
}

export async function getEntry(serviceId) {
  await ensureFile(path);

  const data = JSON.parse(await fs.readFile(path, "utf8"));
  return data[serviceId] ?? "Key not found";
}

export async function removeEntry(serviceId) {
  await ensureFile(path);
  const data = JSON.parse(await fs.readFile(path, "utf8"));

  delete data[serviceId];
  await fs.writeFile(path, JSON.stringify(data, null, 2));
}

export async function listEntries() {
  await ensureFile(path);
  return JSON.parse(await fs.readFile(path, "utf8"));
}
