# Markdown

A Markdown editor: write on one side, watch the page on the other. The rules in the parent folder's `CLAUDE.md` apply. This file adds what is specific to this app and wins where the two differ.

- **Design:** a Frontend Mentor challenge. Its files are never copied into this repository. Tokens and text styles are in `src/app-config/markdown.css`
- **Saving:** `useDraft` keeps what isn’t saved in the browser and sends the revision it started from
- **Guests:** `asSomebody()` gives the database as whoever is signed in, or as a guest made on the spot. Signing up turns the guest into an account with everything in it
- **Text:** `src/locales/<language>/markdown.json`, English and Egyptian Arabic. Change both together
- **Database:** the `markdown` schema of the shared `portfolio` project
