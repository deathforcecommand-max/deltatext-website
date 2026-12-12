# Publishing the DeltaText website

The existing GitHub Pages website is https://deathforcecommand-max.github.io/deltatext-website/.
This repository contains website files only. The language source and downloadable
public non-AI Studio release are in deathforcecommand-max/DeltaText-Public.

Edit content/*.json, then run npm test and npm run check. Verify the example
programs against the matching public interpreter. Keep releases.json aligned
with actual published assets and their tested requirements. Push reviewed website
changes to main; the existing Pages workflow checks before deploying when the
PAGES_PUBLISH_ENABLED repository variable is true. Do not publish the private
project repository or private source history into this repository.
