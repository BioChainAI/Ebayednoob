"""The Abrahamic Cube's Python reference: the authority for the exact claims of ../../PREREGISTRATION.md (E8).

    quat     exact integer quaternions, S5 and S7, peeling (E5), prim and canon (E6)
    trees    T_first and T_last on WordNet (E3), the sector rule (E4), tries and letter distances (E7)
    certs    the certificates gamma57 and gamma75 (E6) and their decoding

It imports, read-only and unchanged, the Hyperbolic Lexicon's reference (which puts the Oracles' hpstep on sys.path).
Run with python3 -B -I; the runners put the paths in place through `paths()`.
"""
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
REF = os.path.dirname(HERE)
SECTION = os.path.dirname(REF)
REPO = os.path.dirname(os.path.dirname(SECTION))
LEXICON_REF = os.path.join(REPO, 'Pages', 'Hyperbolic Lexicon', 'reference')


def paths():
    """Put the Lexicon's reference on sys.path and import it (which adds hpstep); returns the lexicon package."""
    if LEXICON_REF not in sys.path:
        sys.path.insert(0, LEXICON_REF)
    import lexicon  # noqa: F401
    return lexicon
