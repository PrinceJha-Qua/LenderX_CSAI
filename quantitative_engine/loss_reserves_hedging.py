"""
LenderX Quantitative Engine: Dynamic Loss Reserves & Hedging Mechanisms
Covers:
- CECL / IFRS 9 Staging Architecture (Stage 1, Stage 2 SICR, Stage 3 Default)
- Multi-period lifetime discounting and Countercyclical Capital Buffer (CCyB)
- Macro FX Swaps and Cross-Currency Forward Hedging with Double-Default Correlation
- Interest Rate Immunization (Macaulay Duration, Modified Duration, Convexity, DV01)
- Interest Rate Swap (IRS) Notional Hedge Optimization
"""

import numpy as np
from dataclasses import dataclass
from typing import Literal


@dataclass
class StagedLoan:
    loan_id: str
    tier: int                     # 1 to 7
    ead: float                    # Outstanding principal ($)
    eir: float                    # Effective Interest Rate (annualized, e.g. 0.20)
    tenor_months: int             # Total tenor (e.g. 3, 6, 12)
    months_elapsed: int           # Months on book
    dpd: int                      # Days Past Due
    tier_downgrades: int          # Cumulative rating tiers downgraded
    pd_12m: float                 # 12-month base PD
    marginal_pds: list[float]     # Monthly marginal default probabilities
    lgd: float                    # Loss Given Default (e.g. 0.60)


class DynamicReservesEngine:
    """
    CECL / IFRS 9 Multi-Stage Loss Reserving Engine with Countercyclical Buffers.
    """

    @staticmethod
    def classify_stage(loan: StagedLoan, macro_z: float = 0.0) -> int:
        """
        Determines loan impairment stage:
        - Stage 3: Credit-Impaired (DPD >= 90 or Defaulted)
        - Stage 2: Significant Increase in Credit Risk (SICR)
                   (30 <= DPD < 90, OR downgrade >= 2 tiers, OR severe macro stress z < -1.8)
        - Stage 1: Performing (DPD < 30 and no SICR trigger)
        """
        if loan.dpd >= 90:
            return 3
        if loan.dpd >= 30 or loan.tier_downgrades >= 2 or (macro_z < -1.8 and loan.tier <= 3):
            return 2
        return 1

    @classmethod
    def calculate_loan_ecl(cls, loan: StagedLoan, stage: int) -> float:
        """
        Computes expected credit loss according to stage:
        - Stage 1: 12-Month ECL discounted at Effective Interest Rate (EIR)
        - Stage 2: Lifetime ECL = sum_{t=1}^T [ Marginal_PD_t * LGD * EAD_t / (1 + EIR/12)^t ]
        - Stage 3: Lifetime ECL with PD = 1.0 (EAD * LGD)
        """
        monthly_eir = loan.eir / 12.0
        remaining_months = max(1, loan.tenor_months - loan.months_elapsed)

        if stage == 1:
            # 12-month ECL (or remaining tenor if < 12m)
            discount_factor = 1.0 / (1.0 + monthly_eir)**min(12, remaining_months)
            effective_pd_12m = min(loan.pd_12m, sum(loan.marginal_pds[:min(12, remaining_months)]))
            return loan.ead * loan.lgd * effective_pd_12m * discount_factor

        elif stage == 2:
            # Lifetime discounted ECL
            lifetime_ecl = 0.0
            for t in range(remaining_months):
                marginal_pd = loan.marginal_pds[t] if t < len(loan.marginal_pds) else 0.001
                discount = 1.0 / ((1.0 + monthly_eir)**(t + 1))
                # Amortizing EAD profile (linear repayment assumed)
                ead_t = loan.ead * (remaining_months - t) / remaining_months
                lifetime_ecl += marginal_pd * loan.lgd * ead_t * discount
            return lifetime_ecl

        elif stage == 3:
            # Credit-impaired: full default loss discounted for workout period (assumed 6 months)
            workout_discount = 1.0 / ((1.0 + monthly_eir)**6)
            return loan.ead * loan.lgd * workout_discount

        raise ValueError(f"Invalid stage: {stage}")

    @classmethod
    def calculate_portfolio_reserves(
        cls,
        loans: list[StagedLoan],
        macro_z: float = 0.0,
        countercyclical_factor: float = 0.15
    ) -> dict:
        """
        Computes portfolio-wide CECL / IFRS 9 reserves + dynamic countercyclical buffer.
        """
        stage_counts = {1: 0, 2: 0, 3: 0}
        stage_eads = {1: 0.0, 2: 0.0, 3: 0.0}
        stage_ecls = {1: 0.0, 2: 0.0, 3: 0.0}

        for loan in loans:
            st = cls.classify_stage(loan, macro_z=macro_z)
            ecl = cls.calculate_loan_ecl(loan, stage=st)

            stage_counts[st] += 1
            stage_eads[st] += loan.ead
            stage_ecls[st] += ecl

        total_base_ecl = sum(stage_ecls.values())
        total_ead = sum(stage_eads.values())

        # Countercyclical Capital Buffer (CCyB):
        # Accumulates when economy is expanding (macro_z > 0) to provide cushion in downturns
        # During downturn (macro_z < 0), buffer is released to absorb sudden ECL spikes
        ccyb_rate = max(0.0, 0.015 + 0.008 * macro_z)  # 1.5% baseline + cyclical adjustment
        ccyb_buffer = total_ead * ccyb_rate

        total_reserves = total_base_ecl + ccyb_buffer

        return {
            "total_ead": total_ead,
            "stage_counts": stage_counts,
            "stage_eads": stage_eads,
            "stage_ecls": stage_ecls,
            "total_base_ecl": total_base_ecl,
            "ecl_coverage_ratio": total_base_ecl / total_ead if total_ead > 0 else 0.0,
            "ccyb_rate": ccyb_rate,
            "ccyb_buffer": ccyb_buffer,
            "total_dynamic_reserves": total_reserves,
            "total_reserve_ratio": total_reserves / total_ead if total_ead > 0 else 0.0,
        }


