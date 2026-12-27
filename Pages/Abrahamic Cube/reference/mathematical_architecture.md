# Mathematical Architecture of the Abrahamic Cube & Zero-Point Fractal Engine

This document explains the exact mathematics driving the **2D Abrahamic Square**, **3D Abrahamic Cube**, **4D Tesseract (8-Cell)**, **Chiral Inversion Sequence**, and **Interaction-Point Ledger** in the interactive engine, connecting each visual mechanism directly to the formal results in the attached technical reports.

---

## 1. The Chiral Inversion Move: Restoring Alignment While Acquiring the Inverse

Your core geometric operation on the center cube is:

1. Rotate $90^\circ$ counter-clockwise (CCW).
2. Invert $180^\circ$.
3. Rotate $90^\circ$ clockwise (CW).
4. Invert $180^\circ$.

This operation is a direct physical realization of the **spinor double cover** $SU(2) \xrightarrow{2:1} SO(3)$, where every 3D spatial rotation corresponds to **two** opposite unit quaternions, $+q$ and $-q$.

### 1.1 Exact Proof in $SU(2)$ (Unit Quaternions)

Let a unit quaternion $q = \cos(\alpha) + \hat{u}\sin(\alpha) \in S^3 \cong SU(2)$ act on 3D vectors $x \in \mathbb{R}^3$ by conjugation:

$$x \mapsto q x \bar{q}$$

Here $\alpha$ is the **spinor angle**, while $2\alpha$ is the **spatial rotation angle** (Zero-Point Paper, Proposition 2.3). This factor of $2$ produces the exact phenomenon you described in two equivalent ways:

1. **Coaxial Planar Form (in $\mathbb{C} \subset \mathbb{H}$):**
   - $90^\circ$ CCW spatial rotation: $q_1 = e^{i\pi/4} = \frac{1+i}{\sqrt{2}}$
   - $180^\circ$ inversion: $q_2 = e^{i\pi/2} = i$
   - $90^\circ$ CW spatial rotation: $q_3 = e^{-i\pi/4} = \frac{1-i}{\sqrt{2}}$
   - $180^\circ$ inversion: $q_4 = e^{i\pi/2} = i$

   Multiplying the four spinors gives:

   $$q_{\text{pass}} = q_4 q_3 q_2 q_1 = e^{i(\frac{\pi}{2} - \frac{\pi}{4} + \frac{\pi}{2} + \frac{\pi}{4})} = e^{i\pi} = -1$$

   The net spatial angle is $+90^\circ + 180^\circ - 90^\circ + 180^\circ = 360^\circ \equiv 0^\circ \pmod{360^\circ}$, so the cube returns to its **exact starting alignment in 3D space**, yet its spinor state is $-1$—the **exact algebraic inverse sheet**.

2. **Non-Abelian 3D Form (Flipping Across an Orthogonal Axis):**
   Let $u = \frac{1+k}{\sqrt{2}}$ represent a $+90^\circ$ CCW rotation about the $z$-axis and $i$ represent a $180^\circ$ inversion (flip) about the orthogonal $x$-axis. After flipping the cube upside down with $i$, rotating $+90^\circ$ about the lab $z$-axis is a $90^\circ$ **clockwise** rotation relative to the cube's original top face. Composing the four steps gives:

   $$i \cdot u \cdot i \cdot u = i \left(\frac{1+k}{\sqrt{2}}\right) i \left(\frac{1+k}{\sqrt{2}}\right) = \left(\frac{-1+k}{\sqrt{2}}\right)\left(\frac{1+k}{\sqrt{2}}\right) = -u^{-1} u = -1$$

   Again, the spatial transformation in $SO(3)$ is the identity $I$, while the lifted state in $SU(2)$ is $-1$.

Repeating the 4-operation sequence a **second time** (8 operations total, $720^\circ$ spatial traversal) yields $(-1)^2 = +1$, closing the spinor double cover back to the **Zero-Point identity** $q_8 = +1$.

