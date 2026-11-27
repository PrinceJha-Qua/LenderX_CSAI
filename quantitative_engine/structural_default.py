"""
LenderX Quantitative Engine: Structural Default Models
Covers:
- Classical Merton (1974) terminal default probability
- Adapted Black-Cox (1976) first-passage-time model for MSME continuous default
- Formal mathematical derivation of first-passage density and cumulative PD
- Empirical mapping bridge from LenderX UnderwritingFeatures (monthlyRevenue, volatility, DTI, cashFlowScore)
- Working-capital liquidity buffer jump-diffusion simulation
"""

import numpy as np
from scipy.stats import norm
from dataclasses import dataclass


@dataclass
class MSMEFeatures:
    monthlyRevenue: float       # in dollars (e.g. 5000.0)
    revenueVolatility: float    # e.g. 0.25 (25% monthly vol)
    transactionCount: int       # e.g. 150 transactions/month
    debtToIncome: float         # e.g. 0.35 (35% DTI)
    cashFlowScore: float        # 0-100 score from banking data
    loanAmount: float           # in dollars (e.g. 1500.0)
    termDays: int               # e.g. 90 days


class StructuralDefaultModel:
    """
    Implements Merton and Black-Cox first-passage structural default models
    specifically adapted to MSME cash-flow constraints.
    """

    @staticmethod
    def merton_pd(
        V0: float,
        D: float,
        mu: float,
        sigma_V: float,
        T: float
    ) -> tuple[float, float]:
        """
        Classical Merton (1974) default probability at horizon T.
        Default occurs IF AND ONLY IF V_T < D.

        Returns:
            - PD: Cumulative default probability Phi(-d2)
            - DD: Distance to Default d2
        """
        if V0 <= 0 or D <= 0 or sigma_V <= 0 or T <= 0:
            raise ValueError("All inputs must be strictly positive.")

        d1 = (np.log(V0 / D) + (mu + 0.5 * sigma_V**2) * T) / (sigma_V * np.sqrt(T))
        d2 = d1 - sigma_V * np.sqrt(T)

        distance_to_default = d2
        pd = norm.cdf(-d2)
        return pd, distance_to_default

    @staticmethod
    def black_cox_first_passage_pd(
        V0: float,
        K0: float,
        mu: float,
        delta: float,
        gamma: float,
        sigma_V: float,
        T: float
    ) -> float:
        """
        Adapted Black-Cox (1976) First-Passage-Time Default Probability.
        Default occurs at tau = inf { t in [0, T] : V_t <= K_t }, where K_t = K0 * exp(gamma * t).

        State transformation:
            X_t = ln(V_t / K_t) = x0 + nu * t + sigma_V * W_t
            x0 = ln(V0 / K0) > 0
            nu = mu - delta - gamma - 0.5 * sigma_V^2

        Cumulative default probability:
            PD(T) = P(tau <= T)
                  = Phi( (-x0 - nu*T) / (sigma_V*sqrt(T)) )
                  + exp( -2*nu*x0 / (sigma_V^2) ) * Phi( (-x0 + nu*T) / (sigma_V*sqrt(T)) )
        """
        if V0 <= K0:
            return 1.0  # Already in default at t=0
        if sigma_V <= 0 or T <= 0:
            raise ValueError("Volatility and time must be positive.")

        x0 = np.log(V0 / K0)
        nu = mu - delta - gamma - 0.5 * sigma_V**2
        sig_sqrt_t = sigma_V * np.sqrt(T)

        d1 = (-x0 - nu * T) / sig_sqrt_t
        d2 = (-x0 + nu * T) / sig_sqrt_t

        exp_term = np.exp(-2.0 * nu * x0 / (sigma_V**2)) if np.abs(nu) > 1e-12 else 1.0

        # Numerical safety guard for extreme exponent values
        if np.isinf(exp_term) or exp_term > 1e15:
            # When exp_term is extremely large, d2 is typically very negative
            # Evaluate using log-scale approximation: exp(log_exp + log_cdf)
            log_cdf2 = norm.logcdf(d2)
            log_second_term = (-2.0 * nu * x0 / (sigma_V**2)) + log_cdf2
            second_term = np.exp(log_second_term) if log_second_term < 700 else 1.0
        else:
            second_term = exp_term * norm.cdf(d2)

        pd = norm.cdf(d1) + second_term
        return float(np.clip(pd, 0.0, 1.0))

    @staticmethod
    def map_msme_features_to_structural(
        features: MSMEFeatures,
        r: float = 0.05,
        delta: float = 0.08,
        g: float = 0.03
    ) -> dict:
        """
        Bridges empirical MSME accounting and transaction features to structural parameters:
        1. V0 (Enterprise operating value):
           Capitalized net cash flow = (Annual Inflows * CashFlowScore * (1 - DTI)) / (r + delta - g)
        2. K0 (Default barrier):
           LenderX debt + senior existing debt burden = LoanAmount + 12 * MonthlyRevenue * DTI * 0.5
        3. sigma_V (Asset volatility):
           Derived from revenue volatility and transaction volume stability
        4. T (Horizon in years): termDays / 365.0
        """
        annual_revenue = features.monthlyRevenue * 12.0
        cfs_ratio = max(0.1, min(features.cashFlowScore / 100.0, 1.0))
        dti = max(0.05, min(features.debtToIncome, 0.95))

        # Net operating cash flow
        net_annual_cash_flow = annual_revenue * cfs_ratio * (1.0 - dti)

        # Capitalized enterprise value
        discount_rate = max(0.04, r + delta - g)
        V0 = max(net_annual_cash_flow / discount_rate, features.loanAmount * 1.5)

        # Default barrier: current loan + portion of other debt
        senior_debt = annual_revenue * dti * 0.40
        K0 = features.loanAmount + senior_debt

        # Volatility mapping: annualized volatility scaled by transaction frequency
        # More transactions = law of large numbers reduces volatility
        tx_scale = max(0.6, min(1.5, 1.0 / np.sqrt(features.transactionCount / 100.0)))
        sigma_V = np.clip(features.revenueVolatility * np.sqrt(12.0) * tx_scale, 0.15, 0.75)

        T = max(1.0 / 365.0, features.termDays / 365.0)

        # Drift and barrier growth
        mu = r + 0.04  # Expected drift in operating value
        gamma = 0.02   # Inflation/debt growth rate

        return {
            "V0": V0,
            "K0": K0,
            "sigma_V": sigma_V,
            "mu": mu,
            "delta": delta,
            "gamma": gamma,
            "T": T,
        }

    @staticmethod
    def simulate_working_capital_jump_diffusion(
        features: MSMEFeatures,
        n_paths: int = 10_000,
        n_steps: int = 100,
        jump_lambda: float = 2.0,      # Average 2 negative cash flow jump shocks per year
        jump_mean: float = 0.20,        # Jump causes loss of 20% of liquidity
        seed: int = 42
    ) -> dict:
        """
        Monte Carlo simulation of MSME daily working-capital liquidity buffer:
        dL_t = (OperatingInflows - OperatingOutflows - DebtService) dt + sigma_L dW_t - J_t dN_t
        Default occurs when liquidity buffer L_t <= 0 (cash-out insolvency).
        """
        np.random.seed(seed)
        T = features.termDays / 365.0
        dt = T / n_steps

        daily_revenue = features.monthlyRevenue / 30.0
        daily_debt_service = features.loanAmount / features.termDays

        # Initial liquidity buffer: typically 15-45 days of operating expenses
        initial_buffer = daily_revenue * 20.0 * (features.cashFlowScore / 100.0)

        daily_net_margin = daily_revenue * (1.0 - features.debtToIncome) * (features.cashFlowScore / 100.0)
        net_drift = daily_net_margin - daily_debt_service
        annual_drift = net_drift * 365.0

        sigma_buffer = initial_buffer * features.revenueVolatility * np.sqrt(12.0)

        # Paths
        L = np.full((n_paths, n_steps + 1), initial_buffer)
        defaulted = np.zeros(n_paths, dtype=bool)
        default_times = np.full(n_paths, np.nan)

        for step in range(n_steps):
            t_curr = step * dt
            # Diffusion increment
            dW = np.random.normal(0, np.sqrt(dt), size=n_paths)
            # Poisson jump shock (e.g. customer invoice non-payment, supplier demand cash up front)
            jump_occurred = np.random.poisson(jump_lambda * dt, size=n_paths) > 0
            jump_loss = np.random.exponential(jump_mean, size=n_paths) * L[:, step] * jump_occurred

            dL = annual_drift * dt + sigma_buffer * dW - jump_loss
            L[:, step + 1] = L[:, step] + dL

            # Check insolvency condition L_t <= 0
            new_defaults = (L[:, step + 1] <= 0) & (~defaulted)
            defaulted[new_defaults] = True
            default_times[new_defaults] = t_curr + dt

            # Absorb at 0
            L[defaulted, step + 1] = 0.0

        mc_pd = np.mean(defaulted)
        return {
            "mc_pd": mc_pd,
            "n_defaults": int(np.sum(defaulted)),
            "n_paths": n_paths,
            "mean_terminal_liquidity": float(np.mean(L[:, -1])),
            "default_times": default_times[defaulted],
        }
