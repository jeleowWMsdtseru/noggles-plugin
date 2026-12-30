---
name: publish
description: Get a finished browser game ready for the Noggles store, for its maker to upload and send in. Use when somebody asks to publish, upload or send their game to Noggles or noggles.online.
---

# Get a game ready for Noggles

You get everything ready. The person uploads it on the website and sends it in themselves. Never answer the questions about age, privacy and rights for them.

Who may: anybody with a Noggles account, for a game with Nouns characters in it (`"Nouns remix"` in its `genre`, free for players, up to 25 MB, one waiting at a time). For any other game they need an invitation or a slot.

1. **Build it.** A folder with `index.html` at the top and everything the game needs inside: a hosted game can't load from other sites. Frames don't work there, and `localStorage` is closed.
2. **Look through the folder.** No keys, no private files, no source maps.
3. **Describe it** in a `game.json`: name, a tagline, a description, genre, and what it was made with. Look it over with the tool `check_game` and change what it says. Leave out price and age: only the maker says those.
4. **Make a cover:** PNG, JPG or WebP, up to 200 KB, best 1200 × 630.
5. **Hand it over.** Make a normal .zip of the folder. Tell them where the zip and the cover are, and give them the words to copy. They open https://www.noggles.online/publish, sign in, upload the zip, try the game there, answer the questions and send it in. A person at Noggles plays it before it goes into the store.

A game that stays on its own https address can be listed too: `prepare_listing` makes a link to the form with the words filled in.
