
from engines.allocation_engine import allocate_blankets


def reallocate_resources(
    neighbourhoods,
    available_blankets,
    previous_allocations=None
):
    """
    Generate an updated resource allocation plan.

    neighbourhoods must contain the latest risk scores,
    required blankets and existing local stock.

    Existing local stock must already include any blankets
    delivered under the previous allocation plan.
    """

    new_plan = allocate_blankets(
        neighbourhoods,
        available_blankets
    )

    previous_allocations = previous_allocations or {}

    for item in new_plan["allocations"]:

        name = item["name"]

        previous_amount = previous_allocations.get(name, 0)
        new_amount = item["allocated_blankets"]

        item["previous_allocation"] = previous_amount
        item["allocation_change"] = new_amount - previous_amount

    return new_plan
