# Resource Request System Teams test

This repository tests the `teams-integrated-authorization` workflow on the
Resource Request System before any change to production
(`jonpedder/resource-asset-management`, which is unchanged). It is a fresh copy
of production commit `8888451`, published at
`https://jonpedder.github.io/resource-request-teams-test/`.

## What differs from production

| Area | Test copy |
| --- | --- |
| ArcGIS OAuth client | Test client `G0v7gtANMj18q3sy` (`app-config.json`, `src/teams-oauth.js`, `src/teams-child.js`) |
| Teams app | New app ID `0d297f4c-d281-4536-98f5-1f4ad248098b`, named **Resource Request Teams Test** |
| Browser storage | Own keys and SDK namespace (`resource-request-teams-test-*`), so it does not share sign-in or settings with production on `jonpedder.github.io` |
| Data | Reads the live feature service and Workflow Manager. `src/test-read-only.js` blocks feature edits, Workflow Manager changes and workflow notifications. Expect an error if you try to submit, approve or advance a request |
| Sign-in | Teams host renews the ArcGIS session (below) |

The inherited `deployment/` scripts target the production ArcGIS items and OAuth
registration. Do not run them from this repository.

## Sign-in and session renewal

The Teams tab opens `teams-host.html`, which signs in once with the ArcGIS
authorization-code flow and passes the credential in memory to Operations,
Approval and Settings.

- ArcGIS access tokens last 30 minutes. The host asks for a refresh token
  limited to 12 hours (`refreshLifetimeMinutes = 720`, `expiration=720`), so
  users sign in about once a day.
- The host renews the access token 5 minutes before it expires. Because
  browsers can delay timers in background tabs, it also checks when the tab
  becomes visible, when Teams resumes the app and whenever a page asks for the
  credential, and renews an expired token before deciding to sign out. If
  ArcGIS cannot be reached it retries every minute.
- The SDK sign-in state and the refresh token are saved in browser storage so a
  reloaded or resumed tab restores without signing in. ArcGIS refusing the
  refresh token signs the user out once. Signing out removes the saved state
  and revokes the refresh token.
- The host registers the Teams suspend and resume handlers so Teams desktop can
  keep the app cached when switching tabs.

Storage risk: pages on `jonpedder.github.io` share one browser origin, so any
page there could read the saved refresh token. The 12-hour limit and
revocation on sign-out reduce, but do not remove, that risk.

## Before installing (owner)

1. Add these redirect URIs to the **test** OAuth registration
   (`G0v7gtANMj18q3sy`). Keep its existing redirects:
   - `https://jonpedder.github.io/resource-request-teams-test/teams-oauth-callback.html`
   - `https://jonpedder.github.io/resource-request-teams-test/oauth-callback.html`
   - `https://jonpedder.github.io/resource-request-teams-test/` (standalone use)
   - `https://jonpedder.github.io/resource-request-teams-test/index.html`
   - `https://jonpedder.github.io/resource-request-teams-test/approval.html`
2. Confirm the test client's users can read the Resource Request feature
   service and Workflow Manager item.

## Install in Teams

1. Use `Resource-Request-Teams-Test-v1.0.0.zip`, or zip `teams-app/manifest.json`,
   `teams-app/color.png` and `teams-app/outline.png` with the files at the ZIP
   root.
2. In Teams, select **Apps** > **Manage your apps** > **Upload an app** >
   **Upload a custom app**, choose the ZIP and select **Add**.
3. Open **Resource Request Teams Test**, select **Sign in with ArcGIS**, and
   confirm Operations opens.
4. Optional: in a standard channel select **+**, choose the app and **Save**.
   Each channel tab signs in separately.

## Test plan

Record the date, time, Teams client and result for each step.

1. **Navigation**: move between Operations, Approval and Settings without
   another sign-in.
2. **Read-only**: try to submit or advance a request and confirm it is refused
   with "Edits and workflow changes are disabled in this Teams test copy."
   Approval normally saves a workflow status sync when it verifies a request,
   so it may show the same message; that is expected here.
3. **Tab switch**: switch to another Teams app and back after 5 minutes. The app
   should still be open.
4. **Long idle**: leave the app open but in the background for more than 30
   minutes (an hour is better), then return. The app should stay open or
   reload without the "Your session expired" screen. Repeat in Teams on the web
   and Teams desktop; they keep separate storage.
5. **Reload**: refresh the tab and confirm it restores without sign-in.
6. **Sign out**: sign out from the app and confirm the sign-in screen returns
   and a reload does not restore the session.

If any step fails, note the time and the message shown; do not collect tokens
or raw network logs.

## Test results

December 23, 2026, Teams desktop (Windows), personal app, test client
`G0v7gtANMj18q3sy` (shown as "Test client id" on the ArcGIS sign-in page).

| Time | Step | Result |
| --- | --- | --- |
| 12:15 | Install and sign in | Package uploaded and added. **Sign in with ArcGIS** opened the publicsafety.maps.arcgis.com popup; after sign-in Operations loaded 1000 resources. |
| 12:16 | Navigation | Operations → Approval → Settings → Operations opened signed in each time. Pages briefly show their own "Sign in to continue" screen with the button disabled while they check the stored session, then open. (Since replaced: pages now show "Checking your ArcGIS session…" and the Teams host shows "Restoring your ArcGIS session…"; the sign-in button only appears when no session can be restored.) |
| 12:16 | Read-only | Approval showed "Edits and workflow changes are disabled in this Teams test copy." and offered no workflow actions. |
| 12:21–12:28 | Tab switch | Switched to Chat for 6 minutes. Teams drops the unpinned app from the app bar, so it was reopened from **View more apps**; it restored signed in and reloaded data. |
| 12:28 | Reload | **More actions** > **Reload app** restored the session without sign-in (Operations: OPERATIONAL, 1000 resources, updated 12:28:21 PM). |
| 12:28– | Long idle | App left in the background (Chat open). Windows locked before 13:08, so the return check is pending. |
| — | Teams on the web | Not yet run. |
| — | Sign out | Not yet run. |
