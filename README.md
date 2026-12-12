# DeltaText official website

Static documentation, examples and download links for the public DeltaText 0.8.2
release. The application source is in https://github.com/deathforcecommand-max/DeltaText-Public.
The website is deployed to https://deathforcecommand-max.github.io/deltatext-website/.

Node.js 22 or newer is required; there are no npm dependencies.

```
npm test
npm run check
npm run dev
```

Edit content/*.json and keep the public version and actual release asset URLs
consistent. Examples are verified against the public interpreter using
`python -B tests/verify_examples.py --source PATH_TO_DELTATEXT_PUBLIC`.
The Pages workflow tests and checks the static output before deployment.
Only website files belong in this repository. The historical draft Word manual
is not published as the current reference. DeltaText AI is not part of this launch.