class MacroFXHedgingEngine:
    """
    Cross-Border FX Hedging Engine for MSME lending.
    Quantifies FX exposure, double-default credit-currency correlation,
    and calculates optimal Cross-Currency Forward / Swap hedge ratios.
    """

    @staticmethod
    def covered_interest_parity_forward(
        spot: float,           # Local currency per 1 USD (e.g. 83.50 INR/USD)
        r_usd: float,          # USD benchmark risk-free rate (e.g. 0.05)
        r_local: float,        # Local domestic rate (e.g. 0.075)
        basis_spread: float,   # Cross-currency basis spread (e.g. -0.003)
        T: float               # Horizon in years
    ) -> float:
        """
        Computes forward FX rate F_{0, T} under Covered Interest Parity (CIP):
        F_{0, T} = Spot * [ 1 + (r_local + basis_spread)*T ] / [ 1 + r_usd*T ]
        """
        return spot * (1.0 + (r_local + basis_spread) * T) / (1.0 + r_usd * T)

    @staticmethod
    def compute_optimal_fx_hedge(
        local_cash_flow: float,      # Scheduled repayment in local currency
        spot: float,                 # Local currency per USD
        forward: float,              # Forward FX rate
        pd: float,                   # MSME default probability
        fx_pd_elasticity: float = 1.4, # Sensitivity: % increase in PD per % depreciation of local currency
        sigma_fx: float = 0.12,       # FX annualized volatility
        hedge_type: Literal["full_notional", "credit_adjusted", "minimum_variance"] = "credit_adjusted"
    ) -> dict:
        """
        Calculates optimal FX forward notional hedge taking into account
        credit default risk (if borrower defaults, lender receives less local cash,
        leaving an unhedged FX forward over-hedge position).

        Expected recoverable USD:
        E[USD] = Local_CF * (1 - PD) / F_{0, T}
        """
        # Notional in local currency to hedge
        expected_repayment_prob = 1.0 - pd

        if hedge_type == "full_notional":
            hedge_local = local_cash_flow
        elif hedge_type == "credit_adjusted":
            # Hedge only the expected surviving cash flow
            hedge_local = local_cash_flow * expected_repayment_prob
        elif hedge_type == "minimum_variance":
            # Accounts for covariance between FX shock and MSME default rate
            # Var(Hedged Portfolio) minimization
            # beta* = Cov(Delta V, Delta F) / Var(Delta F)
            # Higher depreciation -> higher PD -> hedge ratio is damped by (1 - elasticity * PD)
            dampener = max(0.5, 1.0 - fx_pd_elasticity * pd * 0.5)
            hedge_local = local_cash_flow * expected_repayment_prob * dampener

        usd_notional = hedge_local / forward
        unhedged_expected_usd = (local_cash_flow * expected_repayment_prob) / spot

        return {
            "spot": spot,
            "forward": forward,
            "forward_points": forward - spot,
            "local_cf": local_cash_flow,
            "hedge_local_notional": hedge_local,
            "usd_hedge_notional": usd_notional,
            "unhedged_expected_usd": unhedged_expected_usd,
            "effective_hedged_usd": hedge_local / forward,
            "hedge_ratio": hedge_local / local_cash_flow,
            "hedge_type": hedge_type,
        }


