# Website verification

Checked locally on December 4, 2026. The website was not published, and no GitHub repository or external service was created or changed.

## Pages and navigation

All ten requested pages and the custom 404 were built. Local-link checks passed for every generated HTML page, including section anchors, stylesheet/script references, copy targets, and page metadata. HTTP checks confirmed successful page responses, the /docs to /docs/ redirect, and a genuine 404 status for a missing nested URL.

## Desktop, tablet, and mobile

Browser layout checks covered all ten pages at 320, 390, 768, and 1440 CSS pixels. Narrow-screen hero and documentation overflow, and a tablet About-page sizing issue, were found and corrected. The mobile navigation was opened and used to reach Documentation. Temporary browser viewport overrides were reset after testing.

## Search and filters

Searching for print returned the syntax topic. Combining that search with Planned showed the empty-result state. Reset restored the reference, and Planned then showed exactly Functions and Lists & collections. The Examples Files filter returned the single file-handling program.

## Syntax highlighting and copy

Highlighting checks covered text escaping, multiline token handling, comments, constants, numbers, and preservation of copied source. In the browser, Copy hello.dt produced the exact original source with its newlines. The report-copy control also copied its prepared report successfully.

## Downloads and release configuration

HTTP checks compared all eight downloaded .dt files with their JSON source. The DOCX download matched its supplied file byte for byte and had the correct Word-document content type. Unconfigured software packages and GitHub services showed their unavailable states. A test fixture verified that adding a verified release changes availability, displays requirements and installation steps, and adds its release notes to the changelog. No fictional release exists in the shipped content.

The supplied DOCX is an unchanged design draft. Its intended syntax is not treated as current support. The online reference and tested samples resolve the functions/lists discrepancy.

## Example programs

All eight website examples executed successfully against the private interpreter, including the displayed output and expected text-file contents. The D.F.U training directory also passed its second-option and invalid-option checks: ten executions in total. Private interpreter files were read only, Python bytecode writes were disabled, and example file writes were isolated in temporary directories.

## Report preparation and privacy

A sample bug report was prepared and copied locally. The result retained version, source, expected behavior, and actual behavior. The GitHub submission link stayed unavailable while the tracker was unconfigured. The helper makes no network submission and stores no form data. Assets are served locally; no analytics or account system is included.

## Deployment preparation and export

The build and link checks passed with both a root URL and a simulated GitHub Pages project subpath. The Pages workflow is inside the separate website source. Push deployment requires PAGES_PUBLISH_ENABLED=true; a manually started workflow is an explicit publish action. Public hosting, real GitHub service connections, and software binaries remain unverified until the owner configures and approves them.

The source export uses an explicit website allowlist. It excludes the surrounding private projects, the parent Git directory, credentials, and local QA files. The static export contains only built pages and their public assets/downloads.

## Link sharing and download preparation

The site now requests `noindex, nofollow` on all ten pages and omits its sitemap while searchEngineIndexing is false. This allows ordinary link visits without accounts; it does not enforce private access. Six website checks pass, including this setting. The existing portable Studio executable also passed a fresh run of all seven standalone checks. Its release candidate, checksum, and notes are prepared locally under artifacts/studio-release-candidate. It is not advertised as a published download until an actual GitHub Release URL exists. The existing binary may predate later source improvements.

## Repeatable commands

```powershell
npm test
npm run check
npm run dev
```

With the preview running in another terminal:

```powershell
node tests/http-check.mjs
```

With access to your private interpreter (optional):

```powershell
python -B tests/verify_examples.py --source "PATH-TO-PRIVATE-PROJECT"
```

Browser checks are recorded above; they are not a dependency of this static site. Export the reviewed source using `npm run package`.
