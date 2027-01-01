# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: json-guide.spec.ts >> JSON 页内指南、选区与双向键盘 1024
- Location: e2e/json-guide.spec.ts:5:3

# Error details

```
Error: browserType.launch: Failed to launch the browser process.
Browser logs:

<launching> /Users/user/Library/Caches/ms-playwright/firefox-1555/firefox/Nightly.app/Contents/MacOS/firefox -no-remote -headless -profile /private/tmp/playwright_firefoxdev_profile-UckFzV -juggler-pipe -silent
<launched> pid=4860
[pid=4860][err] *** You are running in headless mode.
[pid=4860][err] Could not find profile folder.
[pid=4860] <process did exit: exitCode=1, signal=null>
[pid=4860] starting temporary directories cleanup
Call log:
  - <launching> /Users/user/Library/Caches/ms-playwright/firefox-1555/firefox/Nightly.app/Contents/MacOS/firefox -no-remote -headless -profile /private/tmp/playwright_firefoxdev_profile-UckFzV -juggler-pipe -silent
  - <launched> pid=4860
  - [pid=4860][err] *** You are running in headless mode.
  - [pid=4860][err] Could not find profile folder.
  - [pid=4860] <process did exit: exitCode=1, signal=null>
  - [pid=4860] starting temporary directories cleanup
  - [pid=4860] <gracefully close start>
  - [pid=4860] <kill>
  - [pid=4860] <skipped force kill spawnedProcess.killed=false processClosed=true>
  - [pid=4860] finished temporary directories cleanup
  - [pid=4860] <gracefully close end>

```