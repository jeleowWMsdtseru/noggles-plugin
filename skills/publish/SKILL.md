---
name: publish
description: Upload a finished browser game to Noggles for its maker to check and send in. Use when somebody asks to publish, upload or send their game to Noggles or noggles.online, or asks what became of a game they sent.
---

# Bring a game to Noggles

You upload it. The person checks it and sends it in; you can't, and you never answer the questions about age, privacy and rights for them.

Who may: anybody with a Noggles account, for a game with Nouns characters in it (`"Nouns remix"` in its `genre`, free for players, up to 25 MB, one waiting at a time). For any other game they need an invitation or a slot. Without one, the game stays on its own https address, and the tool `prepare_listing` makes a link to the form for it.

The script is `${CLAUDE_PLUGIN_ROOT}/scripts/publish.mjs` (Node 18 or newer, nothing to install).

1. **Build it.** A folder with `index.html` at the top and everything the game needs inside.
2. **Describe it** in a `game.json`, and look it over with the tool `check_game`. A cover picture: PNG, JPG or WebP, up to 200 KB, best 1200 × 630. Leave out price and age: only the maker says those.
3. **Connect:** `node "${CLAUDE_PLUGIN_ROOT}/scripts/publish.mjs" connect claude-code`. Show the person the link and the code. They sign in and press Allow. It waits for 90 seconds; run it again if they need longer.
4. **Upload:** `node "${CLAUDE_PLUGIN_ROOT}/scripts/publish.mjs" upload <folder> --game game.json --cover cover.jpg`. For a new version of a game they have already, add `--for its-short-name`.
5. **Read the scan.** Change what can't be in the store. For what a person will look at, tell the maker why it is there.
6. **Give them the link it prints.** Only they can open it. An upload that nobody sends in is deleted after 3 days.

`status` says what became of their games. `disconnect` ends it, and so does their page https://www.noggles.online/publish. Never print or copy the key: the script keeps it in their home folder. More, with every limit: https://www.noggles.online/agents.md
