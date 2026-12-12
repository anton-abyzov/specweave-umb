# Persi usage limit provider attribution and fallback

## Problem

A review on a second Copilot instance received a monthly quota refusal. The recovery card showed only a logo and an inferred reset. More reviews went to the refused model while the same model worked on another subscription.

## Scope

Identify the account and reset source, respect exact refusals on review launch and keep fallback on eligible Review sources. No live settings, account, migration, paid routing or hold changes.

## Acceptance Criteria

- [x] AC-01: Automatic review picks skip held instance and model pairs even when a usage read appears healthy. A sibling subscription remains eligible.
- [x] AC-02: A stopped review uses eligible same-model Review sources in order under Switch. Preserve Wait, Ask, user picks, exclusions, denials and family locks. Re-evaluate fresh reads on the same sweep.
- [x] AC-03: The recovery card names the failed instance, distinguishes a monthly estimate and describes the next action without promising a move over a manual pick.

## Approach

Use the existing source holds in both review launch paths. Resolve review alternatives before the generic account search and retain admission checks. Use the stopped run for card identity. Verify with private fixtures and focused builds.

## Decisions

### Asked

- none

### Defaulted

- Use the configured account label. A provider login observed later cannot establish a historic identity.

### Open

- none

## Tasks

### T-01 Honor scoped holds and review order
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/packages/shared/src/adversarialReview.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/providerFallback.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/OrchestratorMcpService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/review/reviewDelegation.ts, repositories/anton-abyzov/specwithcode/apps/server/src/review/AdversarialReviewService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/review/reviewDelegation.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProviderFallbackWorker.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProviderFallbackWorker.limitReply.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProviderFallbackWorker.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/review/reviewerUsageRefresh.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/review/reviewDelegation.test.ts apps/server/src/orchestration-v2/ProviderFallbackWorker.limitReply.test.ts

### T-02 Attribute the recovery card to the failed run
- AC: AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/ChatView.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/UsageLimitRecoveryBanner.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/UsageLimitRecoveryBanner.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/messages/de.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/messages/en.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/messages/es.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/messages/fr.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/messages/ja.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/messages/ko.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/messages/pt.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/messages/ru.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/messages/zh.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/usageLimitReply.ts | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/components/chat/UsageLimitRecoveryBanner.test.tsx

### T-03 Keep the running review model first across expanded tracks
- AC: AC-02 | Files: repositories/anton-abyzov/specwithcode/packages/shared/src/providerFallback.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProviderFallbackWorker.limitReply.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProviderFallbackWorker.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProviderFallbackWorker.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/orchestration-v2/ProviderFallbackWorker.limitReply.test.ts apps/server/src/orchestration-v2/ProviderFallbackWorker.test.ts

### T-04 Respect manual choices and reviewer eligibility on the recovery card
- AC: AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/ChatView.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/UsageLimitRecoveryBanner.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/UsageLimitRecoveryBanner.test.tsx, repositories/anton-abyzov/specwithcode/packages/shared/src/reviewPolicy.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/reviewPolicy.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/reviewFallbackLock.ts | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/components/chat/UsageLimitRecoveryBanner.test.tsx packages/shared/src/reviewPolicy.test.ts
