import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const names = ['settings','releases','announcements','docs','examples','lessons','roadmap','changelog','faq'];
const assert = (condition, message) => { if (!condition) throw new Error(message); };
const validDate = value => /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value)) && new Date(value).toISOString().slice(0,10)===value;

export function validateData(data) {
  assert(typeof data.settings.searchEngineIndexing === 'boolean', 'searchEngineIndexing must be true or false.');
  const repo = data.settings.githubRepository;
  assert(!repo || /^[A-Za-z0-9-]+\/[A-Za-z0-9_.-]+$/.test(repo), 'githubRepository must be blank or owner/repository.');
  const site = data.settings.siteUrl;
  assert(!site || /^https:\/\/[^\s?#]+$/.test(site), 'siteUrl must be blank or a full HTTPS site address, including a project path if used.');
  assert(/^\d+\.\d+\.\d+(?:rc\d+)?$/.test(data.settings.languageVersion), 'languageVersion needs a version such as 0.1.0.');
  assert(/^[A-Za-z0-9_-]+\.docx$/.test(data.settings.manual.file), 'Manual must be a simple .docx filename.');
  assert(validDate(data.settings.verification.date), 'Verification date must be YYYY-MM-DD.');
  assert(repo || (!data.settings.issuesEnabled && !data.settings.discussionsEnabled), 'Set githubRepository before enabling Issues or Discussions.');
  for (const key of ['docs','examples','lessons']) {
    const ids = data[key].map(item => item.id);
    assert(ids.length === new Set(ids).size && ids.every(id=>/^[a-z0-9-]+$/.test(id)), `${key} needs unique lowercase IDs.`);
  }
  const ids = new Set(data.examples.map(example=>example.id));
  for (const section of [...data.docs,...data.lessons]) {
    assert(!section.example || ids.has(section.example), `Unknown example: ${section.example}`);
    assert(section.status !== 'planned' || !section.example, `Planned syntax cannot have a runnable example: ${section.id}`);
  }
  const filenames = data.examples.map(ex=>ex.filename);
  assert(filenames.length===new Set(filenames).size, 'Example filenames must be unique.');
  for (const ex of data.examples) assert(/^[a-z0-9_-]+\.dt$/.test(ex.filename), `Invalid example filename: ${ex.filename}`);
  for (const announcement of data.announcements) {
    assert(validDate(announcement.date), 'Announcements need valid dates.');
    assert(/^(downloads|docs|learn|examples|community|bug-reports|changelog|roadmap|about)\/(#[a-z0-9-]+)?$/.test(announcement.link), 'Announcement links must point to a website page.');
  }
  for (const entry of data.changelog) assert(validDate(entry.date), 'Changelog entries need valid dates.');
  for (const product of data.releases.products) {
    assert(Array.isArray(product.releases), 'Each product needs a releases array, empty until verified.');
    for (const release of product.releases) {
      assert(release.verified === true && validDate(release.date) && release.version && release.notes && release.requirements && release.installation?.length, 'Public releases require verified: true, a date, version, release notes, requirements, and installation steps.');
      const expected = `https://github.com/${repo}/releases/`;
      assert(repo && release.url.startsWith(expected+'tag/') && !/\s/.test(release.url), 'Release pages must belong to the configured GitHub repository.');
      assert(release.assets?.length, 'Verified releases need at least one download asset.');
      for (const asset of release.assets) assert(asset.label && asset.url.startsWith(expected+'download/') && !/\s/.test(asset.url), 'Downloads must use the configured repository’s GitHub release assets.');
    }
  }
  return data;
}
export async function loadData() {
  const entries = await Promise.all(names.map(async name => [name, JSON.parse(await readFile(path.join(root,'content',`${name}.json`),'utf8'))]));
  const data = Object.fromEntries(entries);
  data.settings.languageVersion = data.releases.languageVersion;
  return validateData(data);
}
