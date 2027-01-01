---
iteration: v0.3.0
proof: `apps/desktop/src/lib/tenant/tests/router.test.ts` "creating a tenant returns it with its fields", `apps/desktop/src/lib/tenant/tests/router.test.ts` "creating a tenant with a national id already in use is rejected", `apps/desktop/src/lib/tenant/tests/router.test.ts` "deleting a tenant that has a contract is rejected"
---
# Keep each tenant once, with name, ID and phone

You record a tenant by name, Saudi mobile number, and national ID or iqama number. A badly written number is refused,
and so is an ID or a phone that another tenant already has. A tenant who has contracts cannot be deleted.
