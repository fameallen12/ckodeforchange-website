# CKODE FOR CHANGE — website

Built with Next.js and Tailwind CSS.

## Run it on your computer

You need Node.js 20 or newer (https://nodejs.org).

```bash
npm install      # first time only
npm run dev      # then open http://localhost:3000
```

The page reloads automatically when you save a file.

## Where to edit things

| What | File |
| --- | --- |
| All text: programs, FAQ, stats, values, mission, social links, email | `lib/site.ts` |
| Home page layout | `app/page.tsx` |
| Other pages | `app/about`, `app/courses`, `app/programs`, `app/faq`, `app/contact`, `app/mentor` |
| Navigation and footer | `components/Header.tsx`, `components/Footer.tsx` |
| Colours and fonts | `app/globals.css` |
| Images | `public/` (team photos in `public/team/`) |
| Courses, blog posts, gallery photos, form submissions | The admin dashboard at `/admin` (see below) |
| Database setup | `supabase/setup.sql` |

## Admin dashboard

Go to **/admin** on the site (e.g. `https://your-site.vercel.app/admin`) and sign in. From there you can:

- **Courses:** post a course or workshop (dates, town, places, deadline, who it's for), then review
  applications. Each applicant says **why they want to take the course**; you **Accept**, put them on the
  **Waitlist** or **Decline**, and they get a message by SMS and/or WhatsApp (applicants tick whether they use
  WhatsApp). The exact venue (or online link) stays private and is only sent to accepted learners. You can also message a whole group (e.g. a reminder to everyone
  accepted), export applicants to a spreadsheet, and text the **SMS alerts list** when a new course opens.
  A course stays a draft until you press **Open for applications**; applications stop automatically after
  the deadline.
- **SMS alerts list:** people who left their number on the Courses page to hear about new courses.
- **Blog posts:** write, edit, publish or hide posts about past, ongoing and upcoming projects.
  Posts stay as drafts until you press **Publish**.
- **Gallery:** upload photos (big phone photos are shrunk automatically), add captions, and link
  photos to a blog post so they also show at the bottom of that post.
- **Videos:** paste a YouTube link (the video can be *Unlisted* on YouTube) and a title. Videos appear in the
  player near the top of the home page, in the order you set; use the arrows to reorder, **Hide** to take one
  off the home page without deleting it.
- **Team:** add, rename, reorder, hide or remove team members and change their photos. The team appears on the
  About page.
- **Submissions:** see every mentor application, message and newsletter sign-up (and registrations from
  the old general form).
  Open one to see the details, reply by email or WhatsApp, archive it, or export a list to a spreadsheet.

Changes appear on the live site straight away.

Form entries are saved in the dashboard **and** still emailed to `ckodeforchange@gmail.com` (through
FormSubmit). If one of the two fails, the other still gets through.

### One-time setup (about 15 minutes)

The dashboard stores everything in **Supabase** (free plan is plenty).

**1. Create the Supabase project**

1. Sign up at [supabase.com](https://supabase.com) and click **New project**. Pick a region close to
   Ghana (e.g. *West EU (Ireland)* or *Central EU (Frankfurt)*) and save the database password somewhere safe.
2. Open `supabase/setup.sql` from this folder. On the line marked ★, put the email address(es) of the
   people who should be admins.
3. In Supabase go to **SQL Editor → New query**, paste the whole file and click **Run**.
   You should see "Success. No rows returned".

**2. Create admin logins**

1. In Supabase go to **Authentication → Users → Add user → Create new user**.
2. Enter the admin's email (one you listed in step 1.2) and a strong password, and tick
   **Auto Confirm User**.
3. Repeat for each admin.

Then, so strangers can't create accounts: **Authentication → Sign In / Providers → turn off
"Allow new users to sign up"**. (Even if someone did sign up, they couldn't do anything: only emails on
the admin list can use the dashboard.)

To add another admin later: add a user as above, then run this in the SQL Editor:

```sql
insert into public.admins (email) values ('new.person@example.com');
```

**Already set up the database earlier?** Run these once each in the SQL Editor (paste → Run), if you
haven't yet. They're safe to run again.

- `supabase/02_videos.sql`: adds the home page videos and your first video
- `supabase/03_team.sql`: makes the team editable and copies in the current six members

**3. Connect the website to Supabase**

In Supabase go to **Project Settings → API Keys** (or **Connect**) and copy:

- the **Project URL** (looks like `https://abcd1234.supabase.co`)
- the **Publishable key** (starts with `sb_publishable_`; older projects call it the **anon public** key)

*On your computer:* copy `.env.example` to a new file called `.env.local` in this folder, paste the two
values in, then restart `npm run dev`.

*On Vercel:* open the project → **Settings → Environment Variables** and add the same two:

| Name | Value |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | your Project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | your Publishable key |

Then go to **Deployments**, open the menu (⋯) on the latest one and click **Redeploy**.

These two values are safe to be public: the security rules in `setup.sql` decide what anyone can read
or change. **Never** put the `service_role` / secret key in the website.

Until these are set, the site still works: the blog and gallery show "coming soon" and forms are only emailed.

### Courses update (if your database was set up before courses existed)

In Supabase → **SQL Editor**, run `supabase/04_courses.sql` once, then `supabase/05_whatsapp.sql` (paste
each, then **Run**). New projects get both automatically from `setup.sql`.

### SMS (optional, switch on when ready)

The site sends texts through [Arkesel](https://arkesel.com), a Ghanaian SMS service. SMS and WhatsApp
(below) are separate: set up either, both, or neither. With neither, everything still works except the
messages: decisions are saved and you can call or WhatsApp people yourself from the dashboard.

1. Create an Arkesel account, buy SMS credit, and register a **sender ID** (e.g. `CKODE`). Sender IDs
   need approval, which can take a few days.
2. Copy your **API key** from the Arkesel dashboard.
3. Add these to `.env.local` and to Vercel (**Settings → Environment Variables**), then redeploy:

| Name | Value |
| --- | --- |
| `ARKESEL_API_KEY` | your Arkesel API key (**secret**: never start it with `NEXT_PUBLIC_`) |
| `SMS_SENDER_ID` | your approved sender ID, e.g. `CKODE` |

To use a different SMS company, change `sendSms()` in `lib/sms.ts`.

### WhatsApp (optional, through aigh.dev)

Messages can also go out on WhatsApp, from a phone you link to [aigh.dev](https://aigh.dev). Applicants who
ticked "I use WhatsApp on this number" get the same messages there (guardians get SMS only). The SMS alerts
list stays SMS-only, because aigh.dev's WhatsApp is meant for one-to-one messages, not mass sending.

1. On aigh.dev, open the WhatsApp dashboard, create a session and scan the QR code with the phone that will
   send the messages (WhatsApp → **Linked devices**). Use a dedicated CKODE number, not a personal one.
2. Copy the 12-character **session ID**, create a WhatsApp **API key** (starts with `wap_`), and buy credit.
3. Add these to `.env.local` and to Vercel, then redeploy:

| Name | Value |
| --- | --- |
| `AIGH_WHATSAPP_KEY` | your `wap_…` API key (**secret**: never start it with `NEXT_PUBLIC_`) |
| `AIGH_WHATSAPP_SESSION` | the 12-character session ID |

If the phone gets disconnected, the dashboard shows "the WhatsApp phone isn't connected": scan the QR code
again on aigh.dev (the session ID stays the same).

## Dark mode

The moon/sun button in the header switches themes. The site opens in light mode by default and
remembers a visitor's choice if they switch to dark. All theme colours are in `app/globals.css`.

## Deploy on Vercel

Push to GitHub and Vercel redeploys automatically. For a first deploy: **Add New → Project →
import the repo**. Vercel detects Next.js automatically. Remember the two environment variables above.
