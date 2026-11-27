"""
LenderX Master Quantitative Simulation Framework
Executes comprehensive end-to-end simulations across:
1) 7-Tier Markov Chain rating migrations & macro conditioning
2) Merton vs Black-Cox structural default models for MSMEs
3) Portfolio VaR and CVaR (Vasicek ASRF vs Gaussian Copula vs Student-t Copula)
4) Dynamic CECL / IFRS 9 multi-stage loss reserves and FX/IRS hedging
"""

import json
import numpy as np
from quantitative_engine.markov_chain import CreditMigrationMarkovChain, TIER_NAMES
from quantitative_engine.structural_default import StructuralDefaultModel, MSMEFeatures
from quantitative_engine.portfolio_risk import PortfolioRiskEngine, LoanExposure
from quantitative_engine.loss_reserves_hedging import (
    DynamicReservesEngine,
    StagedLoan,
    MacroFXHedgingEngine,
    InterestRateHedgingEngine,
)


def run_markov_analysis():
    print("=" * 80)
    print("1. DISCRETE-TIME MARKOV CHAIN (DTMC) CREDIT RATING MIGRATIONS (7 TIERS)")
    print("=" * 80)

    mc = CreditMigrationMarkovChain()
    N, tau_default, spec_rad = mc.compute_fundamental_matrix()

    print(f"\n[+] Transient Submatrix Spectral Radius: {spec_rad:.6f} (< 1.0 -> Convergent)")
    print("\n[+] Expected Years to Default Absorption from each tier:")
    for i in range(7):
        print(f"    {TIER_NAMES[i]:<20} : {tau_default[i]:.2f} years")

    multi_pds = mc.multi_period_pd([1, 2, 3, 5])
    print("\n[+] Cumulative Default Probabilities (Horizon Comparison):")
    print(f"    {'Tier':<20} | {'1-Year':<8} | {'2-Year':<8} | {'3-Year':<8} | {'5-Year':<8}")
    print("    " + "-" * 56)
    for i in range(7):
        print(
            f"    {TIER_NAMES[i]:<20} | {multi_pds[1][i]*100:6.2f}% | "
            f"{multi_pds[2][i]*100:6.2f}% | {multi_pds[3][i]*100:6.2f}% | "
            f"{multi_pds[5][i]*100:6.2f}%"
        )

    print("\n[+] Macroeconomic Vasicek Stress Testing (Z-factor shock, rho=0.18):")
    z_scenarios = [
        ("Expansion (Z=+2.0)", 2.0),
        ("Baseline  (Z= 0.0)", 0.0),
        ("Mild Stress (Z=-1.0)", -1.0),
        ("Severe Stress (Z=-2.0)", -2.0),
    ]
    header = f"    {'Tier':<20}"
    for name, _ in z_scenarios:
        header += f" | {name:<20}"
    print(header)
    print("    " + "-" * (20 + 23 * len(z_scenarios)))

    stressed_mats = {name: mc.condition_on_macro_factor(z=z) for name, z in z_scenarios}
    for i in range(7):
        row = f"    {TIER_NAMES[i]:<20}"
        for name, _ in z_scenarios:
            p_def = stressed_mats[name][i, 7]
            row += f" | {p_def*100:6.2f}%              "
        print(row)

    # Recurrent career ladder
    P_rec, pi_stationary = mc.build_recurrent_career_chain()
    print("\n[+] Ergodic Borrower Career Ladder (with -2 tier penalty on default):")
    print("    Steady-State Borrower Distribution across 7 tiers:")
    for i in range(7):
        print(f"    {TIER_NAMES[i]:<20} : {pi_stationary[i]*100:6.2f}% of portfolio")

    return {
        "expected_absorption_years": tau_default.tolist(),
        "multi_year_pds": {k: v.tolist() for k, v in multi_pds.items()},
        "steady_state_distribution": pi_stationary.tolist(),
    }


