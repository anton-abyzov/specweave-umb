# Startup failure and installed m4 check

On November 30, 2026, the service health endpoint stayed at HTTP 200. The app could not reuse its saved login and the app-restart lease refused the new pairing credential. The root gate timed out before the lease expired. PR #1093 changes the pairing admission rule and makes the window retry transport failures and follow the current service address.

On December 1, 2026, the m4 app and service were both on Stable 1.1.12, which contains #1093. The retained captures show two app reopens and one real service restart. The app showed the startup dialog, logged backend-ready and opened without the error screen. The separate fleet verification reported an m3 management HTTP 401 and a missing Windows download link. Its m4 checks passed.

- [Merged PR #1093](https://github.com/anton-abyzov/specwithcode/pull/1093)
- [November 30 event analysis](/Users/antonabyzov/.specwithcode/m4/evidence/fetch-session-state-2026-11-30/userdata-folder-and-install-hold.md)
- [December 1 captures and release verification](/Users/antonabyzov/.specwithcode/m4/evidence/fetch-session-state-2026-11-30/proof-1.1.12/README.md)
