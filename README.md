# LocalRankPro — Monthly Report Generator

AI-powered monthly performance report tool for LocalRankPro clients.

---

## Deploy to Vercel (Step-by-Step)

### 1. Install Node.js
Download from https://nodejs.org and install it like any normal program.

### 2. Unzip this project
Put the folder somewhere you can find it (Desktop is fine).

### 3. Open Terminal / Command Prompt
- **Mac**: Press Cmd+Space, type "Terminal", hit Enter
- **Windows**: Press Windows key, type "cmd", hit Enter

### 4. Navigate to the project folder
```
cd Desktop/localrankpro-report
```
(adjust the path to wherever you unzipped it)

### 5. Install dependencies
```
npm install
```
Wait for it to finish — takes about 30 seconds.

### 6. Test it locally (optional but recommended)
```
npm run dev
```
Open http://localhost:5173 in your browser. You should see the app.
Press Ctrl+C to stop.

### 7. Push to GitHub
1. Go to https://github.com and create a free account
2. Click "New repository", name it `localrankpro-report`, click Create
3. Follow the "push an existing repository" instructions GitHub shows you

### 8. Deploy on Vercel
1. Go to https://vercel.com and sign in with GitHub
2. Click "Add New Project"
3. Select your `localrankpro-report` repository
4. Click Deploy

### 9. Add your Anthropic API Key (IMPORTANT)
The AI analysis won't work until you do this:

1. In Vercel, go to your project → **Settings** → **Environment Variables**
2. Add a new variable:
   - **Name**: `ANTHROPIC_API_KEY`
   - **Value**: your key from https://console.anthropic.com
3. Click Save, then go to **Deployments** and click **Redeploy**

That's it! You'll get a permanent URL like `localrankpro-report.vercel.app` you can send to clients.

---

## Getting an Anthropic API Key
1. Go to https://console.anthropic.com
2. Sign up / log in
3. Go to "API Keys" → "Create Key"
4. Copy the key and paste it into Vercel as shown above

API usage costs fractions of a cent per report — negligible for your volume.

---

## Project Structure
```
localrankpro-report/
├── api/
│   └── analyze.js        ← Secure serverless function (keeps API key hidden)
├── src/
│   ├── App.jsx           ← Main application
│   ├── main.jsx          ← React entry point
│   └── index.css         ← Global styles
├── public/
│   └── favicon.svg
├── index.html
├── package.json
└── vite.config.js
```