def run_structural_default_analysis():
    print("\n" + "=" * 80)
    print("2. STRUCTURAL DEFAULT MODELS (MERTON VS BLACK-COX MSME FIRST-PASSAGE)")
    print("=" * 80)

    # Representative MSME borrowers across the 7 tiers
    # Tier 1 ($50 loan), Tier 3 ($350 loan), Tier 5 ($1,500 loan), Tier 7 ($5,000 loan)
    test_cases = [
        (
            1,
            MSMEFeatures(
                monthlyRevenue=700,
                revenueVolatility=0.40,
                transactionCount=35,
                debtToIncome=0.55,
                cashFlowScore=45,
                loanAmount=50,
                termDays=30,
            ),
        ),
        (
            2,
            MSMEFeatures(
                monthlyRevenue=1200,
                revenueVolatility=0.35,
                transactionCount=65,
                debtToIncome=0.48,
                cashFlowScore=55,
                loanAmount=150,
                termDays=45,
            ),
        ),
        (
            3,
            MSMEFeatures(
                monthlyRevenue=2000,
                revenueVolatility=0.30,
                transactionCount=110,
                debtToIncome=0.42,
                cashFlowScore=65,
                loanAmount=350,
                termDays=60,
            ),
        ),
        (
            4,
            MSMEFeatures(
                monthlyRevenue=3200,
                revenueVolatility=0.25,
                transactionCount=160,
                debtToIncome=0.36,
                cashFlowScore=72,
                loanAmount=750,
                termDays=90,
            ),
        ),
        (
            5,
            MSMEFeatures(
                monthlyRevenue=5000,
                revenueVolatility=0.20,
                transactionCount=220,
                debtToIncome=0.30,
                cashFlowScore=80,
                loanAmount=1500,
                termDays=120,
            ),
        ),
        (
            6,
            MSMEFeatures(
                monthlyRevenue=8000,
                revenueVolatility=0.16,
                transactionCount=300,
                debtToIncome=0.25,
                cashFlowScore=85,
                loanAmount=3000,
                termDays=150,
            ),
        ),
        (
            7,
            MSMEFeatures(
                monthlyRevenue=14000,
                revenueVolatility=0.12,
                transactionCount=450,
                debtToIncome=0.18,
                cashFlowScore=92,
                loanAmount=5000,
                termDays=180,
            ),
        ),
    ]

    print(
        f"\n    {'Tier':<8} | {'Loan':<7} | {'Tenor':<6} | {'MonthlyRev':<10} | "
        f"{'CashFlow V0':<12} | {'Barrier K0':<11} | {'Merton PD':<10} | {'Black-Cox PD':<13} | {'MC Jump PD':<10}"
    )
    print("    " + "-" * 105)

    results = []
    for tier_num, feat in test_cases:
        # Working-capital short-horizon cash-flow mapping:
        # V0 = liquid cash buffer + operating revenue over term
        # K0 = non-discretionary OpEx + total debt service over term
        term_months = feat.termDays / 30.0
        T = feat.termDays / 365.0

        daily_rev = feat.monthlyRevenue / 30.0
        cash_buffer = daily_rev * 15.0 * (feat.cashFlowScore / 100.0)
        expected_rev_term = feat.monthlyRevenue * term_months
        V0 = cash_buffer + expected_rev_term

        opex_term = expected_rev_term * (1.0 - (feat.cashFlowScore / 100.0) * 0.4)
        debt_service = feat.loanAmount + (feat.monthlyRevenue * feat.debtToIncome * term_months * 0.4)
        K0 = opex_term + debt_service

        sigma_V = feat.revenueVolatility * np.sqrt(12.0)
        mu = 0.05
        delta = 0.0
        gamma = 0.01

        merton_pd, dd = StructuralDefaultModel.merton_pd(V0, K0, mu, sigma_V, T)
        bc_pd = StructuralDefaultModel.black_cox_first_passage_pd(V0, K0, mu, delta, gamma, sigma_V, T)
        sim_res = StructuralDefaultModel.simulate_working_capital_jump_diffusion(feat, n_paths=15_000, seed=123)

        print(
            f"    Tier {tier_num:<3} | ${feat.loanAmount:<6} | {feat.termDays:<3}d   | "
            f"${feat.monthlyRevenue:<9} | ${V0:<11.1f} | ${K0:<10.1f} | "
            f"{merton_pd*100:6.2f}%    | {bc_pd*100:6.2f}%       | {sim_res['mc_pd']*100:6.2f}%"
        )
        results.append({
            "tier": tier_num,
            "loan": feat.loanAmount,
            "V0": V0,
            "K0": K0,
            "merton_pd": merton_pd,
            "black_cox_pd": bc_pd,
            "mc_jump_pd": sim_res["mc_pd"],
        })

    return results