class InterestRateHedgingEngine:
    """
    Asset-Liability Duration & Convexity Immunization Engine.
    Hedges fixed-rate MSME microloans against floating-rate funding costs
    using Interest Rate Swaps (IRS).
    """

    @staticmethod
    def calculate_duration_convexity(
        cash_flows: list[tuple[float, float]],  # List of (time_in_years, cash_flow_amount)
        yield_rate: float                       # Discount yield (annualized, continuous)
    ) -> dict:
        """
        Calculates Present Value, Macaulay Duration, Modified Duration, Convexity, and DV01.
        P = sum CF_k * exp(-y * t_k)
        D_mac = sum t_k * CF_k * exp(-y * t_k) / P
        D_mod = D_mac / (1 + y)  (or D_mac in continuous discounting)
        Convexity = sum t_k^2 * CF_k * exp(-y * t_k) / P
        DV01 = P * D_mod * 0.0001
        """
        pv = 0.0
        weighted_time = 0.0
        weighted_time_sq = 0.0

        for t, cf in cash_flows:
            discount = np.exp(-yield_rate * t)
            pv_cf = cf * discount
            pv += pv_cf
            weighted_time += t * pv_cf
            weighted_time_sq += (t**2) * pv_cf

        if pv <= 0:
            return {"pv": 0.0, "d_mac": 0.0, "d_mod": 0.0, "convexity": 0.0, "dv01": 0.0}

        d_mac = weighted_time / pv
        d_mod = d_mac / (1.0 + yield_rate)
        convexity = weighted_time_sq / pv
        dv01 = pv * d_mod * 0.0001

        return {
            "pv": pv,
            "d_mac": d_mac,
            "d_mod": d_mod,
            "convexity": convexity,
            "dv01": dv01,
        }

    @classmethod
    def calculate_irs_immunization(
        cls,
        asset_cash_flows: list[tuple[float, float]],       # Fixed microloan inflows
        liability_cash_flows: list[tuple[float, float]],   # Floating LP funding outflows
        asset_yield: float,                                # e.g. 0.22 (22% MSME APR)
        funding_yield: float,                              # e.g. 0.065 (SOFR + 1.5%)
        irs_tenor_years: float = 1.0,                      # 1-year swap
        irs_dv01_per_million: float = 98.5                 # DV01 per $1M notional for 1yr swap
    ) -> dict:
        """
        Calculates Net DV01 and required Interest Rate Swap (Pay-Fixed / Receive-Floating)
        to immunize portfolio equity value against interest rate shifts:
        Net_DV01 = DV01_assets - DV01_liabilities
        IRS_Notional = (DV01_liabilities - DV01_assets) / DV01_irs_per_dollar
        """
        assets_metric = cls.calculate_duration_convexity(asset_cash_flows, asset_yield)
        liabilities_metric = cls.calculate_duration_convexity(liability_cash_flows, funding_yield)

        net_dv01 = assets_metric["dv01"] - liabilities_metric["dv01"]
        irs_dv01_per_dollar = irs_dv01_per_million / 1_000_000.0

        # Required IRS notional to zero out net DV01
        # If net_dv01 > 0 (assets have longer duration than liabilities, e.g. fixed loans vs overnight float):
        # We need to pay-fixed / receive-floating IRS which has negative asset DV01
        irs_notional = net_dv01 / irs_dv01_per_dollar

        return {
            "asset_pv": assets_metric["pv"],
            "asset_d_mod": assets_metric["d_mod"],
            "asset_convexity": assets_metric["convexity"],
            "asset_dv01": assets_metric["dv01"],
            "liability_pv": liabilities_metric["pv"],
            "liability_d_mod": liabilities_metric["d_mod"],
            "liability_dv01": liabilities_metric["dv01"],
            "net_dv01": net_dv01,
            "required_irs_notional": irs_notional,
            "immunization_direction": "PAY_FIXED_RECEIVE_FLOATING" if net_dv01 > 0 else "RECEIVE_FIXED_PAY_FLOATING",
        }
