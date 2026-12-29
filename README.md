# Board Game Box

Eleven classic board games in one place: Snakes & Ladders, Ludo, Tic Tac Toe, Property Trader, Checkers, Reversi, Four in a Row, Sea Battle, Mancala, Nine Men's Morris and Dots & Boxes.

Play against the computer at three levels, or pass one phone around. Each game keeps your place when you leave it. Once opened on GitHub Pages the app also works offline.

Plain HTML, CSS and JavaScript with no build step. Open `index.html` through any web server.

- `core.js`: home screen, player setup, saving, sound
- `draw.js`: shared pieces, dice, snakes and ladders
- `games/duel.js`: undo and the computer opponent for the strategy games
- `games/`: one file per game; Property Trader's rules are in `property-rules.js`
- `tools/test.js`: plays every game to the end on a phone-sized screen

Fonts: Lilita One and Figtree, under the SIL Open Font License.
