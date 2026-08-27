import { writeFileSync } from "node:fs";
import { buildSearchIndex } from "../lib/search-index";
import { portalInbox, adminInbox } from "../lib/mock-features";

writeFileSync(
  "demo/search-index.json",
  JSON.stringify({ portal: buildSearchIndex("portal"), admin: buildSearchIndex("admin") })
);
writeFileSync(
  "demo/inboxes.json",
  JSON.stringify({ portal: portalInbox, admin: adminInbox })
);
console.log("data written");