### 1.2 Why the Clock Uses the Integer Generator $1 + i$ (Niven's Bound)

In exact rational arithmetic, **Niven's Theorem** proves that the only finite orders possible for a rational unit quaternion $q \in S^3 \cap \mathbb{Q}^4$ are:

$$\text{ord}(q) \in \{1, 2, 3, 4, 6\}$$

No rational unit quaternion has order $8$, because $\cos(\pi/4) = \frac{\sqrt{2}}{2} \notin \mathbb{Q}$ (Fifteen Lemmas, Lemma 13; Zero-Point Paper, Proposition 2.4). To avoid floating-point drift, the engine runs the 8-step clock **projectively** using the Gaussian integer $Q_{\text{step}} = 1 + i \in \mathbb{Z}[i]$:

$$(1+i)^2 = 2i, \qquad (1+i)^4 = -4, \qquad (1+i)^8 = +16$$

Because conjugation $x \mapsto \frac{Q x \bar{Q}}{N(Q)}$ is invariant under positive scalar multiples, dividing each power $(1+i)^k$ by the $\gcd$ of its coordinates ($2^{\lfloor k/2 \rfloor}$) collapses the entire 8-step cycle into **two signed bits per coordinate**:

| Step $k$ | Reduced State | Spinor $q_k$ | Spatial Angle | Spread $s_k = \sin^2(k\pi/4)$ | Role in Cycle |
| :---: | :---: | :---: | :---: | :---: | :--- |
| $1$ | $1 + i$ | $(1+i)/\sqrt{2}$ | $90^\circ$ | $1/2$ | Seed lift |
| $2$ | $i$ | $+i$ | $180^\circ$ | $1$ | **Onload Handshake Apex** |
| $3$ | $-1 + i$ | $(-1+i)/\sqrt{2}$ | $270^\circ$ | $1/2$ | Hyperbolic projection / Blue split |
| $4$ | $-1$ | $-1$ | $360^\circ$ | $0$ | **Aligned Inverse Sheet ($-1$)** |
| $5$ | $-1 - i$ | $(-1-i)/\sqrt{2}$ | $450^\circ$ | $1/2$ | $(+1, -1, +1)$ sense-reversing fold |
| $6$ | $-i$ | $-i$ | $540^\circ$ | $1$ | **Offload Handshake Apex** |
| $7$ | $1 - i$ | $(1-i)/\sqrt{2}$ | $630^\circ$ | $1/2$ | 5-moment lock & table indexing |
| $8$ | $1$ | $+1$ | $720^\circ$ | $0$ | **Zero-Point Closure ($q_8 = +1$)** |

Notice that the transverse envelope $A_k^2 = s_k = \frac{b^2}{a^2 + b^2} \in \{0, 1/2, 1\}$ is purely rational—requiring zero square roots or trigonometry (Zero-Point Paper, Proposition 8.2).

---

## 2. Why Only Interaction Points Need to Be Logged

A central implication of your observation—and a formal result across the **Torsional Markov Memory-Offload Pump** and **Fifteen Lemmas (Lemmas 7, 12, and Theorem 7.5)**—is that you do not need to log every intermediate continuous frame to verify state alignment or recover from single erasures.

### 2.1 Exact Block Telescoping (Lemma 12)

Consider a chain of $720$ fine rotational states $q_0, q_1, \dots, q_{719} \in S^3$ with local increments $\Delta q_n^{(12)} = q_n (q_{n-1})^{-1}$. Grouping every $10$ frames into one middle-gear block $\Delta Q_m$ causes every interior factor to cancel pairwise by associativity:

$$\Delta Q_m^{(12 \to 10)} = \left(q_{10m+9} q_{10m+8}^{-1}\right)\left(q_{10m+8} q_{10m+7}^{-1}\right)\cdots\left(q_{10m} q_{10m-1}^{-1}\right) = q_{10m+9}\left(q_{10m-1}\right)^{-1}$$

