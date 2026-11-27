"""
LenderX Quantitative Engine: Discrete-Time Markov Chain (DTMC) Rating Migration Model
Covers:
- 7 Credit Tiers + Absorbing Default State (8x8 transition system)
- Matrix exponential generator Q and embedding
- Fundamental matrix of absorbing Markov chains, absorption times, and multi-period PDs
- Vasicek single-factor macroeconomic conditioning (Z-factor stress testing)
- Ergodic career cycle Markov chain (with post-default penalty of -2 tiers)
"""

import numpy as np
from scipy.linalg import expm, logm
from scipy.stats import norm

TIER_NAMES = [
    "Tier 1 ($50)",
    "Tier 2 ($150)",
    "Tier 3 ($350)",
    "Tier 4 ($750)",
    "Tier 5 ($1,500)",
    "Tier 6 ($3,000)",
    "Tier 7 ($5,000)",
    "Default (D)",
]

# Baseline 1-year transition matrix for MSME credit tiers
# Tiers 1-7 are transient states; State 8 (Default) is absorbing
BASELINE_P = np.array([
    # T1      T2      T3      T4      T5      T6      T7      D
    [0.550, 0.200, 0.040, 0.015, 0.007, 0.002, 0.001, 0.185],  # Tier 1 ($50)
    [0.100, 0.580, 0.150, 0.035, 0.010, 0.003, 0.002, 0.120],  # Tier 2 ($150)
    [0.030, 0.080, 0.620, 0.150, 0.030, 0.007, 0.003, 0.080],  # Tier 3 ($350)
    [0.010, 0.025, 0.075, 0.680, 0.130, 0.025, 0.005, 0.050],  # Tier 4 ($750)
    [0.004, 0.010, 0.026, 0.070, 0.730, 0.115, 0.015, 0.030],  # Tier 5 ($1,500)
    [0.001, 0.003, 0.008, 0.020, 0.070, 0.810, 0.070, 0.018],  # Tier 6 ($3,000)
    [0.000, 0.001, 0.002, 0.005, 0.015, 0.077, 0.891, 0.009],  # Tier 7 ($5,000)
    [0.000, 0.000, 0.000, 0.000, 0.000, 0.000, 0.000, 1.000],  # Default (Absorbing)
])


