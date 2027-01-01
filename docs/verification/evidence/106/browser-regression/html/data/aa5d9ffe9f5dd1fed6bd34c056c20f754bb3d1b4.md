# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: batch-b-workflow.spec.ts >> B1 actual local OCR hands recognized text to cleanup
- Location: e2e/batch-b-workflow.spec.ts:106:1

# Error details

```
Error: browserType.launch: Failed to launch the browser process.
Browser logs:

<launching> /Users/user/Library/Caches/ms-playwright/firefox-1555/firefox/Nightly.app/Contents/MacOS/firefox -no-remote -headless -profile /var/folders/6f/zq1s88vj7qjgk390n0vq_zqw0000gn/T/playwright_firefoxdev_profile-W9XsAS -juggler-pipe -silent
<launched> pid=4486
[pid=4486][err] *** You are running in headless mode.
[pid=4486][err] Could not find profile folder.
[pid=4486] <process did exit: exitCode=1, signal=null>
[pid=4486] starting temporary directories cleanup
Call log:
  - <launching> /Users/user/Library/Caches/ms-playwright/firefox-1555/firefox/Nightly.app/Contents/MacOS/firefox -no-remote -headless -profile /var/folders/6f/zq1s88vj7qjgk390n0vq_zqw0000gn/T/playwright_firefoxdev_profile-W9XsAS -juggler-pipe -silent
  - <launched> pid=4486
  - [pid=4486][err] *** You are running in headless mode.
  - [pid=4486][err] Could not find profile folder.
  - [pid=4486] <process did exit: exitCode=1, signal=null>
  - [pid=4486] starting temporary directories cleanup
  - [pid=4486] <gracefully close start>
  - [pid=4486] <kill>
  - [pid=4486] <skipped force kill spawnedProcess.killed=false processClosed=true>
  - [pid=4486] finished temporary directories cleanup
  - [pid=4486] <gracefully close end>

```