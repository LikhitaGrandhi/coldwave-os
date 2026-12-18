
def generate_allocation_explanations(result):
    explanations = []

    for item in result["allocations"]:
        name = item["name"]
        allocated = item["allocated_blankets"]
        risk_score = item.get("risk_score", 0)
        unmet = item.get("unmet_demand", 0)

        explanation = (
            f"{name} received {allocated} additional blankets "
            f"because its risk score is {risk_score}."
        )

        if unmet > 0:
            explanation += (
                f" There is still an unmet demand of {unmet} blankets "
                f"because available stock was limited."
            )
        else:
            explanation += " Its blanket demand has been fulfilled."

        explanations.append({
            "neighbourhood": name,
            "explanation": explanation
        })

    return explanations
