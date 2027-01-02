# Hetzner cloud control

Source inspected at app commit c29d226dd. Increment 1648 calls for a mocked Hetzner API contract test. The checkout contains that fake and its adapter tests. I found no receipt for a live two-controller test with the EasyChamp Claude subscription.

```mermaid
flowchart LR
  M[M5 broker and local Hetzner token] -->|HTTPS create with cloud-init| H[Hetzner API]
  H --> V[Linux VM and its own identity key]
  V -->|outbound enrollment with one-use code| M
  M -->|Connect account authorization| C[Connect relay]
  V -->|outbound tunnel and proof of identity| C
  M -->|scoped fleet access via Connect| V
  B[Second paired computer] -. separate grant via Connect .-> V
  V -->|Claude CLI sign-in on this VM| A[EasyChamp Claude account]
```

M5 creates the VM with its Hetzner project token from the login Keychain or server-private secret store. Cloud-init installs the checked release and provisions a service user. The broker supplies Connect account authorization during enrollment. The VM signs with its own identity key and returns an invitation bound to the creating coordinator. The enrollment code expires after 30 minutes and is single-use. The dashed connection and Claude sign-in are test targets, not observed connections.

The second computer can open a connected environment under its client grant. For a direct agent launch it needs its own fleet management relationship and worker grant from the VM. Same-account machines can grant this from Settings. The worker enforces project, sign-in and maximum access limits. A Full access worker operates with the Linux service user's permissions. The Hetzner lifecycle controls stay on M5. Neither the Hetzner credential nor a shared SSH private key needs to travel to the second controller. A Claude subscription must be signed in through the provider on the worker.

Implementation and operator reference (relative to the app repository): apps/server/src/cloudEnvironments/CloudEnvironments.ts, cloudInit.ts and hetzner/HetznerCloudProvider.ts in that directory, docs/user/add-a-machine.md, docs/user/cloud-environments.md and docs/user/linux-worker.md.

## Next provider

Research and verification ran on December 10, 2026. All prices are list prices without VAT. Hourly figures are the provider's own unless marked "derived". Hetzner is the baseline and was not re-priced here.

| Provider | Cheapest ~4 GB/month | Hourly | Regions | API fit | Snapshot cost |
|---|---|---|---|---|---|
| **Vultr** | $20 (vc2-2c-4gb, 2 vCPU, 80 GB, IPv4 included). São Paulo $30. | $0.027 (capped near $20/mo) | 33 regions on 6 continents. The plan runs in 31 of them. | Strong. Bearer key, `user_data`, `?tag=` filter, unauthenticated price API. | $0.05/GB-month on compressed size. Snapshots work in every region. |
| **DigitalOcean** | $24 (Basic Regular, 2 vCPU, 80 GiB, IPv4 included) | $0.03571 (per-second billing) | 16 datacenters. Only 10 to 12 offer the $24 Basic plan. | Strong. Scoped PAT, `tag_name` filter, `price_hourly` in `/v2/sizes`. | $0.06/GB-month, $0.01 minimum |
| **AWS Lightsail** | $24 with IPv4, $20 with an IPv6-only bundle | About $0.033 / $0.027 (derived from monthly / 730) | 19 regions. 4 are opt-in. One endpoint per region. | Good lifecycle, weak auth: SigV4 key ID plus secret, no tag filter on list calls, monthly prices only. | $0.05/GB-month, billed on changes |
| **Akamai (Linode)** | $24 (Linode 4 GB). Jakarta $28.80, São Paulo $33.60. | $0.036 | 33 core regions | Good, apart from images: they capture from a disk ID and default to a 6 GB cap. | About $0.10/GB-month (derived from price tiers), uncompressed |
| **Scaleway** | About €19.11 (about $22): DEV1-M €14.74, IPv4 €3.65, 20 GB disk €0.72. ARM: BASIC2-A2C-4G €16.79 plus a Block volume. | About €0.026 total | Europe only: Paris, Amsterdam, Warsaw, Milan | Good, but `user_data` needs a separate PATCH. Auth needs a secret key plus a project ID. Many resources must be cleaned up separately. | About €0.036/GB-month |
| **OVHcloud** | About $15.88 (d2-4 $13.50 plus IPv4 $2.33 plus a small snapshot) | About $0.0276 with IPv4 | EMEA, North America, APAC. Which regions offer d2 is unconfirmed. | Weakest. No labels on instances. OAuth client credentials with a token that lasts about 1 hour. Separate EU, CA and US hosts. | About $0.0122/GB-month |

