---
name: make-game
description: Make a browser game with the Nouns, 60 free 3D characters (GLB, CC0) from Noggles. Use when somebody wants a small browser game with Nouns or Noggles characters, wants free 3D characters for a game, or wants to mix or remix a Noggles starter game.
---

# Make a game with the Nouns

The Noggles MCP server of this plugin has the characters and the documentation. It needs no key and can only read.

1. **Know the idea.** One sentence is enough. If there is none, ask for it. Ask also who is in it: a hero, and friends or rivals if they want them (up to four Nouns).
2. **Find the characters.** `find_nouns` with a word such as "animal" or "shark", then `get_nouns` with the names. Download the models into the project: a game in the store can't load anything from another site.
3. **Choose a start.** Three small whole games are free to change (CC0): `search_assets` with "remix" finds them. Or start from nothing.
4. **Make it theirs.** Its own name, rules and look. Keep it small and finished rather than large and half done. To remember a best score in a starter, use `saved` in its `stage.js`, not `localStorage`: the store closes that to games.
5. **Try it in a browser** at a phone's size (390 × 844) with touch and at a computer's (1440 × 900) with a keyboard. Say what you tried and what you couldn't.
6. **Offer the store.** When they like it, the skill `publish` brings it to Noggles. Do nothing there before they ask.

The Nouns, their models and the starter games are public domain: change them, publish them, sell them, no credit. three.js keeps its MIT notice. For scores against others, challenges and playing with friends, read the Noggles Games Kit with `search_docs` and `read_doc`: it has a licence of its own.
