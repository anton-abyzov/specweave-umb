# Prevent prolonged update readiness checks after a service restart

The M4 1.3.2 receipt records 4.659 seconds until the new service answered and a further 364.239 seconds until verification failed. A change in scheduled_task_runners forced the full database path. The receipt identifies neither the changed column nor the last failed snapshot.

## Acceptance criteria and tasks

- [x] Guard incoming routine writes with update admission while allowing status requests. Verify refusal and retry with a synthetic peer and install gate.
- [x] Prevent identical routine reconciliation writes from changing runner timestamps or definition rows. Exercise unchanged and changed records against synthetic SQLite through the runner record API.
- [x] Once a phase exhausts its estimate, show elapsed progress without the frozen remaining time. Exercise combined and service-only updates in the web view tests.
- [x] Distinguish snapshot failure after service readiness from a service startup timeout. Record attempt count and failure class without row contents. Verify on the synthetic helper.
- [x] Compare historical receipts, preserve logs and report limits of attribution. Keep every database continuity and rollback check intact.