Storing the inverse $\delta_m = (\Delta Q_m)^{-1}$ in the middle 72-frame compensating layer using **right-acting order** ($Q^{(10)} = \delta_0 \delta_1 \cdots \delta_{71}$) reverses the product by $(AB)^{-1} = B^{-1}A^{-1}$, giving $Q^{(10)} = (Q^{(12)})^{-1}$ and $Q^{(8)} = Q^{(10)}$. Under the **open boundary convention** ($\Delta q_0 = 1$), the three-gear holonomy reduces to a pure endpoint interaction check:

$$H = Q^{(8)} Q^{(10)} Q^{(12)} = (Q^{(12)})^{-1} = q_0 \left(q_{719}\right)^{-1}$$

*(Crucial check from Proposition 3.13: if the cyclic convention $\Delta q_0 = q_0 q_{719}^{-1}$ is used instead, $H \equiv 1$ identically regardless of drift and tests nothing. Only the open product $P = q_{719} q_0^{-1}$ is a genuine closure test.)*

### 2.2 Discrete Handshake Apices ($k = 2$ and $k = 6$)

The spread $s_k = \sin^2(k\pi/4)$ reaches its maximum $s_k = 1$ at exactly two steps:
- **Step $k = 2$**: spinor $q_2 = +i$ (Onload)
- **Step $k = 6$**: spinor $q_6 = -i$ (Offload)

Both $+i$ and $-i$ produce the **exact same $180^\circ$ spatial half-turn** $\text{diag}(1, -1, -1)$ while flipping the hidden spinor sign (Fifteen Lemmas, Theorem 7.5). Two systems meeting at $k = 2$ or $k = 6$ share identical spatial geometry without needing to know each other's full internal history.

### 2.3 Single-Erasure Parity vs. History Loss

When four records (or three engines plus an implied fourth) satisfy group closure:

$$H_1 H_2 H_3 H_4 = 1 \iff H_4 = (H_1 H_2 H_3)^{-1} = \bar{H}_3 \bar{H}_2 \bar{H}_1$$

any **one** lost record can be reconstructed bit-exactly from the other three (Lemma 7 Part 3(d); Zero-Point Paper, Proposition 3.10). However, the papers also prove an exact information-theoretic boundary: products forget intermediate paths ($24^3 = 13,824$ three-step Hurwitz unit chains collapse to only $24$ products, $576$ chains each). Thus, logging interaction points preserves **endpoints, invariants, alignment certificates, and single-erasure parity**, rather than compressing arbitrary unlogged history.

### 2.4 Definition of the Zero Point (Definition 3.12)

Mathematically, the **Zero Point** is not an infinite-density singularity; it is a **verified closure state** passing three independent tests:
1. **Spinor test**: $q_8 = +1$ (not merely $q_4 = -1$).
2. **Geometric metric test**: every branch transform composed with its exact inverse restores the core cube $K$ and tetrahedral edge lengths $2\sqrt{2}$.
3. **Open memory test**: the open holonomy satisfies $P = q_{719} q_0^{-1} = 1$ (or its exact residual is explicitly compensated).

---

## 3. The 2D Abrahamic Square: Chiral Involution & Rigid $SE(2)$ Folding

The 2D SVG view faithfully encodes the coordinate lattice of your Abrahamic Cube diagram in $[-4, 4]^2$:

### 3.1 The $(+1, -1, +1)$ Chiral Involution

The diagram nests three counter-rotating rings—matching the alternating sign pattern $(\sigma_{12}, \sigma_{10}, \sigma_8) = (+1, -1, +1)$ of the Torsional Markov Pump (Section 12 of the Pump paper):
- **Outer Ring ($+1$ CW)**: The 8 folding $1/16$ squares and 4 orange corner buffers.
- **Middle Ring ($-1$ CCW)**: The 8 green flaps inside the inner diamond $D_2 = \{(x,y) : |x| + |y| \le 2\}$ outside the core square $S_1 = [-1,1]^2$.
- **Inner Core ($+1$ CW)**: The 8 central red right triangles partitioning $S_1 = [-1,1]^2$.

