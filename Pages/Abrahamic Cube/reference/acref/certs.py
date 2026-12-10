"""E6: the certificates gamma57 = canon(A B~) and gamma75 = canon(B A~), and decoding a certificate."""
from .quat import S5, S7, canon, conj, mul, part, peel, prim, word_q


def gamma57(w5, w7, gens7=S7):
    A, B = word_q(w5, S5), word_q(w7, gens7)
    Bt, _ = part(prim(mul(mul(conj(A), B), A)), gens7, 7)
    return canon(mul(A, Bt))


def gamma75(w5, w7):
    A, B = word_q(w5, S5), word_q(w7, S7)
    At, _ = part(prim(mul(mul(conj(B), A), B)), S5, 5)
    return canon(mul(B, At))


def naive(w5, w7, order='57'):
    A, B = word_q(w5, S5), word_q(w7, S7)
    return canon(mul(A, B) if order == '57' else mul(B, A))


def decode(g, gens5=S5, gens7=S7):
    """(w5, w7) of a certificate: its 5-first peel's letters and its 7-first peel's letters."""
    w5, _ = peel(g, gens5, 5)
    w7, _ = peel(g, gens7, 7)
    return tuple(w5), tuple(w7)
