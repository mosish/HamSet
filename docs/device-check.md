# Physical release check · Phase 0

Candidate 9e003e9e4b835003917f2d488dad641b5b91eacf · service worker build 06c49519eca6dea8. Both physical runs are pending.

Use a separate HTTPS test origin with a synthetic profile. Extract the test ZIP at the site root or serve the mobile/ directory from this revision. Preserve media/planfit/ for online video. Do not overwrite the production site or use personal workout history. Opening the ZIP or a file URL is insufficient.

| Device | OS and browser | Installed launch | Offline and resume | Profile and recovery | Result |
|---|---|---|---|---|---|
| Android phone | Chrome, record versions | Pending | Pending | Pending | Pending |
| iPhone | Safari, record versions | Pending | Pending | Pending | Pending |

1. From the phone browser, open the test URL. On Android install from Chrome. On iPhone use Safari Share → Add to Home Screen. Launch from the icon. Record device, OS, browser, URL and build. Confirm RTL, keyboard access and no clipped controls.
2. In the installed app, search for Dumbbell Bench Press and پرس سینه دمبل. Open a guide and play one available online Planfit clip. Save a custom session for tomorrow and a two-set workout today. Change profile level. Both saved days must survive relaunch.
3. Enter synthetic values of 9 reps and 17.5 kg for set one. During rest, lock the phone for 30 seconds. Unlock, check the remaining time, enable airplane mode and turn Wi-Fi off. Close the app and reopen from its icon. Verify offline launch, instructions and a single saved first set. Streaming clips are outside the offline requirement.
4. Resume, complete set two, and check one completed session with exactly two sets after relaunch. Check that a partially completed second session stays separate.
5. From پروفایل → پشتیبان و بازیابی create a checkpoint and export the test file. Edit the test name. Cancel a restore, confirm the edited name remains, then approve restore. Confirm the original name and workout totals. Delete backup copies and verify working data remains.
6. Reconnect, reopen and check history. Record pass, fail or blocked for every step and attach redacted evidence. Stop release on lost records, duplicate sets, failed cold launch or wrong-account data. Never submit exported profiles as evidence.

The private phone preview uses the same shell and six online playback samples only. Test Ab Wheel, Squat, Bench Press, Dumbbell Bench Press, Lat Pulldown or Walking Lunge. Other Planfit video paths are intentionally unavailable on that host. The full ZIP has 648 video files.

## Supplemental checks only

Windows Playwright with Pixel 7 Chrome emulation and iPhone 13 WebKit emulation passed the legacy and recovery checks. Run tests/legacy.cjs with MOBILE=android or MOBILE=ios and Playwright installed. Set CHROME=1 for installed Chrome. WebKit's forced offline navigation returned an internal error. The passing WebKit run closed the loopback server and all its sockets before navigation. These checks do not certify physical hardware.
