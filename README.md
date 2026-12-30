# Noggles for Claude

Make a browser game with the 60 Nouns, free 3D characters in the public domain (CC0), and bring it to the store on www.noggles.online.

## What is in it

- **The Noggles MCP server.** It finds characters and gives their 3D models, small games to start from, and the documentation of the Noggles Games Kit. It has no key and no account, and it can only read.
- **/noggles:make-game** takes an idea to a small game with the Nouns that runs in the browser.
- **/noggles:publish** uploads a finished game to your Noggles account as a private draft. It can't send a game in, set a price or see your payments. You check the game and send it in yourself, and a person at Noggles plays it before it goes into the store.

## Install it in Claude Code

    /plugin marketplace add https://www.noggles.online/claude/marketplace.json
    /plugin install noggles@noggles

Then say what you want to play:

- "Make a racing game with the shark and the cat."
- "Which Nouns are animals? Pick a hero and a rival for me."
- "Upload my game to Noggles."

Uploading needs Node 18 or newer and a Noggles account. The script asks you to press Allow on our site first, and keeps its key in your home folder (`~/.config/noggles`). You can end it at any time on https://www.noggles.online/publish.

Privacy: https://www.noggles.online/privacy. Help: https://www.noggles.online/help.

## Licence

The plugin is under the MIT licence. The Nouns, their models and the small starter games are in the public domain (CC0). The Noggles Games Kit, the store and the other games on it are not part of this plugin and have terms of their own.
