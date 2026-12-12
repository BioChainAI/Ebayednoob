# Scripture geometry explorer (pinned copy)

This folder is a byte-for-byte copy of the Scripture geometry explorer: a first-person 3D hall that introduces how
written language can be drawn as geometry (letters as points, words as paths, verses as 64-bit tiles, books on the
Abrahamic Cube, the five canonical modes), with See, Read and Structure channels for people and agents.

**Do not edit `index.html` or `verify.mjs` here.** The root copy and its version ledger live in
[BioChainAI/BioChain-AI, `scripture-geometry-explorer/`](https://github.com/BioChainAI/BioChain-AI/tree/main/scripture-geometry-explorer);
change it there, add a ledger entry, then copy the files here and update `VENDOR.json`.

| File | Role |
| :--- | :--- |
| `index.html` | The explorer, identical to the root's for the version in `VENDOR.json`. |
| `VENDOR.json` | The pin: the version and the SHA-256 of each file, which must match that version's entry in the root's `VERSION.json`. |
| `verify.mjs` | `node verify.mjs` checks the pin offline; `node verify.mjs --online` (or `--root <path to the root folder>`) also checks it against the root ledger. |

The other copies: BioChainAI/SHD-CCP `scripture-geometry-explorer/` and BioChainAI/Ebayednoob
`Pages/Abrahamic Cube/scripture/explorer/`.
