# review-video

سكيل لكلود كود: بتفتح شاشة مراجعة للفيديو **جوّا لوحة المتصفح بتطبيق كلود**، بتوقّف الفيديو عند أي لحظة وبتكتب (أو بتسجّل بصوتك) ملاحظة بوقتها، وبتضغط «تسليم الملاحظات». بتلصق النص بالمحادثة وكلود بيعدّل كل ملاحظة عند وقتها.

A Claude Code skill that opens a timecoded video-review screen inside Claude's side browser pane. Pause anywhere, write or dictate a note, hit deliver, paste it back, and Claude applies each note at its timestamp.

## التثبيت / Install

```
npx skills add izadhesham-cpu/review-video
```

بعدها افتح جلسة كلود جديدة. المتطلبات: تطبيق Claude (تبويب Code) و Python 3.

## الاستخدام / Use

```
/review-video my-video.mp4
```

Everything runs locally; the video is never uploaded.
