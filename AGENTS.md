<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Rewarded-ad credits are granted only by the AdMob SSV callback (/api/public/admob/ssv, signature-verified) to the owner of a server-issued one-time ad session passed as SSV custom_data; the client never grants them or picks the recipient. Why: client claims and user ids can be forged.
- Android releases use R8 minification and resource shrinking with the optimized default rules; retain library consumer rules and WebView bridge annotations rather than blanket SDK keep rules. Why: protect native integration while allowing effective release optimization.
- Flip profit math and haul sorting live in src/lib/flip.ts (tested in flip.test.js); UI only renders it. Why: fee rules stay testable in one place.
- Welcome-credit amounts are shared through src/lib/credits.ts for UI and Pi signup, with a matching database migration and rollback integration test for standard signup. Why: every signup path and displayed amount must stay aligned.
- Account deletion handlers replace all backend failures with generic errors; regression tests inject failures into both handlers. Why: callers must not receive internal database or authentication details.
- The payment environment used to check a subscription before waiving credits is derived on the server (serverPaymentsEnvironment in src/lib/credits.server.ts), never taken from request input. Why: callers could otherwise pick test subscriptions to skip paying.
