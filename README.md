# Apex Social Studio

A social media planner and post designer for **Apex Studio Codes**. It runs in your web browser from GitHub Pages and saves everything to a **private** GitHub repo, so your plans are on any computer you sign in from.

**What it does**
- **45 ready-made templates** in your brand, sorted by use: Grow, Engage, Trust, Sell, Announce, plus blank branded backgrounds. They come in square, portrait, story and LinkedIn sizes, and include carousels.
- **Editor:** click any text to change it, drag things around, add your photos, logos, icons and shapes, and add slides for carousels. Download as PNG or JPG. A carousel downloads as a zip of slides.
- **Your own templates:** upload a design (for example from Canva) and add text boxes on top, or save any design as a template.
- **Calendar** with month, week and list views. Set a **weekly posting plan** (for example: Monday = quick tip, Wednesday = poll, Friday = project spotlight), then fill a whole month in one click. Make each design and attach it to its day.
- **Captions and hashtags:** saved captions for each type of post, hashtag sets, character counters for each platform (Instagram allows a maximum of 5 hashtags), and one-click copy for Facebook, Instagram and LinkedIn.
- **Brand kit:** your details, colours, fonts and logos. Templates use `{website}`, `{business}` and `{location}`, so changing a detail once updates every design.

---

## How it fits together

You use **two** GitHub repos:

| Repo | Visibility | What's in it |
|---|---|---|
| `apex-social` | Public | The app's code only (these files). GitHub Pages serves it as a website. |
| `apex-social-data` | **Private** | Your posts, designs, captions and uploaded images. The app writes to it. |

On a free GitHub account, GitHub Pages only works with public repos, which is why the code goes in its own repo. The code contains none of your data. Anyone who visited the web address would only see an empty tool. Your plans stay in the private repo, and only someone with your access token can read them.

---

## Setup (about 10 minutes, one time only)

### 1. Put the app on GitHub
1. Sign in at github.com. Click **+** (top right) → **New repository**.
2. Name: `apex-social`. Choose **Public**. Tick **Add a README file**. Click **Create repository**.
3. In the new repo, click **Add file** → **Upload files**.
4. Unzip `apex-social.zip` on your PC. Open the folder, select **everything inside it** (`index.html`, `README.md`, `.nojekyll` and the `assets`, `css` and `js` folders) and drag it all onto the GitHub page.
   - `.nojekyll` is a hidden file. If you can't see it, in File Explorer go to **View → Show → Hidden items**. The app still works without it.
5. Click **Commit changes**.

### 2. Turn on GitHub Pages
1. In the `apex-social` repo, go to **Settings** → **Pages** (left menu).
2. Under **Build and deployment**: Source = **Deploy from a branch**, Branch = **main**, folder = **/ (root)**. Click **Save**.
3. Wait 1–2 minutes and refresh. GitHub shows your address: `https://YOUR-USERNAME.github.io/apex-social/`. Bookmark it.

### 3. Make the private data repo
1. **+** → **New repository**. Name: `apex-social-data`. Choose **Private**. Tick **Add a README file**. Click **Create repository**.

### 4. Make an access token (lets the app save to your private repo)
1. Click your profile picture → **Settings** → **Developer settings** (bottom of the left menu) → **Personal access tokens** → **Fine-grained tokens** → **Generate new token**.
2. Token name: `Apex Social`. Expiration: up to 1 year.
3. Repository access: **Only select repositories** → choose `apex-social-data`.
4. Permissions → **Repository permissions** → **Contents** → **Read and write**.
5. Click **Generate token** and **copy it now**. GitHub only shows it once.

### 5. Connect the app
1. Open your app address. Go to **Settings & GitHub**.
2. Enter your GitHub username, `apex-social-data` and the token. Click **Test & connect**.
3. The box at the bottom-left should say **Saved to GitHub**. Everything now saves automatically.

On another computer, open the same address and paste the token in again. The token is stored only in that browser and never goes into either repo.

---

## Everyday use
1. **Calendar → Posting plan:** choose what type of post goes on which day.
2. **Calendar → Fill from posting plan:** adds planned posts for the month, with a suggested caption and hashtags.
3. Click a planned post → **Create the design** → choose a template → edit the words → **Save to post**.
4. Open the post again → tweak the caption → **Download** the image → **Copy** the caption for each platform → post it → **Mark as posted**.

**Tips**
- In the editor, double-click text to edit it, and double-click an empty image frame to add a photo.
- If a text box goes red ("Text doesn't fit"), make the box bigger or click **Fit text**.
- Use **☰ → Make a copy in another size** to turn a square post into a story.
- **Settings → Download backup** saves everything in one file.

## Updating the app later
Upload the new files to the `apex-social` repo the same way (**Add file → Upload files**), letting them replace the old ones. Your data repo isn't touched.

## When the token expires
GitHub emails you before it expires. Make a new one (step 4) and paste it in **Settings & GitHub**. Nothing is lost while it's expired. Changes save in your browser and upload once you reconnect.
