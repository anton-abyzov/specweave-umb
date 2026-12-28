---
title: Cursor is now Grok Build. What SpecWithCode should change
date: December 4, 2026
status: investigation only, no code changed
app-ref: repositories/anton-abyzov/specwithcode origin/main 58ad336d1 (release 1.1.30)
---

# Cursor is now Grok Build: what SpecWithCode should change

## Verdict

The owner's reading is right about the brand and half right about the technology.

- **Confirmed:** on November 30, 2026 Cursor was renamed Grok Build. It is one product name with one unified terminal CLI (`grok` 2.x).
- **Still two things underneath:** the Cursor account and the Grok (X Subscription) account are merged only if the person chooses to, the Cursor SDK is still published as `@cursor/sdk`, and the ACP registry still lists `cursor` and `grok-build` as separate agents.

**Recommendation:** show one provider, "Grok Build", in every list, with two ways to connect under it (the `grok` CLI, and a Cursor account through the SDK). Keep the internal ids `cursor` and `grok` as they are. That needs no data migration. Do not merge or rename the ids now.

## 1. What happened (sources)

The owner is SpaceX, not xAI as a separate company. The pages sign as "SpaceXSI" (SpaceX Super Intelligence LLC).

| Fact | Status | Source |
|---|---|---|
| "Today, we're bringing SpaceXSI's and Cursor's AI coding products together under one name: Grok Build." "Cursor becomes the Grok Build desktop app". "The Grok Build TUI becomes its companion terminal product, now with Cursor's agent harness and third-party models built in." | Confirmed, official, November 30, 2026 | https://grok.com/news/cursor-is-now-grok-build |
| SpaceX finished buying Cursor in August 2026 | Confirmed, official ("Cursor is now a part of SpaceX", August 14, 2026) | https://cursor.com/blog |
| Price of $60 billion in stock, Anysphere, Inc., closed August 14 | Secondary only (Wikipedia, The Decoder). Secondary pages disagree on what happened on June 16 versus August 14 | https://en.wikipedia.org/wiki/Cursor_(company) |
| One CLI: Grok Build 2.0.5 "unifies the Grok Build terminal interface with Cursor's upgraded agent harness"; latest is 2.0.9 (December 3) | Confirmed, official | https://grok.com/product/build/changelog |
| "Command-line and API automations calling `agent` will keep working as written." | Confirmed, official | announcement |
| Tag `@Build` instead of `@Cursor` in Slack, GitHub, Linear, Jira from December 7 | Confirmed, official. Whether `@Cursor` stops on that date is not stated | announcement |
| Account unification is optional and permanent: "Switching is optional. If you don't switch, your current plan continues". Legacy Cursor plans "keep working as they are" | Confirmed, official | https://docs.grok.com/x-subscription/unify-accounts , https://docs.grok.com/x-subscription/do-i-have-to-switch |
| OpenAI models stay available after a dispute | Mixed: the changelog and pricing page list OpenAI models; the dispute and deal come from news sites only | https://grok.com/product/build/changelog , https://devops.com (not readable, HTTP 403) |
| A jointly trained model | Rumor, one secondary source | not relied on |

### The two command-line tools today

| | New unified CLI | Legacy Grok CLI | Legacy Cursor CLI |
|---|---|---|---|
| Version | 2.x (`grok --version` starts with `2.`) | 1.0.x, still shipping (1.0.104 on December 4) | 2026.12.02 |
| Install | `curl -fsSL https://x.ai/cli/unified/install.sh \| bash` | `curl -fsSL https://x.ai/cli/install.sh \| bash`, npm `@xai-official/grok` | `curl https://cursor.com/install` (still serves the old CLI) |
| Commands | `grok`, `agent`, and `cursor-agent` when that name is free | `grok`, `agent` | `agent`, `cursor-agent` |
| Move to 2.x | n/a | `grok update --channel unified` | `cursor-agent update --channel grok` |
| ACP | `grok agent stdio`; `grok acp` alias | `grok agent stdio` | `cursor-agent acp` |
| Sign-in | `grok login` (unified chooser, imports a Cursor login), `--device-auth`, `XAI_API_KEY` | `grok login`, `XAI_API_KEY` | `agent login`, `CURSOR_API_KEY` |

Checked directly on the public npm registry (December 4, 2026):

