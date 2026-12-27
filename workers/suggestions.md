# Editorial review for the Villarino Archive

The bilingual form appears on the homepage, in the worldwide directory and on country pages. Suggestions go to a separate Cloudflare Worker. There is no route from this queue to the public directory. Public corrections and removal requests still go to the editor by email.

## Editor workflow

1. Open the review service at `/review` and sign in with user `editor` and the private password. The English view is `/review?lang=en`.
2. Verify the source, check the spelling and country, and confirm permission where appropriate. Treat the link and note as untrusted contributions. The service never fetches links.
3. Approve or decline the suggestion. Either decision can be returned to Pending. Only declined items can be permanently removed, with an explicit confirmation.
4. For approved items, prepare the Spanish and English copy, add the source to the archive index, review the draft and publish as a separate editorial decision. Do not copy private notes into the repository.

## Deployment

- Use a dedicated [Cloudflare D1 database](https://developers.cloudflare.com/d1/worker-api/prepared-statements/) and the schema in `suggestions.sql`. Keep it separate from the reader map. Bind it to the new Worker as `SUGGESTIONS`.
- Bundle `suggestions.ts` as the HTTPS Worker `villarino-suggestions` using the Workers Web Crypto API. Use a recent compatibility date. The production hostname and the allowed site origin are in `src/lib/suggestions.ts`.
- Generate a 32-byte random password and encode it as unpadded base64url. Store the lowercase SHA-256 hex digest of the entire Basic Authorization header value, including the scheme and the space, as an [encrypted Worker secret](https://developers.cloudflare.com/workers/configuration/secrets/) named `EDITOR_AUTH_SHA256`. The editor keeps the original password separately. Never put the password in source, a link or a frontend environment variable. The Worker keeps both routes closed until configured. The review page uses [HTTP Basic authentication](https://developers.cloudflare.com/workers/examples/basic-auth/) over HTTPS and disables caching. Close the private browser window after reviewing.
- Test access controls and one fictional entry before enabling the public form. The service accepts POSTs only from the published archive, stores no contributor email or IP address in the queue and limits submissions to 20 new rows per minute and 1,000 pending items in total. Review and remove unneeded items regularly.
- The local test suite runs without any production credentials. The live form only targets the production service on the archive domain. The development preview at 127.0.0.1:5178 can use a separate loopback simulator at 127.0.0.1:5194. Never use real suggestions in that simulator.