Each Red Core sector $R_k \in \{1, \dots, 8\}$ is directly coupled across the boundary of $S_1$ to a counter-rotating Green Flap $G_k$ satisfying the exact involution:

$$R_k + G_k \equiv 7 \pmod{8} \iff G_k = ((6 - R_k) \bmod 8) + 1$$

Specifically, the conjugate pairs are $(1,6), (2,5), (3,4), (4,3), (5,2), (6,1), (7,8), (8,7)$.

### 3.2 Rigid $SE(2)$ Dissection-Fold of the Eight $1/16$ Squares

Each outer $1/16$ square has area $1$ (one-sixteenth of the $4 \times 4$ matrix $[-2,2]^2$, area $16$). Together, the $8$ outer squares have total area $8$, which equals the exact area of the inner diamond $D_2$ ($\text{Area}(D_2) = \frac{1}{2}(4)(4) = 8$):

- **4 Uncut Squares ($1/16, 2/16, 5/16, 7/16$)**: Total area $4$. Rigid translations in $SE(2)$ map them bijectively onto the four unit quadrants of the central core $S_1 = [-1,1]^2$ with zero scaling distortion.
- **4 Diagonally Sheared Squares (Blue $3/16, 8/16$ and Red $4/16, 6/16$)**: Because the boundary of $D_2$ has side length $2\sqrt{2} \notin \mathbb{Z}$, uncut unit squares cannot tile the triangular tips $D_2 \setminus S_1$. Splitting those exact 4 squares along their marked Blue/Red diagonals yields **8 congruent right isosceles half-triangles** (each of area $1/2$) that rigidly rotate and translate in $SE(2)$ to tile all 8 green flaps of $D_2 \setminus S_1$ with zero gaps and zero overlaps.

### 3.3 The $64 \to 72$ Transition & 24 Parity Triangles

- **Parity Boundary**: The $16$ outer perimeter triangles ($8$ Light $+ 8$ Void) plus the $8$ inner collar triangles ($4$ Light $+ 4$ Void) total **$24$ parity triangles**, invariant under $90^\circ$ rotation $C_4$ (numerically matching the $24$ Hurwitz units $|2T| = 24$ as a `[CORRESPONDENCE]`).
- **$64 + 8 = 72$ Mapping**: Combining the $4 \times 4 \times 4 = 64$ cubic voxels of the lower manifold with the $8$ outer folding $1/16$ boundary registers gives $72$ slots, matching the $72$ frames of the middle compensating gear ($12 \text{ engines} \times 6 \text{ layers}$), partitioned into $10$ coarse inner blocks $A_l = \{m : \lfloor 10m/72 \rfloor = l\}$ of exact sizes $(8, 7, 7, 7, 7, 8, 7, 7, 7, 7)$.

---

## 4. The 3D Abrahamic Cube: Nested Manifolds, $C_9$ Tetrahedra, & Hyperbolic Boosts

Lifting the 2D square into 3D produces the full spatial architecture of the **Fifteen Lemmas** and the **Acoustic Cubit Proposal**:

### 4.1 Lower Manifold ($\mathcal{M}_{\text{lower}}$) & Harmonic Cubit Scale

Using the origin-centered convention in dimensionless units of the local acoustic cubit $C_0 = \frac{\lambda}{16} = \frac{v_{\text{local}}}{16 f_{\text{cal}}}$:
- **Core Cube 1**: $K = [-C_0, C_0]^3$ (edge $2C_0 = \lambda/8$, containing $2^3 = 8$ core voxels).
- **Voxel Cube 2**: $V = [-2C_0, 2C_0]^3$ (edge $4C_0 = \lambda/4$, containing $4^3 = 64$ voxels). One voxel step advances a plane wave by $\pi/8$, and the full cube edge $\lambda/4$ spans a standing-wave node to antinode (Cubit Proposal, Proposition 3.1).
- **Projective Harmonic Bundle**: Along the edge lengths $B = 0$, $C = 2C_0$, $E = 4C_0$, the harmonic conjugate $F = \frac{4}{3}C_0 = \frac{\lambda}{12}$ (phase $\pi/6$) satisfies $(0, 2C_0; 4C_0, \frac{4}{3}C_0) = -1$ (Lemma 5 Part 3).
- **Symmetry Group**: Centering at the origin gives $K$ and $V$ the full 24-element octahedral rotation group $O \subset SO(3)$, whose spinor double cover is the 48-element binary octahedral group $2O \subset S^3$.

