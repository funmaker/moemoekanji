import { execFileSync } from "node:child_process";
import * as fs from "node:fs";
import * as path from "node:path";
import { DATA_DIR, JMDICT_FILE, SOURCES_FILE, Sources, WORDFREQ_FILE } from "./commons";

const JMDICT_RELEASE_URL = "https://api.github.com/repos/scriptin/jmdict-simplified/releases/latest";
const JMDICT_ASSET = /^jmdict-eng-\d.*\.json\.tgz$/;

const WORDFREQ_PATH = "wordfreq/data/large_ja.msgpack.gz";
const WORDFREQ_COMMITS_URL = `https://api.github.com/repos/rspeer/wordfreq/commits?path=${WORDFREQ_PATH}&per_page=1`;

/* eslint-disable @typescript-eslint/naming-convention */
interface GithubRelease {
  tag_name: string;
  assets: Array<{
    name: string;
    browser_download_url: string;
  }>;
}
/* eslint-enable @typescript-eslint/naming-convention */

interface GithubCommit {
  sha: string;
}

async function download<T = unknown>(url: string, type: "json"): Promise<T>;
async function download(url: string, type: "buffer"): Promise<Buffer>;
async function download<T>(url: string, type: "json" | "buffer"): Promise<T | Buffer> {
  console.log(`Downloading ${url}`);
  const response = await fetch(url);
  if(!response.ok) throw new Error(`Failed to download ${url}: ${response.status} ${response.statusText}`);
  
  if(type === "buffer") return Buffer.from(await response.arrayBuffer());
  else return await response.json();
}

async function fetchJMdict() {
  const release = await download<GithubRelease>(JMDICT_RELEASE_URL, "json");
  const asset = release.assets.find(({ name }) => JMDICT_ASSET.test(name));
  if(!asset) throw new Error(`Release ${release.tag_name} has no asset matching ${JMDICT_ASSET}`);
  
  // The archive contains a single JSON file, its name depends on the version
  const archive = await download(asset.browser_download_url, "buffer");
  const json = execFileSync("tar", ["-xzOf", "-"], { input: archive, maxBuffer: 1024 ** 3 });
  JSON.parse(json.toString()); // validate json
  fs.writeFileSync(JMDICT_FILE, json);
  
  return release.tag_name;
}

async function fetchWordfreq() {
  const [commit] = await download<GithubCommit[]>(WORDFREQ_COMMITS_URL, "json");
  if(!commit) throw new Error(`No commits found for ${WORDFREQ_PATH}`);
  
  fs.writeFileSync(WORDFREQ_FILE, await download(`https://raw.githubusercontent.com/rspeer/wordfreq/${commit.sha}/${WORDFREQ_PATH}`, "buffer"));
  
  return commit.sha;
}

async function main() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  
  const [jmdict, wordfreq] = await Promise.all([
    fetchJMdict(),
    fetchWordfreq(),
  ]);
  
  const sources: Sources = { jmdict, wordfreq };
  fs.writeFileSync(SOURCES_FILE, JSON.stringify(sources, null, 2) + "\n");
  
  console.log(`Saved to ${path.relative(process.cwd(), DATA_DIR)}/, run "npm run data:prepare" next`);
}

main().catch(err => {
  console.error(err);
  process.exitCode = 1;
});