def run_portfolio_risk_analysis():
    print("\n" + "=" * 80)
    print("3. PORTFOLIO VALUE-AT-RISK (VaR) AND EXPECTED SHORTFALL (CVaR)")
    print("=" * 80)

    # Build a simulated production-scale portfolio of 2,500 active loans across the 7 tiers
    # Calibrated parameters per tier:
    tier_params = {
        1: {"count": 750, "limit": 50.0, "pd": 0.185, "lgd": 0.75},
        2: {"count": 600, "limit": 150.0, "pd": 0.120, "lgd": 0.70},
        3: {"count": 450, "limit": 350.0, "pd": 0.080, "lgd": 0.65},
        4: {"count": 350, "limit": 750.0, "pd": 0.050, "lgd": 0.60},
        5: {"count": 200, "limit": 1500.0, "pd": 0.030, "lgd": 0.55},
        6: {"count": 100, "limit": 3000.0, "pd": 0.018, "lgd": 0.50},
        7: {"count": 50, "limit": 5000.0, "pd": 0.009, "lgd": 0.45},
    }

    loans = []
    loan_idx = 0
    for t, p in tier_params.items():
        for _ in range(p["count"]):
            loan_idx += 1
            # Add slight heterogeneity (+/- 10% on exposure)
            ead = p["limit"] * np.random.uniform(0.85, 1.0)
            loans.append(LoanExposure(
                loan_id=f"LX-{loan_idx:05d}",
                tier=t,
                ead=float(ead),
                pd=p["pd"],
                lgd=p["lgd"],
            ))

    asset_rho = 0.18
    engine = PortfolioRiskEngine(loans, asset_correlation=asset_rho)
    concen = engine.compute_concentration_metrics()

    print(f"\n[+] Portfolio Summary:")
    print(f"    Total Active Loans   : {len(loans):,}")
    print(f"    Total Portfolio EAD  : ${engine.total_ead:,.2f}")
    print(f"    Portfolio Expected Loss (EL): ${engine.portfolio_el:,.2f} ({engine.portfolio_el/engine.total_ead*100:.2f}%)")
    print(f"    Herfindahl-Hirschman Index (HHI): {concen['hhi']:.6f} (Effective N = {concen['effective_n']:.0f} loans)")

    print("\n[+] Analytical Vasicek ASRF vs Closed-Form Bivariate CVaR:")
    alphas = [0.95, 0.99, 0.995, 0.999]
    print(f"    {'Confidence Alpha':<18} | {'VaR ($)':<14} | {'VaR (% EAD)':<12} | {'Unexpected Loss':<16} | {'CVaR ($)':<14} | {'CVaR (% EAD)':<12}")
    print("    " + "-" * 95)
    for a in alphas:
        var_a, ul_a, _ = engine.analytical_vasicek_var(alpha=a)
        cvar_a = engine.closed_form_bivariate_cvar(alpha=a)
        print(
            f"    {a*100:5.2f}%              | ${var_a:<13,.2f} | {var_a/engine.total_ead*100:6.2f}%     | "
            f"${ul_a:<15,.2f} | ${cvar_a:<13,.2f} | {cvar_a/engine.total_ead*100:6.2f}%"
        )

    print("\n[+] Monte Carlo Copula Simulation (50,000 Scenarios):")
    print("    Comparing Gaussian Copula vs Student-t Copula (nu=4 degrees of freedom):")
    mc_gauss = engine.simulate_monte_carlo(n_scenarios=50_000, copula="gaussian", seed=42)
    mc_t = engine.simulate_monte_carlo(n_scenarios=50_000, copula="t", t_dof=4, seed=42)

    print(f"    {'Alpha':<8} | {'Vasicek Analytical':<20} | {'MC Gaussian Copula':<20} | {'MC Student-t (nu=4)':<22}")
    print("    " + "-" * 78)
    for a in [0.95, 0.99, 0.999]:
        an_var, _, _ = engine.analytical_vasicek_var(a)
        g_var = mc_gauss["by_alpha"][a]["empirical_var"]
        t_var = mc_t["by_alpha"][a]["empirical_var"]
        print(
            f"    {a*100:5.1f}%   | VaR: ${an_var:<13,.0f} | VaR: ${g_var:<13,.0f} | VaR: ${t_var:<13,.0f}"
        )
        an_cvar = engine.closed_form_bivariate_cvar(a)
        g_cvar = mc_gauss["by_alpha"][a]["empirical_cvar"]
        t_cvar = mc_t["by_alpha"][a]["empirical_cvar"]
        print(
            f"    {' ':<8} | CVaR:${an_cvar:<13,.0f} | CVaR:${g_cvar:<13,.0f} | CVaR:${t_cvar:<13,.0f}"
        )

    return {
        "total_ead": engine.total_ead,
        "portfolio_el": engine.portfolio_el,
        "vasicek_99_var": float(engine.analytical_vasicek_var(0.99)[0]),
        "vasicek_99_cvar": float(engine.closed_form_bivariate_cvar(0.99)),
        "mc_gauss_99_var": mc_gauss["by_alpha"][0.99]["empirical_var"],
        "mc_t_99_var": mc_t["by_alpha"][0.99]["empirical_var"],
    }


