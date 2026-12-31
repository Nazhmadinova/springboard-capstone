# Step Four - Database Model


[View the data model diagram (PDF)](word-explorer-data-model.pdf)


The app uses MongoDB with Mongoose and has two collections:


- **Users** stores each account, including a username. Only a hashed password is stored, never the password itself.
- **SavedWords** stores the words a user saves, with a short definition, part of speech, and personal notes. This lets My Vocabulary show meanings without calling an API for every word.


**Relationship:** one user can have many saved words. Each saved word belongs to one user through `userId`.


**Duplicate rule:** the combination of `userId` and `normalizedWord` is unique, so a user cannot save "Happy" and "happy" twice. Two different users can save the same word.


Full definitions, audio, rhymes, and related words are not stored. The app requests them from the APIs when a word is opened.


