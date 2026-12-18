
def calculate_temperature_risk(temperature):
    """
    Calculate temperature risk on a scale of 0 to 100.
    Lower temperatures indicate higher cold-wave risk.
    """

    if temperature <= 0:
        return 100
    elif temperature <= 5:
        return 85
    elif temperature <= 10:
        return 65
    elif temperature <= 15:
        return 40
    else:
        return 20


def calculate_risk_level(risk_score):
    if risk_score >= 80:
        return "Critical"
    elif risk_score >= 60:
        return "High"
    elif risk_score >= 40:
        return "Moderate"
    else:
        return "Low"


def calculate_neighbourhood_risk(neighbourhoods):
    """
    Calculate risk scores for multiple neighbourhoods.
    """

    if not neighbourhoods:
        return []

    max_population = max(
        item["population"] for item in neighbourhoods
    )

    if max_population <= 0:
        raise ValueError("Population must be positive")

    results = []

    for item in neighbourhoods:

        temperature = item["temperature"]
        population = item["population"]

        if population <= 0:
            raise ValueError("Population must be positive")

        temperature_risk = calculate_temperature_risk(
            temperature
        )

        population_risk = (
            population / max_population
        ) * 100

        risk_score = round(
            (temperature_risk * 0.70) +
            (population_risk * 0.30)
        )

        results.append({
            "name": item["name"],
            "temperature": temperature,
            "population": population,
            "risk_score": risk_score,
            "risk_level": calculate_risk_level(risk_score)
        })

    return sorted(
        results,
        key=lambda x: x["risk_score"],
        reverse=True
    )
