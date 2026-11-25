## Pages

1. **Sign in**
   - Shows: The app name, an email box, a password box and a Sign in button.
   - Does: You type your email and password and tap Sign in. If it works, you go to the Top 10 news page. If it fails, you see a short message.
   - Empty: This page has no data. It is the first page you see when you are signed out.

2. **Top 10 news**
   - Shows: A list of 10 AI stories from the last 3 to 4 days. Each one has a title, a short summary and a date. The best pick for business readers is at the top.
   - Does: You tap a story to pick it, then tap "Write my post". There is also a Refresh button, a History link and a Sign out button.
   - Empty: If there are no stories yet, you see "No stories yet. Tap Refresh to get today's news."

3. **Post maker**
   - Shows: The story you picked, 5 hook options, and the post. If you made an image, it shows here too.
   - Does: You tap a hook, and it becomes the first line of the post. You can tap Copy post, Make image and Download image. You can also go back to the list. Posts are saved automatically.
   - Empty: Before the post is ready, you see "Writing your post…". If you open this page without a story, you go back to the Top 10 news page.

4. **History**
   - Shows: A list of the topics you used before, newest first. Each row has the topic title and the date.
   - Does: You tap a row to open that old post on the Post maker page. There you can copy the text again or see the image. You can also go back to the news list.
   - Empty: If you haven't made a post yet, you see "No posts yet. Pick a story to start."

*My choice: Opening an old post uses the Post maker page again, so I kept the app to 4 pages.*

## Data

**Table 1: stories** (the news list, shared and public)
- id (text): a unique code for each story
- title (text)
- summary (text)
- source_name (text): the website it came from
- source_link (text): the link to the original story
- published_at (date): when the story came out
- score (number): how many sites reported it. A higher number means a higher spot in the list.
- fetched_at (date): when the app collected it

**Table 2: posts** (everything you make, private)
- id (text): a unique code
- user_id (text): links to the built-in users list from the login tool, so each post belongs to you
- story_id (text): links to the **stories** table
- story_title (text): a copy of the title, so History still works after old stories are cleaned up
- story_link (text): a copy of the link, for the same reason
- body (text): the post without its first line
- image_link (text): the picture's address, empty if you didn't make one
- created_at (date)

**Table 3: hooks** (the 5 opening lines for each post, private)
- id (text): a unique code
- post_id (text): links to the **posts** table
- text (text): the hook
- position (number): 1 to 5
- is_chosen (yes/no): yes for the hook you picked

The full post is the chosen hook followed by the body.

*Users:* The login tool keeps your email and password in its own built-in list, so I did not add a users table.

*Check against the PRD:*
- Top 10 list: Top 10 news page, **stories** table.
- One-click post: Post maker page, **posts** table.
- 5 hooks: Post maker page, **hooks** table.
- Optional image: Post maker page, image_link in **posts**.
- History: History page, **posts** and **hooks** tables.
- Sign in and privacy: Sign in page, user_id in **posts**.

## Tools

- **Frontend:** Next.js, because it builds pages that work well on phones, and AI coding tools know it very well.
- **Database:** Supabase, because it has a free plan, keeps your tables in one place, and can lock private data to your account.
- **Login:** Supabase login with email and password, because it comes with the database and needs no extra setup.
- **Hosting:** Vercel, because it has a free plan and puts a Next.js app online with a few clicks.

*One more thing you will need:* the post writing and the image making need an AI service (an outside tool that writes text and draws pictures). I will pick one when we start building.
