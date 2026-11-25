# Build Plan: Writer Linkedin Picks

Part 1: Set up the project and the first page
- What we build: Set up a new Next.js project (the tool that makes our pages). Make a first page that shows the app name and works on a phone screen.
- How I see it works: I run the app on my computer and open it in my browser. I see "Writer Linkedin Picks" on the page.

Part 2: Sign in
- What we build: Connect Supabase (the place that keeps our data and logins). Make the Sign in page. Keep our keys in .env.local. Lock the other pages, so only a signed-in person can open them.
- How I see it works: I sign in with my email and password and land on an empty Top 10 news page. If I am signed out, I get sent back to Sign in. A wrong password shows a short message.

Part 3: Top 10 news list
- What we build: Make the stories table. Collect AI news from public news feeds, keep the last 3 to 4 days, and rank them. Show the top 10 on the Top 10 news page, with a Refresh button.
- How I see it works: I open the Top 10 news page and see 10 stories. Each has a title, a short summary and a date. None is older than 4 days.

Part 4: Write the post and the 5 hooks
- What we build: Make the posts and hooks tables. Pick an AI service (an outside tool that writes text). Build the Post maker page. I tap a story, then "Write my post". It shows 5 hooks and the post, and I can tap a hook to make it the first line. Add a Copy post button.
- How I see it works: I pick a story, tap one button, and in under a minute I see 5 hooks and a post of 10 to 20 lines with no hashtags. I tap a hook and the first line changes.

Part 5: History
- What we build: Save each post as I make it. Build the History page. Tapping a row opens the old post on the Post maker page.
- How I see it works: After I make a post, I open History and see it with its date. I tap it and can copy the text again.

Part 6: Optional image and the final touches
- What we build: Add the "Make image" and "Download image" buttons with an AI image tool. Add the friendly error messages from the PRD. Check every page on a phone screen. Then put the app online on Vercel.
- How I see it works: I tap "Make image" and a picture that fits my post shows up, and I can download it. When I turn off my internet, I see "No internet connection." The app opens on my phone from its web address.
