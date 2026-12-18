# Tic Tac Toe

A small tic-tac-toe game built with vanilla JavaScript and ES modules. Play
locally against another person or against an unbeatable minimax opponent.
No build step or framework is required.

## Features

- Local two-player and human-vs-computer modes
- Minimax opponent with alpha-beta pruning
- XState game machine for setup, play, undo, rematch, and exit transitions
- Hand-drawn board and marks rendered with rough.js
- Undo button and browser-back navigation
- Responsive grayscale styling and winning-line animation

## Run

Serve the directory with any static file server:

```bash
python3 -m http.server 8000
```

Then open <http://localhost:8000>. ES modules require HTTP(S); opening
`index.html` directly with `file://` will not work.

## Tests

```bash
npm test
```

The tests cover board logic, win detection, and minimax behavior, including
random-play games to verify that the computer never loses.

## Project structure

```text
index.html          screens and import map
styles/main.css     hand-drawn grayscale styling
src/
  main.js           DOM wiring, agent scheduling, and history
  machine/          XState game machine
  game/             pure board logic and minimax
  ui/               rough.js board rendering
tests/              Node.js unit tests
vendor/             bundled XState and rough.js with license files
```

## Third-party libraries

XState and rough.js are bundled for offline-friendly use. Both are MIT
licensed; their license notices are included in `vendor/`.
