# Updating your website

Open this folder in your editor. Change content in `content/`, run the checks, and preview before publishing. You do not need to edit HTML or CSS for routine content updates.

## Which file should I edit?

| What you want to change | File |
| --- | --- |
| Current interpreter version, product versions, dates, download links, release notes, requirements, installation steps | `content/releases.json` |
| Public repository, Issues/Discussions availability, site address, manual filename | `content/settings.json` |
| Home page development announcements | `content/announcements.json` |
| Website change history | `content/changelog.json` |
| Future development goals | `content/roadmap.json` |
| Searchable language reference | `content/docs.json` |
| Guided beginner lessons | `content/lessons.json` |
| Example source, expected output, and test inputs | `content/examples.json` |
| Frequently asked questions | `content/faq.json` |
| Downloadable Word manual | Replace the matching file in `manual/` |

Public software history on the Changelog page is generated from `releases.json`. A normal software release therefore has one central place to update. Website-only changes belong in `changelog.json`.

## Editing JSON safely

For the current sharing arrangement, `searchEngineIndexing` is `false` in settings. Every page requests exclusion from search results, and the build omits the sitemap. Visitors can still open and forward its hosted link without signing in. This does not enforce private access. Set it to `true` only when you want search indexing. Crawlers are allowed to read the exclusion tag; blocking them in robots.txt would prevent them from seeing it. See [Google’s noindex guidance](https://developers.google.com/search/docs/crawling-indexing/block-indexing).

Keep double quotes around text. Separate entries with commas, but leave no comma after the last entry. Write a line break inside code as `\n`. Escape a literal double quote as `\"`. Save as UTF-8. If you make a mistake, `npm run check` names the invalid file or setting before generating the site.

Example: to change a FAQ answer, find its question in `faq.json` and edit only the text following `"answer":`. To add an example, duplicate an existing example entry and give it a unique lowercase `id` and `.dt` filename. A lesson or reference entry links to that example using its `id`.

## Add a verified software release

Keep the `releases` arrays empty until you have a real, tested public GitHub Release. Do not insert a guessed URL. After publishing and checking its files, add this shape to the appropriate product’s `releases` array in `content/releases.json` (replace every uppercase placeholder):

```json
{
  "verified": true,
  "version": "ACTUAL_VERSION",
  "date": "YYYY-MM-DD",
  "url": "https://github.com/OWNER/WEBSITE-REPOSITORY/releases/tag/ACTUAL_TAG",
  "notes": "Explain what changed, including known limitations.",
  "requirements": "Actual supported operating systems, architecture, disk space, and other requirements.",
  "installation": [
    "Actual first installation step for this package.",
    "Actual second step, including how to launch it."
  ],
  "assets": [
    {
      "label": "Actual package name and architecture",
      "url": "https://github.com/OWNER/WEBSITE-REPOSITORY/releases/download/ACTUAL_TAG/ACTUAL_FILENAME"
    }
  ]
}
```

Place newest releases first. Set `languageVersion` in the same file to the version documented by the site. `githubRepository` in settings must match the repository that hosts the public release assets. The build rejects unverified releases or links outside that repository’s Releases area. Verification is your explicit confirmation that the package and URL work; the build does not download or run release binaries.

Installer, portable, and interpreter packages can have separate asset entries. Older releases stay in the array as an archive. A Studio release and an interpreter release can use different version numbers.

## Update documentation without overstating support

Set a reference entry’s `status` to `implemented` only after verifying its behavior in the actual interpreter. Use `planned` for design ideas and omit its `example` field so a proposal cannot appear as a runnable sample. Functions and collections are implemented in the private 0.2.0rc1 candidate; mark candidate-only examples clearly because the public December 4 preview predates them.

Each example’s `output` is the exact displayed output, without a final newline. `inputs` supplies answers to `ask`. Sample file writes should use disposable practice filenames. Do not add unpublished D.F.U lore to public samples.

If you have the private interpreter available, you can recheck website examples without copying its source:

```powershell
python -B tests/verify_examples.py --source "PATH-TO-YOUR-PRIVATE-DELTATEXT-FOLDER"
```

Only the website examples run. File-writing samples use temporary folders, and bytecode generation is disabled. This optional local command is not part of public GitHub Actions.

## Replace the manual

Put your reviewed `.docx` in `manual/` and keep the filename in `settings.json` in sync. Change its label and note when you replace the original draft with a verified manual. The build copies only that named file into public downloads. It never copies a whole documentation or project folder.

The original supplied manual is included unchanged and marked as a design draft. Its hypothetical features and illustrative universe entries do not define current interpreter support. Review any future manual for public suitability before publishing it.

## Check and preview

```powershell
npm test
npm run check
npm run dev
```

Visit Home and your edited page. Try the mobile menu using your browser’s responsive view, search for an edited command, and copy an example. `npm run check` checks local links, anchors, page metadata, copy targets, release configuration, and build boundaries. JavaScript is needed for search, filters, copy buttons, and report preparation; all page content remains readable without it.

Do not edit `dist/`; the next build replaces it. For visual changes, edit `assets/styles.css`. The default colors mirror Studio’s D.F Command theme. Shared page layout lives in `src/templates.mjs`.

## Publish an update

Only after you choose to publish, follow [PUBLISHING.md](PUBLISHING.md). In your separate public website repository, upload or commit the changed source files, then check the Actions run. If automatic publishing is enabled, pushing to the default branch publishes the change. Remove the `PAGES_PUBLISH_ENABLED` repository variable or set it to `false` to pause automatic publishing.

For a clean local export, run `npm run package` again. Upload the source ZIP’s extracted contents, including `.github/`, to the public website repository. This also includes changes to documentation, styles, issue forms, and workflow configuration.

## December 6 candidate refresh

The site describes 0.2.0rc1 and local Studio AI, while preserving the older verified public preview download. Do not replace that link with a local file or claim the current candidate is public. The build generates two example collections from approved website examples only; it does not copy the private Studio source, AI history, model files or full workspace documentation.

## December 7 simplified design and rollback

The homepage uses a brief introduction, a working example, three resource links and a concise release-status section. Shared page headings and navigation use direct labels.

The local Git checkpoint before this redesign is `45f0a75` (`Checkpoint published website before simplification`). From the DeltaText workspace, restore only the website with:

```powershell
git restore --source=45f0a75 -- website
```

This replaces current website edits with the checkpoint. Review and commit the restored website, rebuild the source export, and publish it to restore the live design as well. The private Studio workspace is outside this restore path. The public website repository also preserves earlier designs in its commit history.