### 4.2 Upper Manifold ($\mathcal{M}_{\text{upper}}$) & Strict Separation (Lemmas 4 & 10)

Surrounding $V$ are five concentric toroidal stator tiers $T_0, \dots, T_4$ governed by:

$$R_n = (5n^2 + 15n + 15)C_0, \qquad r_n = (2n + 4)C_0, \qquad W_n = 16 - 2n$$

with exact invariants $r_n + W_n = 20C_0$ and total winding $W_\Sigma = \sum_{n=0}^{4} W_n = 60$. By Lemma 10, the five tiers occupy strictly disjoint spherical shells $[R_n - r_n, R_n + r_n]$, separated from the voxel cube's corner radius $2\sqrt{3}C_0$ by a strict radial gap:

$$\text{dist}(V, T_0) \ge (11 - 2\sqrt{3})C_0 \approx 7.536 C_0$$

Alternating tier orientations ($\text{Rot}_x(\pi/2)$ for even $n$, $\text{Rot}_y(\pi/2)$ for odd $n$) differ by a $120^\circ$ signed-permutation rotation about $\frac{1}{\sqrt{3}}(-1, 1, 1)^T$, lifted to the exact **order-6 Hurwitz spinor unit**:

$$h = \frac{1 - i + j + k}{2}, \qquad h^3 = -1, \qquad h^6 = +1$$

Because $N(h) = 1$, cross-tier transfers $q \mapsto hq$ preserve Hurwitz norms exactly with zero bit growth.

### 4.3 Nine-Phase Wheel, Three $C_9$ Tetrahedra, & Conformal Lift (Lemma 8)

The nine roots of unity $\mu_9$ split into three $120^\circ$ triads offset by $40^\circ$ ($s = a + 3j$, $a, j \in \{0, 1, 2\}$). Placed on the latitude circle of radius $\sqrt{8/3}$ on the circumsphere $\|x\|^2 = 3$ of Cube 1, each triad plus the common apex $x_* = (1, 1, 1)$ forms a regular tetrahedron $\Delta_a$ of edge length $2\sqrt{2}$:
- The $0^\circ$ tetrahedron $\Delta_0$ and its point reflection $-\Delta_0$ together form the **stella octangula**, exhausting all $8$ vertices $\{\pm 1\}^3$ of Cube 1.
- Lifting each tetrahedron plus the origin $O$ to the paraboloid $P(x) = (x, \|x\|^2) \in \mathbb{R}^4$ yields $5$ affinely independent points (a non-degenerate $K_5$ 4-simplex).
- Lifting to the conformal null cone $X(x) = x + \frac{1}{2}\|x\|^2 e_\infty + e_0 \in \mathbb{R}^{4,1}$ turns quadratic squared distance into a linear bilinear form:

$$-2\langle X(x), X(y) \rangle = \|x - y\|^2$$

### 4.4 Hyperbolic $\{4,3,5\}$ Honeycomb & Ghost Map

Composing the rational Cayley map $C_{\text{rat}}(p) = \frac{(1 - \|p\|^2, 2p)}{1 + \|p\|^2}$ with the Lorentz lift $\Phi(w, v) = (1/w, v/w)$ produces the **Ghost Map**:

$$G(p) = \left(\frac{1 + \|p\|^2}{1 - \|p\|^2}, \frac{2p}{1 - \|p\|^2}\right) \in \mathbb{H}^3$$

