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

I recommend AWS Lightsail as the next managed adapter. AWS leads the worldwide cloud infrastructure market, which is a distribution argument for AWS and says little about Lightsail's own VPS share. Lightsail publishes a Linux IPv4 bundle from $5/month with 512 MB RAM. That is an entry price; measure install and thread memory on a larger bundle before choosing a default. Its CreateInstances API accepts userData, tags, a region-specific availability zone and a bundle ID. Its snapshot APIs fit the existing sleep/wake design. Regions include Northern Virginia, Frankfurt, Mumbai, Tokyo and Sydney. The main integration difference is AWS IAM and signed regional API requests. Verify bundle availability per region and snapshot charges when implementing.

- https://aws.amazon.com/lightsail/pricing/
- https://docs.aws.amazon.com/lightsail/2016-11-28/api-reference/API_CreateInstances.html
- https://docs.aws.amazon.com/general/latest/gr/lightsail.html

Generic VPS onboarding already exists as Connect via SSH. It uses the user's system SSH, pinned host trust and noninteractive key authentication to install and enroll a Linux host. Later worker traffic uses Connect. This works for an existing VPS without integrating the provider's billing or lifecycle API.
