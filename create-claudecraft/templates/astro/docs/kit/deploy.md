# Deploy to Cloudflare Pages

```sh
npm run deploy -- https://your-domain           # production branch main
npm run deploy -- https://your-domain preview   # any other branch is a preview
```

The header of `scripts/deploy.sh` lists what it refuses, how to log in, and how pages.dev hosts are noindexed. 
**A push to `main` deploys.** `.github/workflows/deploy.yml` runs the same script once the GitHub repository has the secrets `CLOUDFLARE_API_TOKEN` (Pages: Edit) and `CLOUDFLARE_ACCOUNT_ID` and the variable `SITE_URL`; until then the run passes and says it skipped. Treat a push to `main` as a deploy: ask the human first. To deploy by hand only, delete the workflow.