- `@xai-official/grok`: `latest` is 1.0.100, `alpha` is 1.0.104. There is no 2.x on npm, so an npm install gives the legacy line. That a plain `grok update` also stays on it is inferred from the migration page (which requires `--channel unified`), not tested.
- `@cursor/sdk`: `latest` is 1.5.4, published December 3, 2026, not deprecated, not renamed. The app pins 1.0.35. Its docs are now titled "Grok Build TypeScript SDK" (https://cursor.com/docs/sdk/typescript redirects to https://docs.grok.com/build/agents-window/sdk/typescript).
- ACP registry: `grok-build` runs `npx @xai-official/grok@1.0.104 agent stdio`; `cursor` runs `cursor-agent acp` version 2026.12.02. Both entries exist.

Included models (docs.grok.com pricing page): Grok 4.7, 4.6, 4.5 and Composer 2.5. Anthropic, Google, OpenAI and Meta models are billed from prepaid credit on Premium and above. Usage is at grok.com/dashboard.

**Not answered by any official page:** end-of-support dates for either legacy CLI, whether the SDK's npm package will be renamed, what happens to Cursor API keys after unification, and whether the registry entries will merge.

## 2. How the app models it today

App paths are relative to `repositories/anton-abyzov/specwithcode` at `origin/main` `58ad336d1`.

Three identities for what is now one product:

| Identity | What it runs | Shown as |
|---|---|---|
| Driver `cursor` (`apps/server/src/provider/Drivers/CursorDriver.ts`) | `@cursor/sdk` 1.0.35, browser sign-in or `CURSOR_API_KEY` | "Cursor" |
| Driver `grok` (`apps/server/src/provider/Drivers/GrokDriver.ts`) | the `grok` binary over ACP (`agent stdio`), default model slug `grok-build` | "Grok" |
| Registry agent `grok-build` (`apps/web/src/components/settings/FeaturedAcpProviders.tsx:98-100`) | `@xai-official/grok` pinned by the registry | "Grok Build" |

The names already disagree with each other. Grok is "Grok" in settings (`packages/contracts/src/model.ts:246`, `apps/web/src/components/settings/providerDriverMeta.ts:82`), "Grok Build" on the Usage pages (`apps/web/src/components/usage/usageProviders.ts:28`, `apps/mobile/src/features/usage/usageProviders.ts:20`) and "Grok CLI" on the marketing page (`apps/marketing/src/pages/index.astro:95`). The Cursor usage pool is already described as "The X Subscription pool, shared with the Grok apps and X" (`packages/shared/src/usageLimits.ts:59`).

On M5 both `providers.cursor` and `providers.grok` are saved as disabled, and no `grok`, `agent` or `cursor-agent` command is installed. So nothing was tested live here.

Other products faced the same choice (see `.specweave/increments/1617-t3-code-comparison-campaign/reports/t3-code-features.md` and `other-products.md`): one relabelled its Cursor driver as Grok Build and kept the old Grok kind as a legacy entry; another replaced its Cursor agent and left existing Cursor threads unavailable. The second outcome is the one to avoid.

## 3. Recommendation, in three steps

### Step A. One name everywhere (no stored data touched)

Show "Grok Build" as one provider. Inside it, two connection choices:

- **Grok Build CLI**: the `grok` command, signed in with a SpaceXSI / X Subscription account or `XAI_API_KEY`. This is today's `grok` driver.
- **Cursor account (SDK)**: for people on a legacy Cursor plan or with `CURSOR_API_KEY`. This is today's `cursor` driver.

The registry card stays as the "no CLI on this machine" install route, inside the same entry.

Files:

- Names: `packages/contracts/src/model.ts:241-246` (`PROVIDER_DISPLAY_NAMES`), `apps/web/src/components/settings/providerDriverMeta.ts:64-84`, `apps/web/src/components/chat/HarnessDescription.tsx:71-72`, `apps/server/src/provider/Drivers/CursorDriver.ts:91,111,137`, `apps/server/src/provider/Drivers/GrokDriver.ts:93`.
- Add provider dialog: `apps/web/src/components/settings/AddProviderInstanceDialog.tsx:503,535-539,624`, `AddProviderInstanceDialog.logic.ts:46-55`, `FeaturedAcpProviders.tsx:32-35,98-112`, `AcpRegistrySearchStep.tsx:51-52,214`, `apps/web/src/providerQuickSetup.ts:25,35,45,284-287`.
- Onboarding: `apps/web/src/onboarding/providerReadiness.logic.ts:89-92,130-131,183-184`.
- Usage labels and filters: `apps/web/src/components/usage/usageProviders.ts:27-33`, `apps/mobile/src/features/usage/usageProviders.ts:20-21`, `apps/web/src/components/studio/hostLimitsModel.ts:116`, `apps/web/src/components/usage/subscriptions/providerGroups.ts:42-43`. Keep two usage rows: a non-unified person has two separate pools.
- Logos: one Grok Build mark for both (`apps/web/src/components/ProviderLogo.tsx`, `ProviderLogoMarks.tsx`, `apps/mobile/src/components/ProviderIcon.tsx:115,131`, iOS `SWCSync/ThreadIdentity.swift:59`, Android `ui/components/ProviderMark.kt`, image sets `cursor.imageset`, `grok.imageset`, `provider_cursor.png`, `provider_grok.png`). The current Grok Build logo must be fetched from the vendor first (provider-logo rule).
- Phrases: 8 language files, about 20 lines each (`apps/web/src/i18n/phrases/*.ts`).
- Docs: `docs/user/cursor.md`, `docs/studio/copilot-and-grok.md:27-33`, `docs/providers/harnesses.md:14-15`, `docs/user/install.md:340-341,378-380`, `docs/user/usage.md:9,23-28`, `docs/user/providers-acp.md:16-17,74-75`, `README.md:204`, `docs/README.md:23`.
- Marketing and sibling repos: `apps/marketing/src/pages/index.astro:95` and its `harnesses/` and `95/providers/` images; specweave `docs-site/src/data/tools.ts:23,26`, `docs-site/docs/studio/harnesses.md:16-17`, `README.md:7,27,31`; vskill `src/agents/agents-registry.ts:244-261` (parent "Anysphere") and `865-879` ("Grok CLI", parent "xAI"); vskill-platform `src/lib/agent-data.ts:12`.

Three cautions for Step A:

- **Label collision.** The `grok` driver's built-in model is already named "Grok Build" (`apps/server/src/provider/GrokProvider.ts:65-71`), and the thread label strips the provider name from the model name (iOS test: `withoutMaker("Grok Build", harness: "Grok") == "Build"`, `apps/ios/SWCKit/Tests/SWCSyncTests/ThreadIdentityTests.swift:40`). With the provider also called "Grok Build" the label could read "Grok Build · Grok Build" or lose the model name. The built-in model needs a new display name (for example "Default") and the label rules on web, iOS and Android need a test. Not checked beyond that one test.
- **Saved names win.** An instance with a saved `displayName` keeps it (`displayName ?? "Cursor"` in the drivers). On M5 the registry instances store one ("GitHub Copilot", "Gemini CLI"), the default built-in ones do not. So a relabel reaches default `cursor` and `grok` instances, while renamed instances and an existing `acpRegistry_grok_build` keep what they say. That is acceptable and touches no data.
- **Same lists as increment 1571.** See section 4.

### Step B. Behaviour fixes (needs a live test on a machine with `grok` 2.x first)

1. **Install and update point at the legacy line.** The install hint is `https://x.ai/cli/install.sh` (`providerReadiness.logic.ts:89-92`) and the updater runs plain `grok update` with npm `latest` as the reference (`GrokDriver.ts:51-67`). npm `latest` is 1.0.100, so the app will never offer 2.x. Decide whether to move to `https://x.ai/cli/unified/install.sh` and `grok update --channel unified`.
2. **The native driver against `grok` 2.x is untested.** Spawn args (`agent stdio`, `--permission-mode`, `--always-approve`) and auth ids (`xai.api_key`, `cached_token`) in `apps/server/src/provider/acp/GrokAcpSupport.ts:21-65` match the 2.x docs on paper. The `x.ai/*` extension methods (`acp/XAiAcpExtension.ts`), `~/.grok/sessions` reads, the billing reader (`grokUsageLimits.ts:162`) and `grok models` parsing must be checked against 2.x.
3. **The featured card installs the registry's 1.0.104**, a legacy build (`acp/AcpRegistryLaunchPolicy.ts:9`). Fine for now; watch for the registry moving to 2.x.
4. **`cursor-agent` may now be the `grok` binary.** `apps/server/src/provider/providerDiscovery.ts:314` treats a `cursor-agent` command as "Cursor is here", and `providerReadiness.logic.ts:130` tells people to run `cursor-agent login`. The Cursor version rule expects a date (`model-manifest.json:41-48`, `>=2026.05.09`, `providerCompatibility.ts:70-74`); if a version from the unified CLI ever reaches it, `2.0.9` will not match. Whether the SDK driver feeds a CLI version into that rule was not traced.
5. **Cursor SDK pin is 1.0.35**, latest is 1.5.4. Update and re-record the replay fixture.
6. **Stale links and sign-in text.** `setupDocsUrl` `https://cursor.com/docs/sdk/typescript` (`providerDriverMeta.ts:69`) still works through a redirect; point it at docs.grok.com. `packages/shared/src/providerUsageLinks.ts:25` points at cursor.com/dashboard; unified accounts bill at grok.com/dashboard. Sign-in text says `cursor-agent login` in two places and `agent login` in three.
7. **Possible double counting.** A unified account has one weekly pool, which the app would show once under Cursor and once under Grok.

### Step C. Merging or renaming the ids: do not do it now

Renaming `cursor` to `grok`, or folding both into one driver, is a data migration and needs the owner's approval. What it would touch on every machine:

- `settings.json`: `providers.cursor`, `providers.grok`, `cursorKeychainUsageEnabled`, instance ids `cursor`, `grok`, `acpRegistry_grok_build`, each instance's `driver` (`packages/contracts/src/settings.ts:2423-2424,2456`).
- The Cursor sign-in secret, keyed by a SHA-256 of the driver name plus the instance id (`apps/server/src/provider/ProviderCredentialStore.ts:16-19`, binding `["cursor", ["cursor"]]` at line 35). A renamed driver computes a different key, so every Cursor instance would be signed out unless the secret is moved.
- SQLite thread and session rows that store the provider name, and `serverSettings.ts:1548,1554`, which queries `provider_name IN ('cursor','grok','opencode')`.
- Usage history and the usage enum shared between machines and phones (`packages/contracts/src/usage.ts:37-38`), `team-rules.json` in project repos (`packages/shared/src/teamRules.ts:110-111`), browser-stored composer drafts.
- Version skew: providers are per machine and machines update at different times, so an old machine would not know the new id. Running threads on `grok` with model `grok-build` would need to keep resolving.

There is also no technical reason yet: the two paths use different programs, different credentials and, for people who have not unified, different plans. Revisit when the vendor ends the legacy Cursor plans, renames the SDK or merges the registry entries.

### Leave alone

"Cursor" as an editor to open files in (`packages/contracts/src/editor.ts:24-30`), as an MCP and skills target (`nativeConnections.ts:37,83`, `~/.cursor/mcp.json`, `.cursor/skills` in the app and vskill) and the specweave Cursor adapter. No source says the desktop app's `cursor` command, URL scheme or `.cursor` folders changed. Recheck after the desktop app's wider rollout.

## 4. Earlier decisions this meets

- **1571, provider names and logos (active, last touched December 4, 2026).** It reworks the same provider lists and filters (names the real provider behind ACP Registry, adds logos, hides providers not in use). Step A should be folded into 1571 or sequenced right after it, by the same owner, to avoid two threads editing `usageScope.ts`, the usage label maps and the logo components at once.
- **1415, one switch per usage reader (backlog), and the provider-accounts decision of November 18, 2026.** The owner chose "Keep, each behind its own switch" for the Cursor, Grok and OpenCode Go readers. A single "Grok Build" entry still has two readers with two tokens (`api2.cursor.sh` and `cli-chat-proxy.grok.com`), so it keeps two switches.
- **An account is a provider instance** (1397). One "Grok Build" entry with two connection choices fits that: each choice is still its own instance with its own sign-in.
- **Provider logo rule** (marketing and brand rules): the correct current vendor logo wherever a provider is named. After the rename that is the Grok Build mark for both paths.
- **Providers are per machine and never synced.** A relabel ships with the app version, so machines on an older version keep showing "Cursor" and "Grok" until they update. No id changes, so nothing breaks across versions.

## 5. Open questions for the owner

1. Approve Step A (one "Grok Build" entry, two connection choices, ids unchanged)?
2. Which machine gets `grok` 2.x for the Step B test? M5 has Grok and Cursor turned off and no CLI. m1 runs the Grok CLI (noted in `apps/server/src/provider/grokBinaryPreference.ts`, December 4, 2026), so it is the natural candidate; moving it is reversible with `grok update --legacy-stable`.
3. Wording for the Cursor-account path: "Cursor account (SDK)" keeps a retired brand name on screen, but it is what legacy-plan holders still have.

## 6. Limits of this investigation

- Web facts were read through fetch helpers. The anchors are grok.com, docs.grok.com, cursor.com and the npm registry; x.ai/news, npmjs.com pages and devops.com were not readable.
- No CLI was installed or run. Step B items are from reading code and docs.
- The app database was not queried (the `specweave-studio` command is not on PATH in this shell), so the count of existing threads per provider is unknown.
- Whether usage history files store the provider string on disk was not traced.
