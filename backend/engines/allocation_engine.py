
def allocate_blankets(neighbourhoods, total_blankets):
    """
    Allocate blankets based on risk score and unmet demand.
    """

    if total_blankets < 0:
        raise ValueError("Total blankets cannot be negative")

    allocation_data = []

    for item in neighbourhoods:
        risk_score = item["risk_score"]
        required = item["required_blankets"]
        existing = item["existing_blankets"]

        if not 0 <= risk_score <= 100:
            raise ValueError("Risk score must be between 0 and 100")

        if required < 0 or existing < 0:
            raise ValueError("Blanket quantities cannot be negative")

        unmet_demand = max(0, required - existing)

        allocation_data.append({
            "name": item["name"],
            "risk_score": risk_score,
            "required_blankets": required,
            "existing_blankets": existing,
            "unmet_demand": unmet_demand,
            "allocated_blankets": 0
        })

    remaining = total_blankets

    while remaining > 0:

        eligible = [
            item for item in allocation_data
            if item["allocated_blankets"] < item["unmet_demand"]
        ]

        if not eligible:
            break

        total_weight = sum(
            item["risk_score"] for item in eligible
        )

        if total_weight == 0:
            eligible.sort(
                key=lambda x: x["unmet_demand"],
                reverse=True
            )
            for item in eligible:
                if remaining == 0:
                    break

                item["allocated_blankets"] += 1
                remaining -= 1

            continue

        distributed = 0

        for item in eligible:
            share = int(
                remaining * item["risk_score"] / total_weight
            )

            available_demand = (
                item["unmet_demand"] -
                item["allocated_blankets"]
            )

            amount = min(share, available_demand)

            item["allocated_blankets"] += amount
            distributed += amount

        remaining -= distributed

        if distributed == 0:
            eligible.sort(
                key=lambda x: x["risk_score"],
                reverse=True
            )

            for item in eligible:
                if remaining == 0:
                    break

                if item["allocated_blankets"] < item["unmet_demand"]:
                    item["allocated_blankets"] += 1
                    remaining -= 1

    results = []

    for item in allocation_data:
        results.append({
            "name": item["name"],
            "risk_score": item["risk_score"],
            "required_blankets": item["required_blankets"],
            "existing_blankets": item["existing_blankets"],
            "allocated_blankets": item["allocated_blankets"],
            "unmet_demand": (
                item["unmet_demand"] -
                item["allocated_blankets"]
            )
        })

    return {
        "total_available": total_blankets,
        "total_allocated": sum(
            item["allocated_blankets"] for item in results
        ),
        "remaining_stock": remaining,
        "allocations": results
    }
