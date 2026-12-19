---
name: review-video
description: Open a timecoded video-review screen in the browser pane next to the chat, with the user's edited video loaded, so they can drop notes at exact seconds and paste them back for you to apply. Use when the user types /review-video or /review, or asks to review, give notes on, or check an edited video.
---

# review-video

A note-taking screen for an edited video. The user watches in the browser pane,
pauses at any moment, writes or dictates a note, then hits "تسليم الملاحظات"
(Deliver notes), which copies a timecoded list they paste back into the chat.

## 1. Find the video

- Use the path the user gave (e.g. `/review-video final.mp4`).
- If none was given, look in the current folder for the most recently modified
  `.mp4 / .mov / .webm / .m4v` (the latest render) and say which file you picked.
- If there is no video at all, ask the user for the path. Do not guess further.

## 2. Start the server (background)

The skill folder contains `scripts/serve.py` and `scripts/serve.mjs`. Use whichever
runtime exists (`python`/`python3` first, otherwise `node`). Run it in the
background so it keeps serving:

```
python "<skill-dir>/scripts/serve.py" "<video-path>"
# or: node "<skill-dir>/scripts/serve.mjs" "<video-path>"
```

The first line it prints is the review URL, for example
`http://127.0.0.1:53211/review.html#v=/video&name=final.mp4`. Read that line and
use it exactly. Do not hard-code a port. If neither Python nor Node is available,
tell the user and stop.

## 3. Open it beside the chat

Open the URL in the built-in browser pane (the Claude app's side browser). If that
is not available, open it in the default browser. Then tell the user, in one short
line in their language, that the screen is open and how to use it:
pause the video where something is wrong, write the note, press Enter to save,
and press "تسليم الملاحظات" when done, then paste the text here.

If the user says there is no sound in the pane, tell them to open the same URL in
Chrome or Edge.

The page needs nothing from you after opening. Do not poll it.

## 4. Apply the notes

When the user pastes notes in this format:

```
ملاحظات المونتاج على "final.mp4" (المدة 1:14.6، 2 ملاحظة)
...
1) [0:44.9] ...
2) [1:07.5] ...
```

- Timecodes are `minutes:seconds.tenths` in the video they reviewed.
- Change only what a note mentions, at the time it names. Leave everything else as is.
- Edits must be non-destructive: keep the previous render, write a new version
  (`name-v2.mp4`), then re-run steps 2-3 on the new file so they can review again.
- If a note is ambiguous, apply your best reading and list it at the end as
  "assumed", not as a blocking question.
- Reply with one line per note saying what changed. No long recap.

## Stop

When the user is done, stop the background server process.