def run_reserving_and_hedging_analysis():
    print("\n" + "=" * 80)
    print("4. DYNAMIC LOSS RESERVES (CECL / IFRS 9) & FINANCIAL HEDGING MECHANISMS")
    print("=" * 80)

    # 1) Reserving Staging on sample portfolio
    staged_loans = []
    # Mix of 1000 loans: 85% Stage 1, 10% Stage 2 (SICR), 5% Stage 3 (Defaulted)
    for idx in range(1000):
        r = np.random.uniform()
        if r < 0.85:
            # Stage 1: Healthy
            tier = np.random.choice([3, 4, 5, 6, 7])
            dpd = int(np.random.choice([0, 5, 12]))
            downgrades = 0
        elif r < 0.95:
            # Stage 2: SICR
            tier = np.random.choice([1, 2, 3])
            dpd = int(np.random.choice([35, 45, 60]))
            downgrades = int(np.random.choice([2, 3]))
        else:
            # Stage 3: Defaulted
            tier = np.random.choice([1, 2])
            dpd = int(np.random.choice([95, 110, 140]))
            downgrades = 3

        ead = float(np.random.choice([50, 150, 350, 750, 1500, 3000]))
        pd_12m = 0.05 if tier >= 4 else 0.15
        marginal = [pd_12m / 6.0] * 6
        lgd = 0.60

        staged_loans.append(StagedLoan(
            loan_id=f"SL-{idx:04d}",
            tier=tier,
            ead=ead,
            eir=0.22,
            tenor_months=6,
            months_elapsed=2,
            dpd=dpd,
            tier_downgrades=downgrades,
            pd_12m=pd_12m,
            marginal_pds=marginal,
            lgd=lgd,
        ))

    print("\n[+] CECL / IFRS 9 Multi-Stage Loss Reserving across Macroeconomic Cycles:")
    cycle_scenarios = [
        ("Expansion (Z=+1.5)", 1.5),
        ("Baseline Neutral (Z=0.0)", 0.0),
        ("Mild Stress (Z=-1.0)", -1.0),
        ("Severe Recession (Z=-2.0)", -2.0),
    ]

    print(f"    {'Macro Scenario':<26} | {'Stage 1 ECL':<13} | {'Stage 2 ECL':<13} | {'Stage 3 ECL':<13} | {'Total Dynamic Reserve':<22}")
    print("    " + "-" * 95)
    for sc_name, z in cycle_scenarios:
        res = DynamicReservesEngine.calculate_portfolio_reserves(staged_loans, macro_z=z)
        s1 = res["stage_ecls"][1]
        s2 = res["stage_ecls"][2]
        s3 = res["stage_ecls"][3]
        tot = res["total_dynamic_reserves"]
        print(
            f"    {sc_name:<26} | ${s1:<12,.2f} | ${s2:<12,.2f} | ${s3:<12,.2f} | "
            f"${tot:<12,.2f} ({res['total_reserve_ratio']*100:5.2f}%)"
        )

    # 2) Macro FX Swaps Hedging
    print("\n[+] Cross-Border MSME FX Swaps Hedging (USD Funding -> Emerging Market Lending):")
    currencies = [
        ("INR (Indian Rupee)", 83.50, 0.072, -0.0035, 10_000_000, 0.065),
        ("KES (Kenyan Shilling)", 131.00, 0.125, -0.0120, 15_000_000, 0.095),
        ("NGN (Nigerian Naira)", 1480.00, 0.220, -0.0450, 100_000_000, 0.160),
    ]
    print(f"    {'Currency':<22} | {'Spot':<8} | {'90d Forward':<11} | {'Local Exposure':<16} | {'Optimal USD Hedge':<18} | {'Hedge Ratio':<11}")
    print("    " + "-" * 95)
    for c_name, spot, r_loc, basis, local_cf, pd_m in currencies:
        fwd = MacroFXHedgingEngine.covered_interest_parity_forward(
            spot=spot, r_usd=0.05, r_local=r_loc, basis_spread=basis, T=0.25
        )
        fx_hedge = MacroFXHedgingEngine.compute_optimal_fx_hedge(
            local_cash_flow=local_cf, spot=spot, forward=fwd, pd=pd_m, hedge_type="credit_adjusted"
        )
        print(
            f"    {c_name:<22} | {spot:<8.2f} | {fwd:<11.2f} | {local_cf:<16,d} | "
            f"${fx_hedge['usd_hedge_notional']:<17,.2f} | {fx_hedge['hedge_ratio']*100:5.1f}%"
        )

    # 3) Asset-Liability Interest Rate Immunization
    print("\n[+] Asset-Liability Interest Rate Risk (ALM) Immunization via Swaps:")
    asset_cfs = [(0.25, 250_000), (0.50, 250_000), (0.75, 250_000), (1.0, 1_250_000)]
    liab_cfs = [(0.083, 1_850_000)]  # 1-month revolving floating LP capital

    irs_res = InterestRateHedgingEngine.calculate_irs_immunization(
        asset_cash_flows=asset_cfs,
        liability_cash_flows=liab_cfs,
        asset_yield=0.22,
        funding_yield=0.065,
        irs_tenor_years=1.0,
        irs_dv01_per_million=98.5,
    )
    print(f"    Asset Portfolio PV       : ${irs_res['asset_pv']:,.2f}")
    print(f"    Asset Modified Duration  : {irs_res['asset_d_mod']:.4f} years")
    print(f"    Asset DV01 (+1 bp shift) : ${irs_res['asset_dv01']:,.2f}")
    print(f"    Liability PV             : ${irs_res['liability_pv']:,.2f}")
    print(f"    Liability Mod Duration   : {irs_res['liability_d_mod']:.4f} years")
    print(f"    Liability DV01           : ${irs_res['liability_dv01']:,.2f}")
    print(f"    Net Duration Mismatch DV01: ${irs_res['net_dv01']:,.2f}")
    print(f"    Immunizing IRS Position  : {irs_res['immunization_direction']}")
    print(f"    Required IRS Notional    : ${irs_res['required_irs_notional']:,.2f}")

    return {
        "irs_notional": float(irs_res["required_irs_notional"]),
        "net_dv01": float(irs_res["net_dv01"]),
    }


def main():
    print("\n" + "#" * 80)
    print("# LENDERX QUANTITATIVE FINANCIAL AND MATHEMATICAL MODELING SUITE")
    print("#" * 80 + "\n")

    res_markov = run_markov_analysis()
    res_structural = run_structural_default_analysis()
    res_portfolio = run_portfolio_risk_analysis()
    res_hedging = run_reserving_and_hedging_analysis()

    print("\n" + "=" * 80)
    print("ALL QUANTITATIVE MODELING AND SIMULATION PHASES COMPLETED SUCCESSFULLY.")
    print("=" * 80 + "\n")


if __name__ == "__main__":
    main()
