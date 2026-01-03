# Setup Guide

## Prerequisites
- Node.js 18+ installed
- A Supabase account (free tier works)

## Step-by-Step Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Set Up Supabase

1. Go to [supabase.com](https://supabase.com) and create a new project
2. Wait for the project to finish provisioning
3. Go to Project Settings > API
4. Copy your Project URL and anon/public key
5. Create a `.env.local` file in the project root:
   ```
   NEXT_PUBLIC_SUPABASE_URL=your_project_url_here
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
   ```

### 3. Set Up Database

1. In Supabase Dashboard, go to SQL Editor
2. Copy the contents of `supabase/migrations/001_initial_schema.sql`
3. Paste and run the SQL in the SQL Editor
4. This will create:
   - `profiles` table (linked to auth.users)
   - `solves` table (for leaderboard)
   - Row Level Security policies

### 4. Add Puzzle Files

1. Place `.puz` files in the `/public/puzzles/` directory
2. You can find sample .puz files from:
   - Crossword puzzle websites
   - Crossword construction software exports
   - Online .puz file repositories

### 5. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Testing the Application

1. **Sign Up**: Create a new account on the signup page
2. **Browse Puzzles**: View available puzzles on the puzzles page
3. **Play a Puzzle**: Click on a puzzle to start playing
4. **Complete Puzzle**: Fill in all answers correctly
5. **View Leaderboard**: Submit your time and view the leaderboard

## Troubleshooting

### "Missing Supabase environment variables"
- Make sure `.env.local` exists and has the correct values
- Restart the dev server after adding environment variables

### "Puzzle not found"
- Ensure .puz files are in `/public/puzzles/` directory
- Check that file names don't have extra characters
- Verify the puzzle ID in the URL matches the filename (without .puz)

### Database errors
- Verify the SQL migration ran successfully
- Check that Row Level Security policies are enabled
- Ensure the `profiles` table has a foreign key to `auth.users`

### Authentication issues
- Clear browser cookies and try again
- Check Supabase dashboard > Authentication for user status
- Verify the anon key is correct in `.env.local`

