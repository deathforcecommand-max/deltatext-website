# DeltaText official website

A separate, static website for DeltaText and DeltaText Studio. All ten pages are real HTML files, generated from editable JSON. The site has no third-party packages, database, authentication, analytics, or paid services.

## Preview

On Windows, double-click **Preview Website.cmd**, then open the local address it shows. Install Node.js 22 or newer if prompted.

Or open a terminal **inside this website folder** and run:

```powershell
npm run dev
```

Open http://127.0.0.1:4173 in your browser. Press Ctrl+C in the terminal to stop. After editing a file, restart the command and refresh the browser. There is no npm install step.

## Start here

- [Maintenance guide](MAINTENANCE.md): which content file to change and how to verify it.
- [Publishing guide](PUBLISHING.md): the nine setup steps, with publishing disabled until you choose to enable it.
- `content/releases.json`: current language version and all future software download information.
- `content/settings.json`: public repository, community connections, site address, and manual filename.

```powershell
npm test
npm run check
npm run package
```

The package command creates two ZIP files in `artifacts/`: a standalone website-source export and the generated static site. The source export contains only an explicit list of website files. It never includes the parent folder, its Git history, the interpreter, or Studio.

**Publish the extracted website-source ZIP into a new repository. Never make the surrounding private project repository public.** Nothing in these scripts creates a GitHub repository, pushes files, or publishes the website.

## What is ready

Home, Downloads, Documentation, Learn, Examples, Community, Bug reports, Changelog, Roadmap, About, and a custom 404. Search, filters, copy buttons, local report preparation, accessible navigation, downloadable .dt samples, and the supplied draft DOCX manual work locally. The online examples have been executed against the private interpreter, with file operations isolated in temporary folders.

Software downloads display Coming Soon. GitHub Issues and Discussions show their setup state until a real public repository is configured. The supplied DOCX is an original design draft and is clearly identified as such; the online reference describes tested implementation behavior. Functions and lists remain planned.

## Project layout

| Folder | Purpose |
| --- | --- |
| `content/` | Editable text, examples, releases, and settings |
| `assets/` | Styles, browser interactions, and the DeltaText mark |
| `src/` | Shared page templates and syntax highlighting |
| `scripts/` | Build, preview, validation, and export commands |
| `manual/` | The downloadable reference DOCX |
| `tests/` | Website checks and optional private-interpreter verification |
| `.github/` | Opt-in Pages workflow and GitHub issue forms |
| `dist/` | Generated public site; never edit this directly |

All assets are local. Normal pages use relative links so they work at a domain root or a GitHub project subpath. The Pages workflow supplies the deployment base path for 404 links and canonical addresses.