which is an exact, rational, rotation-equivariant isometry from the open unit ball onto the upper hyperboloid sheet, with rational hyperbolic quadrance $Q_h = \langle G_i, G_j \rangle_L^2 - 1 = \sinh^2 d_{\mathbb{H}}(G_i, G_j)$.

In the compact hyperbolic honeycomb $\{4,3,5\}$ (five cubes around every edge, dihedral angle $72^\circ$), the central cube in the Klein model is $[-a, a]^3$ with $a = \varphi^{-3/2} \approx 0.4859$ ($\varphi = \frac{1+\sqrt{5}}{2}$). Its six face-neighbour boosts $B_{\pm k}$ have exact **golden rapidity**:

$$\cosh \vartheta = \varphi, \qquad \sinh \vartheta = \sqrt{\varphi}, \qquad r_{\text{in}} = \frac{\vartheta}{2} = \operatorname{artanh}(\varphi^{-3/2}) \approx 0.5306$$

These six boosts project the central core into the six disjoint face-neighbour ghost cells shown in the 3D view's `{4,3,5} Ghosts` overlay.

---

## 5. The 4D Tesseract (8-Cell): Why the Architecture Must Live in 4D

A 4D hypercube (tesseract) $[-1, 1]^4$ consists of $16$ vertices, $32$ edges, $24$ square faces, and **8 cubic 3-cells** ("8 sides") lying on the hyperplanes $W = \pm 1, X = \pm 1, Y = \pm 1, Z = \pm 1$. In the 4D view, these 8 cubic cells map bijectively to the **8 steps of the Zero-Point cycle** and the **8 outer $1/16$ folds**.

Moving to 4D is not merely decorative; the attached papers prove three deep mathematical obstructions that force the system into four dimensions:

### 5.1 Legendre's Three-Square Obstruction & 4D Hurwitz Completeness

By **Legendre's Three-Square Theorem** (Fokker-Planck Paper, Theorem 4.2), a positive integer is a sum of three squares if and only if it is **not** of the form $4^a(8b + 7)$. Therefore, **no prime $p \equiv 7 \pmod{8}$** (such as $7, 23, 31, 47, 2207$—roughly $25\%$ of all primes) can ever appear as the quadrance (squared norm) of a lattice point in $\mathbb{Z}^3$.

In 4D, the **Hurwitz integer ring** $\mathcal{H} = \mathbb{Z}^4 \cup (\mathbb{Z} + \frac{1}{2})^4$ resolves this completely:
- Every rational prime $p$ splits in $\mathcal{H}$ ($p = \pi \bar{\pi}$), with $24(p+1)$ Hurwitz points of norm $p$ for every odd prime $p$ (and $24$ for $p = 2$).
- Furthermore, $S^3$ (the unit 3-sphere of quaternions in $\mathbb{R}^4$) is parallelizable (along with only $S^0, S^1, S^7$), whereas the 3D pure-quaternion 2-sphere $S^2$ ($w = 0$) hits the hairy-ball obstruction—which maps under the Lorentz lift to the ideal boundary at infinity of $\mathbb{H}^3$ (Proposition 7.7).

### 5.2 The Golden Clifford Torus & 4D Lucas Primes

The 4D golden Clifford torus $q(\theta_1, \theta_2) = r_1 e^{i\theta_1} + r_2 e^{i\theta_2} j$ with $r_1 / r_2 = \varphi$ ($r_1^2 = \frac{5+\sqrt{5}}{10}$, $r_2^2 = \frac{5-\sqrt{5}}{10}$) contains **no nonzero rational lattice point** at any scale, because $\varphi^2$ is irrational (Fokker-Planck Paper, Theorem 5.2).

However, its rational **Fibonacci approximants** carry exact 4D integer quaternions:

$$q_m = F_m + F_{m+1} i + F_{m-1} j + F_m k, \qquad N(q_m) = F_{2m+1} + F_{2m-1} = L_{2m}$$

