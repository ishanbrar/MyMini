# NYT Mini Crossword Clone

A Next.js application that clones the NYT Games aesthetic, specifically The Mini Crossword, with a functional backend using Supabase.

## Setup

1. Install dependencies:
```bash
npm install
```

2. Set up Supabase:
   - Create a project at [supabase.com](https://supabase.com)
   - Copy `.env.local.example` to `.env.local`
   - Add your Supabase URL and anon key to `.env.local`
   - In the Supabase SQL Editor, run the migration from `supabase/migrations/001_initial_schema.sql`

3. Add `.puz` files:
   - Place `.puz` files (crossword puzzle files in binary format) in the `/public/puzzles/` directory
   - You can find sample .puz files online or create your own using crossword construction software
   - The app will automatically detect and list all `.puz` files in this directory

4. Run the development server:
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Features

- **Authentication**: User login/signup with Supabase Auth
- **Puzzle Dashboard**: Browse available crossword puzzles
- **Gameplay**: Interactive crossword grid with timer
- **Leaderboard**: Track and compare solve times
- **NYT Aesthetic**: Clean, minimalist design matching The New York Times Mini Crossword

## Tech Stack

- Next.js 14+ (App Router)
- TypeScript
- Tailwind CSS
- Supabase (PostgreSQL + Auth)
- @jaredreisinger/react-crossword
- Buffer for .puz file parsing