### Recommendation: Vultr

1. **It maps to Persi's existing Hetzner flow call for call.** `POST /v2/instances` takes `user_data`, `tags` and `snapshot_id`. `GET /v2/instances?tag=` finds Persi's servers. `POST /v2/snapshots` and `DELETE` complete the sleep and wake loop. The user pastes one bearer key.
2. **It is the cheapest 4 GB plan with a single pasteable token.** $20/mo, or $0.027/h, with IPv4 included. DigitalOcean, Lightsail and Akamai all start at $24. OVHcloud and Scaleway cost less but need heavier auth and more cleanup.
3. **It has the widest reach.** 33 regions include India, Japan, Korea, Australia, South America, Mexico, Israel and South Africa. That covers the users Hetzner serves poorly.
4. **Its snapshots are global and cheap.** A snapshot taken in one region can wake in any region. Billing uses the compressed size, so a mostly empty disk should cost well under $1/mo while asleep (our estimate).
5. **Persi can read prices without the user's key.** `GET /v2/plans` and `/v2/regions` need no auth and return `hourly_cost`, `monthly_cost` and per-region overrides.

**Caveats to handle in setup.**

- **Key scope.** Tell the user to create an IAM service user whose policy covers instances, snapshots and plans, and to set an expiry on the key. We have not tested whether a policy can be narrowed to exactly those actions.
- **IP allowlist.** Each key has one. Tell the user to keep "Any IPv4/Any IPv6" on, or calls will fail from a changing home IP.
- **Snapshot timing.** Wait for the snapshot to reach `status=complete` before deleting the instance.
- **Account limits.** New accounts start low. Raising them needs usage history and a manual review by Support.
- **No ARM.** Plans are x86 only.

### Runner-up: DigitalOcean

DigitalOcean fits the API as well as Vultr does, and its auth is cleaner. Its tokens have documented custom scopes and an expiry the user chooses. It bills per second and publishes `price_hourly` directly. It ranks second for three reasons:

- It costs $4/mo more.
- Only 10 to 12 datacenters run the $24 plan. ATL1, RIC1 and MKC1 offer Premium CPUs only.
- Snapshots are region-bound and cost $0.06/GB-month.

Sleep should use a graceful `shutdown`, falling back to `power_off`, then snapshot, then destroy. The token needs these scopes:

- `droplet:create`, `droplet:read`, `droplet:update`, `droplet:delete`
- `image:create`, `image:read`, `image:delete`
- `snapshot:read`
- `tag:create`, `tag:read`
- `sizes:read`, `regions:read`

Test `snapshot:delete` against `image:delete` before relying on either.

Lightsail is next for teams that already use AWS. Auth is the blocker. It needs SigV4 signing and two pasted values, plus per-region endpoints and paging through every instance to match tags. Tag-based IAM conditions limit what a leaked key can reach, but they do not remove that friction. Akamai's 6 GB default image cap will likely break snapshots of a dev VM. Scaleway is the only one of the six with ARM, but it covers Europe only, which Hetzner already serves. OVHcloud has no instance labels.

### A generic "any VPS over SSH" option

It makes sense as a bring-your-own-host mode. It does not replace a cloud provider. Persi's existing Connect via SSH already does the hard part:

- It connects with system ssh and a pinned host key.
- It installs and enrolls a Linux host.
- It moves later traffic onto Persi Connect.

Labeling that path "any VPS" opens it to users of Contabo, Netcup, OVH VPS, a home server or a corporate VM, at no API cost to us. The limit is lifecycle. Without a provider API, Persi cannot create, snapshot, delete or wake the machine, and it cannot read prices. Sleep would not save money, because these hosts bill while stopped. The option should therefore be described as "always-on host, you manage the server", with no sleep button and no cost display. It also has a practical floor: 1 GB ran out of memory during install in this test. Persi now refuses cloud sizes under 2 GB (PR 1516); recommend 4 GB. Ship it as a renamed entry point to Connect via SSH, plus a RAM check before install. Do not build a generic lifecycle layer for it.

### Sources

**Vultr**