where $L_{2m}$ is the $2m$-th Lucas number (Theorem 5.3). For $m = 2^k$ ($k \ge 1$), every prime norm in this family—specifically $L_4 = 7$, $L_8 = 47$, and $L_{16} = 2207$—satisfies $L_{2m} \equiv 7 \pmod{8}$, making them **purely 4D prime nodes** invisible to any 3D lattice.

### 5.3 Zero-Point Fractal Unfolding as Complex Rapidity

In **Section 4 of the Zero-Point Paper**, Euler's circular formula $e^{i\theta} = \cos\theta + i\sin\theta$ and hyperbolic formula $e^{j\vartheta} = \cosh\vartheta + j\sinh\vartheta$ ($j^2 = +1$) unify into one **complex rapidity** $\lambda = \vartheta + i\theta$ in $SL(2, \mathbb{C})$:
- **Elliptic ($\vartheta = 0$)**: Closed rotations (the 8-step spinor clock). Because $t \mapsto e^{it}$ has kernel $2\pi\mathbb{Z}$, elliptic phases return.
- **Hyperbolic ($\theta = 0$)**: Pure dilations/boosts (the dyadic scale register $2^k C_0$ with rapidity $k\ln 2$, and the $\{4,3,5\}$ boosts). Because $\vartheta \mapsto e^{j\vartheta}$ is injective with no kernel, hyperbolic motion **never returns** and unfolds exponentially.
- **Loxodromic ($\vartheta \neq 0, \theta \neq 0$)**: The exact generator $1 + i$ itself is a **hyperbolic screw**:

$$1 + i = \sqrt{2} e^{i\pi/4} = \exp\left(\frac{\ln 2}{2} + i\frac{\pi}{4}\right)$$

Each step of $1 + i$ simultaneously rotates the spinor by $45^\circ$ ($90^\circ$ in space) **and** translates hyperbolically by $\frac{\ln 2}{2}$ (exactly half a bit of dyadic scale depth).
- Dividing out the scalar magnitude ($\gcd$ reduction) projects the screw onto the closed 8-step clock.
- Retaining the dyadic scale factor produces the recursive nested diamonds and cubes of **zero-point fractal unfolding** (scaling by $2^{-d/2}$ with a $45^\circ$ twist at each depth $d$).

---

## 6. Computational Invariants: Triple-Quad (TQ), 64-Bit Einstein Tile, & Epistemic Boundaries

### 6.1 The 3-Folded Packet & Triple-Quad Function (TQ)

Stopping a dyadic fold after 3 halvings produces $L_3 = 2^3 = 8$ stacked layers over a $1/8$ planar footprint, giving an 8-element fiber $\pi^{-1}(i,j) = (x_1, \dots, x_8)$ at each site (Triple-Quad Paper, Sections 1–9). To detect local curvature or perturbation without sensitivity to global scale, the engine evaluates three overlapping **scale-normalized projective quads**:

$$\hat{Q}(a, b, c, d) = \frac{(a - c)^2 + (b - d)^2}{a^2 + b^2 + c^2 + d^2}$$

$$\widehat{\mathcal{TQ}}(x_1, \dots, x_8) = \hat{Q}(x_1, x_2, x_3, x_4) + \hat{Q}(x_3, x_4, x_5, x_6) + \hat{Q}(x_5, x_6, x_7, x_8)$$

At equilibrium ($x_1 = \dots = x_8$), $\widehat{\mathcal{TQ}} = 0$ (`LOCKED`). Evaluating $\mathcal{TQ}$ across an $n$-level projective/TDA filtration lifts $O(n^2)$ planar sites to an $O(n^3)$ reconstructable cubic interaction field.

### 6.2 Exact Integer Gram-TQF & The 64-Bit Einstein Tile

For three points with pairwise quadrances $Q_1, Q_2, Q_3$ and difference vectors $u, v$, the **quadrea** $A_R = 16 A^2$ satisfies:

