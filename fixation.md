# Fixation log

## "A listener indicated an asynchronous response by returning true, but the message channel closed before a response was received"

- **Where seen:** Vercel site, on the /news page, when clicking Refresh.
- **Cause:** Not from the app's code. This message comes from a browser extension's script running in the page (it uses `chrome.runtime` messaging). The Refresh button calls the server action `refreshNews` in `app/news/actions.ts`, which does not use browser messaging.
- **Fix:** Open the site in an Incognito window (extensions are off there by default) or turn off extensions for the site, then click Refresh again. If the red "We couldn't load the news. Try again." message shows up instead, the problem is in the app's refresh logic, not the extension.

## Refresh shows "We couldn't load the news. Try again."

- **Error (from the server log):** `null value in column "story_id" of relation "posts" violates not-null constraint`
- **Cause:** Refresh saves the new top 10 stories, then deletes old stories. A post keeps a link to the story it came from. Deleting that old story tried to clear the link, but `posts.story_id` can't be empty, so the delete failed and the whole refresh reported failure.
- **Fix:** In `app/news/actions.ts`, the cleanup step now skips any story that a post is linked to. Posts and their links stay as they are. No database change was needed.
- **Status:** Type check passes. Not yet tested by clicking Refresh; check that first.
