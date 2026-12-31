# Word Explorer

A full-stack web app for exploring English words and building a personal vocabulary collection. Look up a word, hear how it sounds, follow its synonyms and rhymes, and save the words you want to remember.

## Features

- Search for any word without an account
- See definitions, examples, phonetics, syllables, and how often a word is used
- Hear the pronunciation, using the browser's voice when no recording is available
- Click synonyms, rhymes, and related words to keep exploring
- Create an account to save words with your own notes, search them, and edit them later

## Tech stack

- **Frontend:** Next.js, React, CSS Modules
- **Backend:** Next.js API routes, JWT, bcrypt
- **Database:** MongoDB with Mongoose
- **Testing:** Vitest, React Testing Library

## Getting started

### Requirements

- [Node.js](https://nodejs.org/) 22.15 or newer
- A MongoDB cluster connection string.

### Installation

1. Clone the repository, open its folder, and install the packages:

   ```bash
   npm install
   ```

2. Create your settings file, then fill in the [environment variables](#environment-variables):

   ```bash
   cp .env.example .env.local
   ```

3. Start the app:

   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000).

The first time the app connects to an empty database, it creates the collections and indexes it needs. After that, it reuses them.

### Environment variables

| Name | Required | Description |
| --- | --- | --- |
| `MONGODB_URI` | Yes | MongoDB connection string |
| `DB_NAME` | No | Database name. The default is `word-explorer-local` |
| `JWT_SECRET` | Yes | Long random string used to sign login tokens |
| `DATAMUSE_API_KEY` | From February 1, 2027 | Key for the [Datamuse API](https://www.datamuse.com/api/) |

Create a value for `JWT_SECRET` with:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Never commit `.env.local`. Git already ignores it.

## Commands

| Command | Description |
| --- | --- |
| `npm run dev` | Start the app for development |
| `npm run build` | Create the production build |
| `npm start` | Run the production build |
| `npm run lint` | Check the code for common mistakes |
| `npm test` | Run the unit tests |
| `npm run test:watch` | Run the unit tests again after each change |
| `npm run test:integration` | Test the API with MongoDB. Needs `.env.local` |

The integration tests use a separate database, `word-explorer-integration-test`, and delete the records they create.

## Deployment

The app runs on [Render](https://render.com/)'s free plan, configured by [`render.yaml`](render.yaml) in the root of the repository.

1. In Render, choose **New > Blueprint** and connect this repository.
2. Enter the `MONGODB_URI` value when asked. Render generates `JWT_SECRET`, and the other settings are in `render.yaml`.
3. In MongoDB Atlas, under **Network Access**, allow the service's outbound IP addresses (in Render: **Connect > Outbound**).

The free server sleeps after 15 minutes without visitors, so the first visit after that takes about a minute to load.

## Project structure

```text
capstone-steps/   Capstone project planning documents: project ideas, proposal, page flow, data model, and API plan
src/
├── pages/          Pages, where the file name becomes the URL
│   └── api/        API routes
├── components/     React components, each with its own CSS Module
├── context/        Login state shared by all components
├── controllers/    Request and response logic
├── services/       Word data from the external APIs
├── models/         Mongoose models
├── lib/            Database connection, sessions, and middleware
├── utils/          Helper functions
└── styles/         Global and home page styles
tests/
├── unit/           Tests that need no database or internet
├── integration/    Tests that use MongoDB
└── helpers/        Shared test code
```

## API

| Method and route | Description | Login needed |
| --- | --- | --- |
| `POST /api/auth/signup` | Create an account and log in | No |
| `POST /api/auth/login` | Log in | No |
| `POST /api/auth/logout` | Log out | No |
| `GET /api/auth/me` | Get the logged-in user | Yes |
| `GET /api/words/:word` | Get word details | No |
| `GET /api/saved-words?search=hap` | List or search saved words | Yes |
| `POST /api/saved-words` | Save a word | Yes |
| `PATCH /api/saved-words/:id` | Edit a note | Yes |
| `DELETE /api/saved-words/:id` | Remove a word | Yes |

Errors return a matching HTTP status code and `{ "message": "..." }`.

## Troubleshooting

**Every word shows "The word services are not available right now"**

**The app cannot connect to MongoDB**

Check the password in `MONGODB_URI`, and check that your IP address is allowed under **Network Access** in Atlas.

**Login does not stay active in Safari after `npm start`**

The production login cookie needs HTTPS, and Safari applies this to localhost too. Use `npm run dev` or another browser.

## Credits

- [Free Dictionary API](https://dictionaryapi.dev/) for definitions and recordings
- [Datamuse API](https://www.datamuse.com/api/) for related words, rhymes, syllables, and frequency