class CreditMigrationMarkovChain:
    """
    Discrete-Time Markov Chain (DTMC) and Continuous-Time Generator
    for LenderX 7-Tier Credit Ladder.
    """

    def __init__(self, P: np.ndarray = BASELINE_P, tier_names=TIER_NAMES):
        self.P = np.array(P, dtype=float)
        self.tier_names = tier_names
        self.n_states = self.P.shape[0]
        self.n_transient = self.n_states - 1
        self._validate_stochasticity()

        # Extract transient submatrix Q_sub and absorption vector R_sub
        self.Q_sub = self.P[:self.n_transient, :self.n_transient]
        self.R_sub = self.P[:self.n_transient, self.n_transient:]

    def _validate_stochasticity(self):
        """Validate row sums equal 1 and non-negative probabilities."""
        row_sums = np.sum(self.P, axis=1)
        if not np.allclose(row_sums, 1.0, atol=1e-5):
            raise ValueError(f"Matrix rows do not sum to 1.0: {row_sums}")
        if np.any(self.P < -1e-8):
            raise ValueError("Matrix contains negative transition probabilities.")

    def compute_fundamental_matrix(self):
        """
        Calculates the fundamental matrix N = (I - Q_sub)^(-1).
        N_ij represents the expected number of periods spent in transient state j
        given that the borrower started in transient state i before absorption.
        """
        I = np.eye(self.n_transient)
        # Verify spectral radius is strictly less than 1
        eigenvalues = np.linalg.eigvals(self.Q_sub)
        spectral_radius = np.max(np.abs(eigenvalues))
        if spectral_radius >= 1.0:
            raise ValueError(f"Transient submatrix spectral radius >= 1: {spectral_radius}")

        N = np.linalg.inv(I - self.Q_sub)
        # Expected time to absorption (time to default) from each tier
        expected_time_to_default = np.sum(N, axis=1)
        return N, expected_time_to_default, spectral_radius

    def multi_period_pd(self, horizons: list[int]) -> dict[int, np.ndarray]:
        """
        Computes cumulative multi-period default probabilities:
        PD_i(t) = (P^t)_{i, D}
        """
        result = {}
        for t in horizons:
            Pt = np.linalg.matrix_power(self.P, t)
            result[t] = Pt[:self.n_transient, self.n_transient]
        return result

    def compute_continuous_generator(self) -> np.ndarray:
        """
        Calculates continuous-time intensity generator Q such that P = expm(Q).
        Applies DAX regularization to guarantee valid intensity generator properties:
        q_ij >= 0 for i != j, and q_ii = -sum_{j != i} q_ij.
        """
        raw_log = logm(self.P)
        Q = np.real(raw_log)

        # Regularize: zero out tiny negatives on off-diagonals and fix absorbing state
        for i in range(self.n_states):
            for j in range(self.n_states):
                if i == self.n_states - 1:
                    Q[i, j] = 0.0
                elif i != j and Q[i, j] < 0:
                    Q[i, j] = 0.0

            if i < self.n_states - 1:
                row_sum_off_diag = np.sum(Q[i, :]) - Q[i, i]
                Q[i, i] = -row_sum_off_diag

        return Q

    def transition_at_time(self, t: float) -> np.ndarray:
        """Computes transition matrix P(t) = exp(Q * t) for fractional/arbitrary time t."""
        Q = self.compute_continuous_generator()
        Pt = expm(Q * t)
        # Normalize rows to avoid floating point drift
        Pt = Pt / Pt.sum(axis=1, keepdims=True)
        return Pt

    def compute_latent_thresholds(self) -> np.ndarray:
        """
        Extracts structural latent rating migration thresholds c_{i, k}
        under the canonical CreditMetrics convention where latent creditworthiness
        Y ~ N(0, 1) has higher values corresponding to better credit.
        Bins:
            Y <= c_{i, 0}                     => Default (D)
            c_{i, 0} < Y <= c_{i, 1}          => Tier 1
            c_{i, 1} < Y <= c_{i, 2}          => Tier 2
            ...
            c_{i, 5} < Y <= c_{i, 6}          => Tier 6
            Y > c_{i, 6}                      => Tier 7
        """
        thresholds = np.zeros((self.n_transient, self.n_transient))
        for i in range(self.n_transient):
            # Probability order from worst to best:
            # [Default, Tier 1, Tier 2, Tier 3, Tier 4, Tier 5, Tier 6]
            # with Tier 7 being the remaining upper tail.
            p_ordered = [self.P[i, 7]] + [self.P[i, k] for k in range(6)]
            cum_probs = np.cumsum(p_ordered)
            cum_probs = np.clip(cum_probs, 1e-10, 1.0 - 1e-10)
            thresholds[i, :] = norm.ppf(cum_probs)
        return thresholds

    def condition_on_macro_factor(self, z: float, rho: float = 0.18) -> np.ndarray:
        """
        Conditions transition matrix on macroeconomic systematic factor Z.
        Z > 0: Economic expansion (lower defaults, higher tier migrations)
        Z < 0: Severe recession / macro stress (higher defaults, lower tier migrations)
        rho: Asset correlation parameter (Basel standard: 0.12 - 0.24)

        Formula:
        Conditional threshold: c*(z) = (c - sqrt(rho)*z) / sqrt(1 - rho)
        """
        thresholds = self.compute_latent_thresholds()
        cond_P = np.zeros_like(self.P)

        sqrt_rho = np.sqrt(rho)
        sqrt_1_minus_rho = np.sqrt(1.0 - rho)

        for i in range(self.n_transient):
            # Compute conditional cumulative probabilities at each threshold
            c_star = (thresholds[i, :] - sqrt_rho * z) / sqrt_1_minus_rho
            cum_cdf = norm.cdf(c_star)

            # Assign probabilities back to states
            # Default state:
            cond_P[i, 7] = cum_cdf[0]
            # Tiers 1 through 6:
            for k in range(6):
                cond_P[i, k] = max(0.0, cum_cdf[k + 1] - cum_cdf[k])
            # Tier 7: upper tail
            cond_P[i, 6] = max(0.0, 1.0 - cum_cdf[6])

            # Ensure row sums to exactly 1.0
            cond_P[i, :] /= np.sum(cond_P[i, :])

        # Default state remains absorbing
        cond_P[self.n_states - 1, :] = 0.0
        cond_P[self.n_states - 1, self.n_states - 1] = 1.0

        return cond_P

    def build_recurrent_career_chain(self) -> tuple[np.ndarray, np.ndarray]:
        """
        LenderX Domain Model §3.2 specifies:
        ON LOAN_DEFAULTED: borrower.level = max(currentLevel - 2, 1)

        This creates an ergodic, recurrent Markov Chain over the 7 tiers where default
        is NOT terminal, but resets the borrower down 2 tiers (or to Tier 1).
        Returns:
            - P_recurrent: 7x7 transition matrix
            - pi_stationary: Stationary probability distribution over 7 tiers
        """
        P_rec = self.P[:self.n_transient, :self.n_transient].copy()
        for i in range(self.n_transient):
            p_default = self.P[i, self.n_states - 1]
            penalty_tier = max(i - 2, 0)  # 0-indexed: tier i-2 or tier 0 (Tier 1)
            P_rec[i, penalty_tier] += p_default

        # Solve stationary distribution: pi * P_rec = pi, sum(pi) = 1
        # (P_rec^T - I) * pi = 0
        A = P_rec.T - np.eye(self.n_transient)
        A = np.vstack([A, np.ones(self.n_transient)])
        b = np.zeros(self.n_transient + 1)
        b[-1] = 1.0

        pi_stationary, _, _, _ = np.linalg.lstsq(A, b, rcond=None)
        return P_rec, pi_stationary