$$A_R = (Q_1 + Q_2 + Q_3)^2 - 2(Q_1^2 + Q_2^2 + Q_3^2) = 4\left(Q_2 Q_3 - \langle u, v \rangle^2\right) \ge 0$$

Floating-point double precision can falsely return $A_R = 0$ (collinear) for thin lattice triangles near $Q \approx 10^{12}$, whereas exact integer evaluation of the Gram form stays exact in 64-bit integers up to both the Form 1 packet limit ($36$ bits) and the physical cubit realization horizon $Q \approx 2.29 \times 10^7$ ($53$ bits) (Fokker-Planck Paper, Section 8.2).

All telemetry packs into the **64-bit Einstein Tile**. The fields are those of Fifteen Lemmas, Section 6.1. The paper keeps the Form ID at bits 40–43; since SHD-CCP decision D1 it leads the word, and the fields the paper puts above it sit four bits lower. The [Kernel Layout page](../Kernel%20Layout/index.html) shows both.
- **Bits 60–63**: 4-bit Form ID.
- **Bits 57–59**: 3-bit cycle step $k \in \{0, \dots, 7\}$ carrying the spinor sign $(1+i)^{k+1}$.
- **Bits 54–56**: 3-bit $\mathbb{Z}/30$ prime-wheel class $\{1, 7, 11, 13, 17, 19, 23, 29\}$, achieving a proven prime-proposer bias of $30/8 = 3.75$—the largest of any primorial wheel fitting 3 bits (Proposition 3.3).
- **Bits 52–53**: Structure selector ($I, A, \bar{A}, E$ or $H_4$). Together, bits 52–59 form the **8-bit South Halo** (an $O(1)$ cache pre-filter, while true integrity requires a 256-bit recursive Merkle root per Lemma 15).
- **Bits 44–51**: Gate byte (locus $T_0..T_4 / K / V$, sense flag $\sigma_r = \pm 1$, harmonic flag).
- **Bits 32–43**: Step-multiplexed index, stream slot, and dyadic scale register $2^k C_0$.
- **Bits 0–31**: Core word (in Form 1, doubled Hurwitz coordinates $2Q$, gcd-reduced and sign-normalized).

### 6.3 Epistemic Summary: What Is Proven vs. Interpretive

Following the epistemic tagging discipline of the attached papers:

- **`[PROVEN]` / `[ESTABLISHED]`**:
  - The chiral spinor inversion identity ($q = -1$ at $360^\circ$ alignment, $q_8 = +1$ at $720^\circ$) and exact projective arithmetic of $(1+i)^k$ under Niven's bound.
  - Exact open-holonomy block telescoping ($H = q_0 q_{719}^{-1}$), discrete handshake apices at $k = 2, 6$, and single-erasure recovery $H_4 = (H_1 H_2 H_3)^{-1}$.
  - Rigid $SE(2)$ dissection-folding of the 8 outer $1/16$ squares onto $D_2$ and the chiral involution $R_k + G_k \equiv 7 \pmod{8}$.
  - Legendre's 3-square obstruction, 4D Hurwitz completeness, 4D Lucas primes ($7, 47, 2207$) on Fibonacci Clifford tori, and the $\{4,3,5\}$ golden boost rapidity $\cosh\vartheta = \varphi$.
  - The **Euler Evaluation Dichotomy** (Zero-Point Paper, Theorem 5.1): an $N$-step evolution is computable exactly in $O(1)$ word operations if and only if the generator has finite order (like the 8-step clock or order-6 spinor $h$); hyperbolic or infinite-order evolutions grow linearly in bit width ($\Theta(N)$ bits).
- **`[DEFINITION]` / `[HEURISTIC]`**:
  - Identifying the 8 mathematical unfolding steps with the eight creative works of Genesis 1 (Gen 1:3–31), treating the 6 handshakes as the 6 orbital calculator channels, and using the geometric lattice as a communication/governance layer (where geometry proposes in Helix A and exact integer arithmetic certifies in Helix B).