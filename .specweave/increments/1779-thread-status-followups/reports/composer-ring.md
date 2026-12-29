# Composer ring · AC-07

Reconstructed on December 28, 2026 from Persi source. The original M5 screenshot and report are absent from umbrella main. This identifies the control from its position and implementation. The original pixels could not be compared.

At [#1532](https://github.com/anton-abyzov/persi/pull/1532) the composer renders the context window meter immediately before the primary actions at lines 1508–1518. [The current composer](https://github.com/anton-abyzov/persi/blob/0c5a32ebda3d04b2fcea78a1a32ba00fabc28b43/apps/web/src/components/chat/ChatComposer.tsx#L1534-L1552) still feeds the meter the context snapshot and passes run state separately to the action buttons.

[The meter](https://github.com/anton-abyzov/persi/blob/0c5a32ebda3d04b2fcea78a1a32ba00fabc28b43/apps/web/src/components/chat/ContextWindowMeter.tsx#L22-L88) draws a muted circle and a second arc whose length reflects token usage. Its accessible name describes context use. The short transition changes the arc as usage changes. It has no spinning animation or run-state input. This control can remain visible on an idle thread without indicating work. No busy-state fix is warranted for this ring.
