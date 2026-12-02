// Generated from the 30-Minute Cofounder Compatibility Assessment workbook (Data Dictionary sheet).
// 60 statements across 12 weighted domains. Do not reorder: response codes depend on item order.
const DOMAINS = [
  {
    "name": "Mission & Ambition",
    "weight": 1.15
  },
  {
    "name": "Commitment & Life Capacity",
    "weight": 1.25
  },
  {
    "name": "Roles & Leadership",
    "weight": 1.1
  },
  {
    "name": "Decision-Making & Governance",
    "weight": 1.2
  },
  {
    "name": "Communication & Trust",
    "weight": 1.25
  },
  {
    "name": "Conflict & Repair",
    "weight": 1.2
  },
  {
    "name": "Work Style & Execution",
    "weight": 0.9
  },
  {
    "name": "Money & Compensation",
    "weight": 1.25
  },
  {
    "name": "Equity & Founder Departure",
    "weight": 1.35
  },
  {
    "name": "Capital & Growth Strategy",
    "weight": 1.05
  },
  {
    "name": "Ethics & Reputation",
    "weight": 1.4
  },
  {
    "name": "Risk, Resilience & Exit",
    "weight": 1.1
  }
];

const ITEMS = [
  {"id": "FP30_01", "n": 1, "domain": "Mission & Ambition", "text": "I am motivated by solving this specific problem, not simply by being a founder.", "weight": 1.15, "critical": true, "tag": "mission_specificity"},
  {"id": "FP30_02", "n": 2, "domain": "Mission & Ambition", "text": "I would still want to build this company if meaningful progress took five years.", "weight": 1.15, "critical": true, "tag": "long_horizon_commitment"},
  {"id": "FP30_03", "n": 3, "domain": "Mission & Ambition", "text": "Creating meaningful customer impact matters to me at least as much as creating personal wealth.", "weight": 1.15, "critical": false, "tag": "impact_wealth_balance"},
  {"id": "FP30_04", "n": 4, "domain": "Mission & Ambition", "text": "I want to build a large, enduring company rather than a small lifestyle business.", "weight": 1.15, "critical": true, "tag": "scale_ambition"},
  {"id": "FP30_05", "n": 5, "domain": "Mission & Ambition", "text": "I would prefer rapid growth even if it required giving up some control.", "weight": 1.15, "critical": true, "tag": "growth_control_tradeoff"},
  {"id": "FP30_06", "n": 6, "domain": "Commitment & Life Capacity", "text": "I can make this venture my primary professional commitment within twelve months.", "weight": 1.25, "critical": true, "tag": "full_time_readiness"},
  {"id": "FP30_07", "n": 7, "domain": "Commitment & Life Capacity", "text": "I am willing to sustain periods of sixty or more work hours per week when genuinely necessary.", "weight": 1.25, "critical": false, "tag": "surge_capacity"},
  {"id": "FP30_08", "n": 8, "domain": "Commitment & Life Capacity", "text": "I am willing to deprioritize side projects that compete with this venture.", "weight": 1.25, "critical": true, "tag": "focus"},
  {"id": "FP30_09", "n": 9, "domain": "Commitment & Life Capacity", "text": "I can tolerate substantial income and career uncertainty for several years.", "weight": 1.25, "critical": true, "tag": "career_uncertainty"},
  {"id": "FP30_10", "n": 10, "domain": "Commitment & Life Capacity", "text": "I am willing to relocate if the company has a compelling strategic need.", "weight": 1.25, "critical": false, "tag": "relocation_flexibility"},
  {"id": "FP30_11", "n": 11, "domain": "Roles & Leadership", "text": "Each major business function should have one clearly accountable founder.", "weight": 1.1, "critical": true, "tag": "role_clarity"},
  {"id": "FP30_12", "n": 12, "domain": "Roles & Leadership", "text": "I am comfortable giving my cofounder final authority in areas they own.", "weight": 1.1, "critical": true, "tag": "delegated_authority"},
  {"id": "FP30_13", "n": 13, "domain": "Roles & Leadership", "text": "The CEO role should go to the person best suited for the company’s current stage.", "weight": 1.1, "critical": true, "tag": "ceo_flexibility"},
  {"id": "FP30_14", "n": 14, "domain": "Roles & Leadership", "text": "A founder can be replaced in an operating role without automatically losing ownership rights.", "weight": 1.1, "critical": false, "tag": "role_ownership_separation"},
  {"id": "FP30_15", "n": 15, "domain": "Roles & Leadership", "text": "Founder roles should change as the company and team evolve.", "weight": 1.1, "critical": false, "tag": "role_adaptability"},
  {"id": "FP30_16", "n": 16, "domain": "Decision-Making & Governance", "text": "One founder should have explicit authority to break deadlocks.", "weight": 1.2, "critical": true, "tag": "deadlock_authority"},
  {"id": "FP30_17", "n": 17, "domain": "Decision-Making & Governance", "text": "Important irreversible decisions should require agreement from both founders.", "weight": 1.2, "critical": true, "tag": "reserved_decisions"},
  {"id": "FP30_18", "n": 18, "domain": "Decision-Making & Governance", "text": "Once a decision is made through the agreed process, both founders should support it publicly.", "weight": 1.2, "critical": true, "tag": "decision_commitment"},
  {"id": "FP30_19", "n": 19, "domain": "Decision-Making & Governance", "text": "Important decisions should be documented with their rationale and owner.", "weight": 1.2, "critical": false, "tag": "decision_documentation"},
  {"id": "FP30_20", "n": 20, "domain": "Decision-Making & Governance", "text": "A board may appropriately replace a founder as CEO if the company needs different leadership.", "weight": 1.2, "critical": true, "tag": "board_authority"},
  {"id": "FP30_21", "n": 21, "domain": "Communication & Trust", "text": "Cofounders should disclose bad news to each other immediately.", "weight": 1.25, "critical": true, "tag": "bad_news_speed"},
  {"id": "FP30_22", "n": 22, "domain": "Communication & Trust", "text": "I prefer direct feedback even when it feels uncomfortable.", "weight": 1.25, "critical": true, "tag": "feedback_directness"},
  {"id": "FP30_23", "n": 23, "domain": "Communication & Trust", "text": "Important agreements should be written down rather than left to memory.", "weight": 1.25, "critical": false, "tag": "documentation_preference"},
  {"id": "FP30_24", "n": 24, "domain": "Communication & Trust", "text": "I am comfortable sharing personal constraints that could affect my work with my cofounder.", "weight": 1.25, "critical": true, "tag": "constraint_transparency"},
  {"id": "FP30_25", "n": 25, "domain": "Communication & Trust", "text": "Withholding material information from a cofounder is unacceptable even when intended to protect them.", "weight": 1.25, "critical": true, "tag": "information_transparency"},
  {"id": "FP30_26", "n": 26, "domain": "Conflict & Repair", "text": "Founder disagreements should normally be addressed within forty-eight hours.", "weight": 1.2, "critical": false, "tag": "conflict_speed"},
  {"id": "FP30_27", "n": 27, "domain": "Conflict & Repair", "text": "I can apologize without first requiring the other person to admit fault.", "weight": 1.2, "critical": true, "tag": "repair_capacity"},
  {"id": "FP30_28", "n": 28, "domain": "Conflict & Repair", "text": "When emotions are high, a defined cooling-off period can improve the conversation.", "weight": 1.2, "critical": false, "tag": "cooling_off"},
  {"id": "FP30_29", "n": 29, "domain": "Conflict & Repair", "text": "Persistent founder conflict should be brought to a neutral third party.", "weight": 1.2, "critical": true, "tag": "mediation_openness"},
  {"id": "FP30_30", "n": 30, "domain": "Conflict & Repair", "text": "I can separate criticism of my work from criticism of me personally.", "weight": 1.2, "critical": true, "tag": "feedback_resilience"},
  {"id": "FP30_31", "n": 31, "domain": "Work Style & Execution", "text": "Shipping a useful version quickly is usually better than waiting for a polished version.", "weight": 0.9, "critical": false, "tag": "speed_quality_tradeoff"},
  {"id": "FP30_32", "n": 32, "domain": "Work Style & Execution", "text": "I naturally create structure, plans, and follow-up systems.", "weight": 0.9, "critical": false, "tag": "structure_orientation"},
  {"id": "FP30_33", "n": 33, "domain": "Work Style & Execution", "text": "I work effectively when goals are clear but methods are loosely defined.", "weight": 0.9, "critical": false, "tag": "ambiguity_tolerance"},
  {"id": "FP30_34", "n": 34, "domain": "Work Style & Execution", "text": "I consistently close loops and communicate early when a commitment will slip.", "weight": 0.9, "critical": true, "tag": "reliability"},
  {"id": "FP30_35", "n": 35, "domain": "Work Style & Execution", "text": "I am comfortable changing priorities rapidly when evidence changes.", "weight": 0.9, "critical": false, "tag": "adaptability"},
  {"id": "FP30_36", "n": 36, "domain": "Money & Compensation", "text": "Founders should disclose personal financial constraints before setting compensation.", "weight": 1.25, "critical": true, "tag": "financial_transparency"},
  {"id": "FP30_37", "n": 37, "domain": "Money & Compensation", "text": "Founder salaries may reasonably differ based on role or personal circumstances.", "weight": 1.25, "critical": true, "tag": "salary_differentiation"},
  {"id": "FP30_38", "n": 38, "domain": "Money & Compensation", "text": "I am willing to accept below-market compensation during the early years.", "weight": 1.25, "critical": true, "tag": "salary_sacrifice"},
  {"id": "FP30_39", "n": 39, "domain": "Money & Compensation", "text": "Neither founder should make a material personal financial commitment for the company without written consent.", "weight": 1.25, "critical": true, "tag": "financial_authority"},
  {"id": "FP30_40", "n": 40, "domain": "Money & Compensation", "text": "Business expenses and reimbursements should follow the same documented policy for both founders.", "weight": 1.25, "critical": false, "tag": "expense_fairness"},
  {"id": "FP30_41", "n": 41, "domain": "Equity & Founder Departure", "text": "All founder equity should vest over time.", "weight": 1.35, "critical": true, "tag": "vesting"},
  {"id": "FP30_42", "n": 42, "domain": "Equity & Founder Departure", "text": "Equity should reflect expected future contribution, not only the original idea.", "weight": 1.35, "critical": true, "tag": "future_contribution"},
  {"id": "FP30_43", "n": 43, "domain": "Equity & Founder Departure", "text": "A founder who stops contributing should not retain the same future upside as an active founder.", "weight": 1.35, "critical": true, "tag": "inactive_founder_equity"},
  {"id": "FP30_44", "n": 44, "domain": "Equity & Founder Departure", "text": "The company should be able to repurchase unvested shares when a founder leaves.", "weight": 1.35, "critical": true, "tag": "repurchase_right"},
  {"id": "FP30_45", "n": 45, "domain": "Equity & Founder Departure", "text": "Founder departure terms should distinguish good-faith life events from harmful conduct.", "weight": 1.35, "critical": true, "tag": "departure_fairness"},
  {"id": "FP30_46", "n": 46, "domain": "Capital & Growth Strategy", "text": "I am willing to give up meaningful ownership to accelerate growth with outside capital.", "weight": 1.05, "critical": true, "tag": "dilution_tolerance"},
  {"id": "FP30_47", "n": 47, "domain": "Capital & Growth Strategy", "text": "Customer revenue should be prioritized before institutional fundraising when feasible.", "weight": 1.05, "critical": false, "tag": "revenue_before_capital"},
  {"id": "FP30_48", "n": 48, "domain": "Capital & Growth Strategy", "text": "Investors should be selected for values and strategic fit, not only valuation.", "weight": 1.05, "critical": true, "tag": "investor_fit"},
  {"id": "FP30_49", "n": 49, "domain": "Capital & Growth Strategy", "text": "I am comfortable with the reporting discipline and reduced autonomy required by institutional capital.", "weight": 1.05, "critical": true, "tag": "institutional_readiness"},
  {"id": "FP30_50", "n": 50, "domain": "Capital & Growth Strategy", "text": "I would rather grow more slowly than accept capital from an investor whose values conflict with ours.", "weight": 1.05, "critical": true, "tag": "capital_values_boundary"},
  {"id": "FP30_51", "n": 51, "domain": "Ethics & Reputation", "text": "I would rather miss a target than present a misleading metric.", "weight": 1.4, "critical": true, "tag": "truthful_metrics"},
  {"id": "FP30_52", "n": 52, "domain": "Ethics & Reputation", "text": "We should decline revenue that materially conflicts with our stated values.", "weight": 1.4, "critical": true, "tag": "values_over_revenue"},
  {"id": "FP30_53", "n": 53, "domain": "Ethics & Reputation", "text": "Customer and employee privacy should be protected beyond the legal minimum when practical.", "weight": 1.4, "critical": true, "tag": "privacy_standard"},
  {"id": "FP30_54", "n": 54, "domain": "Ethics & Reputation", "text": "A founder’s serious misconduct outside work can justify removal from leadership.", "weight": 1.4, "critical": true, "tag": "conduct_accountability"},
  {"id": "FP30_55", "n": 55, "domain": "Ethics & Reputation", "text": "We should openly acknowledge material product limitations and risks.", "weight": 1.4, "critical": true, "tag": "risk_disclosure"},
  {"id": "FP30_56", "n": 56, "domain": "Risk, Resilience & Exit", "text": "I can make consequential decisions with incomplete information.", "weight": 1.1, "critical": false, "tag": "decision_under_uncertainty"},
  {"id": "FP30_57", "n": 57, "domain": "Risk, Resilience & Exit", "text": "I remain constructive and effective after a major setback.", "weight": 1.1, "critical": true, "tag": "setback_resilience"},
  {"id": "FP30_58", "n": 58, "domain": "Risk, Resilience & Exit", "text": "I am willing to shut down or radically pivot when evidence invalidates the plan.", "weight": 1.1, "critical": true, "tag": "pivot_willingness"},
  {"id": "FP30_59", "n": 59, "domain": "Risk, Resilience & Exit", "text": "Founders should define in advance the conditions for stopping the venture.", "weight": 1.1, "critical": true, "tag": "shutdown_criteria"},
  {"id": "FP30_60", "n": 60, "domain": "Risk, Resilience & Exit", "text": "Remaining independent is more important to me than achieving an early exit.", "weight": 1.1, "critical": true, "tag": "independence_exit_tradeoff"}
];

if (typeof module !== 'undefined') module.exports = { DOMAINS, ITEMS };
