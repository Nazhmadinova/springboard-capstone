# Step Five - API Specifications


This is a general plan and may change during development. React handles the pages, and Express handles the data through routes that start with `/api`.


## Pages (React routes)


| Route | Page | Access |
| --- | --- | --- |
| `/` | Home with search bar | Everyone |
| `/words/:word` | Word details | Everyone |
| `/login` | Log in | Logged-out users |
| `/signup` | Sign up | Logged-out users |
| `/vocabulary` | My Vocabulary | Logged-in users; others are redirected to `/login` |


## Authentication routes


| Endpoint | What it does | Sends | Success | Errors |
| --- | --- | --- | --- | --- |
| `POST /api/auth/signup` | Creates an account and logs the user in | `username`, `email`, `password` | `201` with user | `400` invalid input, `409` email already used |
| `POST /api/auth/login` | Logs in | `email`, `password` | `200` with user | `400` missing fields, `401` wrong email or password |
| `POST /api/auth/logout` | Logs out | Nothing | `204` | None expected |
| `GET /api/auth/me` | Checks who is logged in | Nothing | `200` with user | `401` not logged in |


## Word route


| Endpoint | What it does | Success | Errors |
| --- | --- | --- | --- |
| `GET /api/words/:word` | Gets data from Free Dictionary API and Datamuse and combines it | `200` with word details | `400` invalid input, `404` word not found, `429` too many requests, `502` both APIs unavailable |


If only one API fails, the route still returns `200` with the data it has and lists what is missing.


Example response for `GET /api/words/happy` (shortened):


```json
{
  "word": "happy",
  "phonetic": "/ˈhæpi/",
  "audioUrl": "https://api.dictionaryapi.dev/media/pronunciations/en/happy-us.mp3",
  "meanings": [
    { "partOfSpeech": "adjective", "definitions": ["Feeling or showing pleasure."] }
  ],
  "synonyms": ["glad", "content"],
  "rhymes": ["snappy", "sappy"],
  "syllables": 2,
  "unavailable": []
}
```


## Saved word routes


All of these require a logged-in user, and each user can only access their own words.


| Endpoint | What it does | Sends | Success | Errors |
| --- | --- | --- | --- | --- |
| `GET /api/saved-words?search=hap` | Lists or searches saved words | Optional `search` | `200` with a list, which may be empty | `401` |
| `POST /api/saved-words` | Saves a word | `word`, `partOfSpeech`, `definition`, optional `notes` | `201` with saved word | `400`, `401`, `409` already saved |
| `PATCH /api/saved-words/:id` | Edits a note | `notes` | `200` with updated word | `400`, `401`, `404` |
| `DELETE /api/saved-words/:id` | Removes a word | Nothing | `204` | `401`, `404` |


Asking for another user's saved word returns `404`, so the app does not reveal that it exists. Any route returns `500` for an unexpected server error.
