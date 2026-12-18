
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from database.connection import SessionLocal
from models.neighbourhood import Neighbourhood
from models.resource import Resource
from engines.explanation_engine import generate_allocation_explanations
from engines.risk_engine import calculate_neighbourhood_risk
from engines.allocation_engine import allocate_blankets
from engines.reallocation_engine import reallocate_resources
router = APIRouter()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


class NeighbourhoodDemand(BaseModel):
    neighbourhood_id: int
    required_blankets: int = Field(ge=0)
    existing_blankets: int = Field(default=0, ge=0)


class AllocationRequest(BaseModel):
    neighbourhoods: list[NeighbourhoodDemand]


class ReallocationRequest(AllocationRequest):
    previous_allocations: dict[str, int] = Field(default_factory=dict)

@router.post("/calculate")
def calculate_resource_allocation(
    data: AllocationRequest,
    db: Session = Depends(get_db)
):
    try:
        # Get available neighbourhoods
        neighbourhoods = db.query(Neighbourhood).all()

        if not neighbourhoods:
            raise HTTPException(
                status_code=404,
                detail="No neighbourhoods found"
            )

        # Get blanket inventory
        blanket_resource = db.query(Resource).filter(
            Resource.name.ilike("%blanket%")
        ).first()

        if not blanket_resource:
            raise HTTPException(
                status_code=404,
                detail="Blanket inventory not found"
            )

        # Calculate updated risk scores
        risk_input = [
            {
                "name": item.name,
                "population": item.population,
                "temperature": item.temperature
            }
            for item in neighbourhoods
        ]

        risk_results = calculate_neighbourhood_risk(risk_input)

        risk_map = {
            item["name"]: item
            for item in risk_results
        }

        demand_map = {
            item.neighbourhood_id: item
            for item in data.neighbourhoods
        }

        if len(demand_map) != len(data.neighbourhoods):
            raise HTTPException(
                status_code=400,
                detail="Duplicate neighbourhood IDs"
            )

        # Prepare allocation input
        allocation_input = []

        for neighbourhood in neighbourhoods:

            demand = demand_map.get(neighbourhood.id)

            if demand is None:
                raise HTTPException(
                    status_code=400,
                    detail=f"Missing demand for {neighbourhood.name}"
                )

            risk = risk_map[neighbourhood.name]

            allocation_input.append({
                "name": neighbourhood.name,
                "risk_score": risk["risk_score"],
                "required_blankets": demand.required_blankets,
                "existing_blankets": demand.existing_blankets
            })

        # Calculate allocation
        result = allocate_blankets(
            allocation_input,
            blanket_resource.quantity
        )
        result["explanations"] = generate_allocation_explanations(result)
        result["risk_assessment"] = risk_results
        result["resource"] = {
            "name": blanket_resource.name,
            "available_stock": blanket_resource.quantity
        }

        return result

    except HTTPException:
        raise

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Allocation calculation failed: {str(error)}"
        )

@router.post("/reallocate")
def recalculate_resource_allocation(
    data: ReallocationRequest,
    db: Session = Depends(get_db)
):
    try:
        neighbourhoods = db.query(Neighbourhood).all()

        if not neighbourhoods:
            raise HTTPException(
                status_code=404,
                detail="No neighbourhoods found"
            )

        blanket_resource = db.query(Resource).filter(
            Resource.name.ilike("%blanket%")
        ).first()

        if not blanket_resource:
            raise HTTPException(
                status_code=404,
                detail="Blanket inventory not found"
            )

        risk_input = [
            {
                "name": item.name,
                "population": item.population,
                "temperature": item.temperature
            }
            for item in neighbourhoods
        ]

        risk_results = calculate_neighbourhood_risk(risk_input)

        risk_map = {
            item["name"]: item
            for item in risk_results
        }

        demand_map = {
            item.neighbourhood_id: item
            for item in data.neighbourhoods
        }

        if len(demand_map) != len(data.neighbourhoods):
            raise HTTPException(
                status_code=400,
                detail="Duplicate neighbourhood IDs"
            )

        allocation_input = []

        for neighbourhood in neighbourhoods:

            demand = demand_map.get(neighbourhood.id)

            if demand is None:
                raise HTTPException(
                    status_code=400,
                    detail=f"Missing demand for {neighbourhood.name}"
                )

            risk = risk_map[neighbourhood.name]

            allocation_input.append({
                "name": neighbourhood.name,
                "risk_score": risk["risk_score"],
                "required_blankets": demand.required_blankets,
                "existing_blankets": demand.existing_blankets
            })

        result = reallocate_resources(
            allocation_input,
            blanket_resource.quantity,
            data.previous_allocations
        )
        result["explanations"] = generate_allocation_explanations(result)
        result["risk_assessment"] = risk_results

        result["resource"] = {
            "name": blanket_resource.name,
            "available_stock": blanket_resource.quantity
        }

        return result

    except HTTPException:
        raise

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Resource reallocation failed: {str(error)}"
        )