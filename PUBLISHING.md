# Publish with GitHub Pages when you are ready

The website has not been published. These steps are for your later approval and use. The publishing workflow checks changes on pushes, but automatic deployment stays off until you enable its repository variable. Starting the workflow manually is also an explicit publish action.

## 1. Preview locally

Install Node.js 22 or newer, open a terminal inside this website folder, and run:

```powershell
npm run dev
```

Open http://127.0.0.1:4173. Try desktop and mobile widths. Press Ctrl+C when finished. Restart the command after edits. You do not need to install npm packages.

## 2. Create a separate website repository

After reviewing the site, choose New repository on GitHub. Give it a name such as `deltatext-website` and choose Public for free GitHub Pages hosting on a free account. Keep this entirely separate from the interpreter and Studio repositories. Do not change the existing private repository’s visibility.

Run this locally:

```powershell
npm run package
```

Extract `artifacts/deltatext-website-source.zip` into a **new empty folder outside the private source project**. It has no Git history or private source. Use only these extracted files for the public repository. The static ZIP is for the built website only and does not replace the maintainable source export.

Before upload, edit the extracted `content/settings.json`:

```json
"githubRepository": "YOUR-USERNAME/YOUR-WEBSITE-REPOSITORY",
"siteUrl": "https://YOUR-USERNAME.github.io/YOUR-WEBSITE-REPOSITORY",
"discussionsEnabled": false,
"issuesEnabled": false
```

These are fields inside the existing object, not a replacement file. For a user site repository named `YOUR-USERNAME.github.io`, omit the repository path from `siteUrl`.

## 3. Upload and publish the website

Using GitHub Desktop is the easiest way to include every folder:

1. Open GitHub Desktop → File → Clone repository. Select the new public website repository you created in step 2.
2. Choose a new local folder outside the private interpreter project and finish cloning.
3. Click Show in Explorer. Copy the **contents** of the extracted website-source ZIP into this cloned folder. Include `.github` and `.gitignore`; do not copy the surrounding private project or its `.git` folder.
4. Return to GitHub Desktop. Check that the changed files are website files. Enter `Add official DeltaText website` as the summary, click Commit to main (or your default branch), then Push origin.
5. Open the public repository on GitHub and confirm its root contains `package.json`, `content`, `assets`, `src`, `scripts`, `tests`, and `.github`. Its `.github` folder should contain the Pages workflow and issue forms.

On GitHub, open Settings → Pages. Under Build and deployment, select **GitHub Actions** as the source. To approve the first publication, open Actions → Check and publish website → Run workflow and choose the default branch. Wait for the build and deploy jobs to pass, then open the URL shown by the deployment.

To approve automatic publication of later changes, open Settings → Secrets and variables → Actions → Variables. Add a repository variable named `PAGES_PUBLISH_ENABLED` with value `true`. Future pushes to `main` or `master` then publish automatically. Without that variable, ordinary pushes only run checks. Pull requests never deploy.

The workflow builds the site and uploads only `dist`. GitHub supplies the site URL and project base path, so regular links, canonical addresses, sitemap, and the 404 page work for project sites too. See [GitHub’s publishing-source guide](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) and [custom workflow guide](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages).

## 4. Enable GitHub Discussions

In the **public website repository**, open Settings → General → Features and enable Discussions. Complete the welcome setup. Add General discussion, Programming questions, Beginner help, Feature suggestions, Program showcases, and Development announcements. Use Question and answer for help categories and Announcements for official updates.

Pin a welcome post and conduct rules. Moderators can mark answers, move discussions, and close, lock, or remove unsuitable posts. Keep private project content out of public conversations. Once the Discussions URL works, set `discussionsEnabled` to `true` in settings and publish the update. Users then follow the website’s real GitHub link and sign in on GitHub to ask and answer. See the [official Discussions quickstart](https://docs.github.com/en/discussions/quickstart).

## 5. Enable GitHub Issues

Open Settings → General → Features and enable Issues in the public website repository. Commit the included `.github/ISSUE_TEMPLATE/` files. Check Issues → New issue: a bug report and a feature request form should appear. The bug form asks for versions, reproduction steps, code, expected behavior, and actual behavior.

Set `issuesEnabled` to `true` after confirming the tracker works. The website’s report helper creates a formatted report locally; it never submits it. The visitor reviews and submits the report on GitHub. See [GitHub’s issue-form syntax](https://docs.github.com/en/communities/using-templates-to-encourage-useful-issues-and-pull-requests/syntax-for-githubs-form-schema).

## 6. Create a software release

Build and test the approved software privately. In the **public website repository**, open Releases → Draft a new release. Create a version tag, add accurate release notes and requirements, and upload only the intended installer, portable archive, or interpreter package as release assets. Publishing a release is an explicit public action: inspect its assets first.

Do not attach private source folders, credentials, unpublished lore, or debug files. GitHub’s automatic Source code archives describe this website repository; they are not a language source distribution. Download the uploaded asset once and confirm it works before marking it verified in `content/releases.json`. Add the real tag and asset URLs using the shape in the maintenance guide. Until then, keep `releases: []`, which displays Coming Soon. See [GitHub’s release guide](https://docs.github.com/en/repositories/releasing-projects-on-github/managing-releases-in-a-repository).

## 7. Upload updated documentation

Review your Word manual for accuracy and public suitability. Replace the named file in `manual/`. Update the label and note in settings if it is no longer a draft. Keep online entries in `docs.json` consistent with the implemented language. Check and publish the source changes; the build copies that one manual into Downloads automatically.

## 8. Update the website

Edit the relevant JSON file listed in [MAINTENANCE.md](MAINTENANCE.md), run `npm test` and `npm run check`, and preview the result. Commit the changes to the separate public website repository. With automatic publishing enabled, the Actions workflow publishes them; otherwise use Run workflow when you explicitly want to publish.

If a check fails, open its Actions log, correct the reported content, and retry. A failed build does not replace the live site. If you are working in the combined private workspace again, export a fresh source ZIP rather than pushing that repository.

## 9. Connect a future custom domain

Keep the GitHub Pages address until you have a domain. When ready, verify domain ownership on GitHub, add the domain under the repository’s Settings → Pages → Custom domain, and configure the DNS records GitHub specifies at your registrar. Follow the official instructions for your domain type, then enable Enforce HTTPS once available.

Set `siteUrl` in settings to the final HTTPS domain and rebuild. The Actions workflow also supplies the actual Pages URL and base path. With an Actions publishing source, a `CNAME` file alone does not configure the domain. Follow [GitHub’s custom-domain guide](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site) for current DNS instructions.
