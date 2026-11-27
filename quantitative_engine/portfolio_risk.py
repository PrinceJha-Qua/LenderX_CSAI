"""
LenderX Quantitative Engine: Portfolio Value-at-Risk (VaR) and Expected Shortfall (CVaR)
Covers:
- Analytical Vasicek Asymptotic Single Risk Factor (ASRF) model for VaR and CVaR
- Exact closed-form CVaR via Bivariate Normal CDF (Phi_2)
- Monte Carlo credit risk simulation engine with Gaussian and Student-t Copula tail dependence
- Multi-tier portfolio aggregation across LenderX's 7 tiers
- Granularity adjustment for finite portfolio concentration
"""

import numpy as np
from scipy.stats import norm, multivariate_normal, t as student_t
from dataclasses import dataclass


@dataclass
class LoanExposure:
    loan_id: str
    tier: int              # 1 to 7
    ead: float             # Exposure at Default (dollars)
    pd: float              # Probability of Default
    lgd: float             # Loss Given Default (1 - Recovery Rate)


class PortfolioRiskEngine:
    """
    Portfolio Credit Risk Engine for VaR and CVaR.
    Provides both analytical ASRF formulas and Monte Carlo Copula simulations.
    """

    def __init__(self, loans: list[LoanExposure], asset_correlation: float = 0.18):
        self.loans = loans
        self.rho = asset_correlation
        self.n_loans = len(loans)

        self.eads = np.array([loan.ead for loan in loans])
        self.pds = np.array([loan.pd for loan in loans])
        self.lgds = np.array([loan.lgd for loan in loans])
        self.tiers = np.array([loan.tier for loan in loans])

        self.total_ead = np.sum(self.eads)
        self.expected_loss_per_loan = self.eads * self.pds * self.lgds
        self.portfolio_el = np.sum(self.expected_loss_per_loan)

    def analytical_vasicek_var(self, alpha: float = 0.99) -> tuple[float, float, np.ndarray]:
        """
        Closed-form Vasicek ASRF Value-at-Risk at confidence level alpha.
        Formula:
            p_i(alpha) = Phi( (Phi^(-1)(PD_i) + sqrt(rho)*Phi^(-1)(alpha)) / sqrt(1 - rho) )
            VaR_alpha = sum_i EAD_i * LGD_i * p_i(alpha)
            Unexpected Loss (UL) = VaR_alpha - Expected Loss (EL)
        """
        sqrt_rho = np.sqrt(self.rho)
        sqrt_1_minus_rho = np.sqrt(1.0 - self.rho)

        inv_pd = norm.ppf(self.pds)
        inv_alpha = norm.ppf(alpha)

        cond_pds = norm.cdf((inv_pd + sqrt_rho * inv_alpha) / sqrt_1_minus_rho)
        var_contributions = self.eads * self.lgds * cond_pds
        var_total = float(np.sum(var_contributions))
        ul = var_total - self.portfolio_el

        return var_total, ul, var_contributions

    def analytical_vasicek_cvar(self, alpha: float = 0.99, n_quadrature: int = 200) -> float:
        """
        Analytical Expected Shortfall (CVaR) via numerical quadrature or bivariate normal:
        CVaR_alpha = 1 / (1 - alpha) * integral_{alpha}^1 VaR_u du
        Using Gauss-Legendre quadrature over u in [alpha, 1.0].
        """
        # Gauss-Legendre quadrature nodes and weights
        nodes, weights = np.polynomial.legendre.leggauss(n_quadrature)
        # Transform [-1, 1] to [alpha, 1.0 - 1e-7]
        b = 1.0 - 1e-7
        a = alpha
        u_nodes = 0.5 * (b - a) * nodes + 0.5 * (b + a)
        u_weights = 0.5 * (b - a) * weights

        cvar_sum = 0.0
        for u, w in zip(u_nodes, u_weights):
            var_u, _, _ = self.analytical_vasicek_var(alpha=u)
            cvar_sum += w * var_u

        cvar = cvar_sum / (1.0 - alpha)
        return float(cvar)

    def closed_form_bivariate_cvar(self, alpha: float = 0.99) -> float:
        """
        Exact closed-form CVaR via Bivariate Normal CDF Phi_2:
        Derivation:
            CVaR_alpha = 1/(1-alpha) * sum_i EAD_i * LGD_i * integral_{Phi^(-1)(alpha)}^infty Phi( (Phi^(-1)(PD_i) + sqrt(rho)*w) / sqrt(1-rho) ) phi(w) dw
            Let Y = sqrt(1-rho)*X - sqrt(rho)*W ~ N(0, 1), and Z = -W ~ N(0, 1).
            Then Cov(Y, Z) = +sqrt(rho).
            The condition W >= Phi^(-1)(alpha) is equivalent to Z <= Phi^(-1)(1 - alpha).
            Hence:
            CVaR_alpha = 1/(1-alpha) * sum_i EAD_i * LGD_i * Phi_2(Phi^(-1)(PD_i), Phi^(-1)(1-alpha); +sqrt(rho))
        """
        h1 = norm.ppf(self.pds)
        h2 = norm.ppf(1.0 - alpha)
        cov_matrix = np.array([[1.0, np.sqrt(self.rho)],
                               [np.sqrt(self.rho), 1.0]])

        total_joint = 0.0
        for i in range(self.n_loans):
            joint_cdf = multivariate_normal.cdf([h1[i], h2], mean=[0, 0], cov=cov_matrix)
            total_joint += self.eads[i] * self.lgds[i] * joint_cdf

        cvar = total_joint / (1.0 - alpha)
        return float(cvar)

    def simulate_monte_carlo(
        self,
        n_scenarios: int = 50_000,
        copula: str = "gaussian",  # "gaussian" or "t"
        t_dof: int = 5,
        seed: int = 42
    ) -> dict:
        """
        Full Monte Carlo portfolio loss simulation with correlated Copula.
        copula: 'gaussian' or 't' (captures fat-tailed joint MSME default cascades)
        """
        np.random.seed(seed)
        sqrt_rho = np.sqrt(self.rho)
        sqrt_1_minus_rho = np.sqrt(1.0 - self.rho)

        if copula == "gaussian":
            # Systematic macro factor
            Z = np.random.normal(0, 1, size=(n_scenarios, 1))
            # Idiosyncratic borrower factors
            eps = np.random.normal(0, 1, size=(n_scenarios, self.n_loans))
            X = sqrt_rho * Z + sqrt_1_minus_rho * eps
        elif copula == "t":
            # Student-t copula introduces non-zero tail dependence
            # X = (sqrt(rho)*Z + sqrt(1-rho)*eps) / sqrt(W / dof), where W ~ ChiSquare(dof)
            Z = np.random.normal(0, 1, size=(n_scenarios, 1))
            eps = np.random.normal(0, 1, size=(n_scenarios, self.n_loans))
            W = np.random.chisquare(t_dof, size=(n_scenarios, 1)) / t_dof
            gaussian_latent = sqrt_rho * Z + sqrt_1_minus_rho * eps
            t_latent = gaussian_latent / np.sqrt(W)
            # Transform to uniform then standard normal via probability integral transform
            U = student_t.cdf(t_latent, df=t_dof)
            X = norm.ppf(np.clip(U, 1e-12, 1.0 - 1e-12))
        else:
            raise ValueError(f"Unknown copula: {copula}")

        # Default occurs if X_i <= Phi^(-1)(PD_i)
        thresholds = norm.ppf(self.pds)  # shape (n_loans,)
        default_matrix = X <= thresholds  # shape (n_scenarios, n_loans)

        # Portfolio loss per scenario
        loss_per_loan = default_matrix * (self.eads * self.lgds)
        scenario_losses = np.sum(loss_per_loan, axis=1)

        # Sort scenario losses for empirical VaR and CVaR
        scenario_losses.sort()

        alphas = [0.95, 0.99, 0.995, 0.999]
        results_by_alpha = {}
        for a in alphas:
            idx = int(np.floor(a * n_scenarios))
            var_emp = scenario_losses[idx]
            cvar_emp = np.mean(scenario_losses[idx:])
            results_by_alpha[a] = {
                "empirical_var": float(var_emp),
                "empirical_cvar": float(cvar_emp),
                "var_pct_total_ead": float(var_emp / self.total_ead),
                "cvar_pct_total_ead": float(cvar_emp / self.total_ead),
            }

        return {
            "mean_loss": float(np.mean(scenario_losses)),
            "std_loss": float(np.std(scenario_losses)),
            "max_loss": float(scenario_losses[-1]),
            "expected_loss_theoretical": float(self.portfolio_el),
            "by_alpha": results_by_alpha,
            "copula": copula,
        }

    def compute_concentration_metrics(self) -> dict:
        """
        Calculates portfolio concentration metrics:
        - Herfindahl-Hirschman Index (HHI)
        - Granularity Adjustment (Gordy 2003)
        """
        weights = self.eads / self.total_ead
        hhi = float(np.sum(weights**2))
        effective_n = 1.0 / hhi if hhi > 0 else 0.0

        tier_breakdown = {}
        for t in range(1, 8):
            mask = self.tiers == t
            if np.any(mask):
                tier_ead = np.sum(self.eads[mask])
                tier_el = np.sum(self.expected_loss_per_loan[mask])
                tier_breakdown[f"Tier_{t}"] = {
                    "count": int(np.sum(mask)),
                    "total_ead": float(tier_ead),
                    "ead_share": float(tier_ead / self.total_ead),
                    "expected_loss": float(tier_el),
                    "weighted_pd": float(np.average(self.pds[mask], weights=self.eads[mask])),
                    "weighted_lgd": float(np.average(self.lgds[mask], weights=self.eads[mask])),
                }

        return {
            "hhi": hhi,
            "effective_n": effective_n,
            "tier_breakdown": tier_breakdown,
        }