- https://api.vultr.com/v2/plans
- https://api.vultr.com/v2/regions
- https://docs.vultr.com/support/platform/billing/how-am-i-billed-for-my-servers
- https://docs.vultr.com/support/platform/billing/does-vultr-charge-for-stored-snapshots
- https://docs.vultr.com/products/storage/snapshots/faq
- https://docs.vultr.com/support/products/network/reserved-ips/are-reserved-ips-free
- https://docs.vultr.com/platform/api/manage-api-access-control
- https://docs.vultr.com/platform/api/current-user/new-api-key
- https://docs.vultr.com/platform/iam/policies
- https://docs.vultr.com/platform/iam/service-user/how-to-create-a-service-user
- https://docs.vultr.com/support/platform/billing/how-can-i-increase-my-account-limits
- https://docs.vultr.com/how-to-take-a-snapshot-and-redeploy-a-vultr-compute-instance
- https://github.com/vultr/govultr

**DigitalOcean**

- https://www.digitalocean.com/pricing/droplets
- https://docs.digitalocean.com/products/droplets/details/pricing/
- https://docs.digitalocean.com/products/snapshots/details/pricing/
- https://docs.digitalocean.com/products/platform/availability-matrix/
- https://docs.digitalocean.com/reference/api/reference/droplets/
- https://docs.digitalocean.com/reference/api/reference/droplet-actions/
- https://docs.digitalocean.com/reference/api/reference/snapshots/
- https://docs.digitalocean.com/reference/api/reference/sizes/
- https://docs.digitalocean.com/reference/api/create-personal-access-token/
- https://docs.digitalocean.com/products/snapshots/how-to/create-and-restore-droplets/
- https://docs.digitalocean.com/products/networking/reserved-ips/details/pricing/

**AWS Lightsail**

- https://aws.amazon.com/lightsail/pricing/
- https://aws.amazon.com/lightsail/faq/
- https://docs.aws.amazon.com/lightsail/latest/userguide/understanding-regions-and-availability-zones-in-amazon-lightsail.html
- https://docs.aws.amazon.com/general/latest/gr/lightsail.html
- https://docs.aws.amazon.com/lightsail/2016-11-28/api-reference/API_CreateInstancesFromSnapshot.html
- https://docs.aws.amazon.com/lightsail/2016-11-28/api-reference/API_Bundle.html
- https://docs.aws.amazon.com/lightsail/2016-11-28/api-reference/API_GetInstances.html
- https://docs.aws.amazon.com/lightsail/2016-11-28/api-reference/API_SetIpAddressType.html

**Akamai (Linode)**

- https://www.akamai.com/cloud/pricing/cpu
- https://www.akamai.com/cloud/pricing/images
- https://techdocs.akamai.com/cloud-computing/docs/capture-an-image
- https://techdocs.akamai.com/linode-api/reference/post-linode-instance
- https://techdocs.akamai.com/linode-api/reference/get-linode-types
- https://techdocs.akamai.com/linode-api/reference/post-personal-access-token
- https://techdocs.akamai.com/cloud-computing/docs/understanding-how-billing-works
- https://techdocs.akamai.com/cloud-computing/changelog/oct-28-2026-ipv4-limits
- https://techdocs.akamai.com/cloud-computing/changelog/jul-1-2026-new-billing-model

**Scaleway**

- https://api.scaleway.com/product-catalog/v2alpha1/public-catalog/products
- https://www.scaleway.com/en/docs/instances/reference-content/understanding-instance-pricing/
- https://www.scaleway.com/en/docs/instances/reference-content/instances-datasheet/
- https://www.scaleway.com/en/docs/instances/how-to/use-cloud-init/
- https://www.scaleway.com/en/docs/instances/api-cli/creating-backups/
- https://github.com/scaleway/scaleway-sdk-go/blob/master/api/instance/v1/instance_sdk.go

**OVHcloud**

- https://www.ovhcloud.com/en/public-cloud/prices/
- https://www.ovhcloud.com/en/public-cloud/regions-availability/
- https://eu.api.ovh.com/v1/cloud.json
- https://ca.api.ovh.com/v1/order/catalog/public/cloud?ovhSubsidiary=WE
- https://api.us.ovhcloud.com/v1/order/catalog/public/cloud?ovhSubsidiary=US
- https://docs.ovhcloud.com/en/guides/account-and-service-management/account-information/authenticate-api-with-service-account
- https://docs.ovhcloud.com/en/guides/public-cloud/compute/suspend-or-pause-an-instance
