from fastapi import APIRouter, Query, HTTPException, Body
from typing import Optional, List, Dict, Any
from pydantic import BaseModel, Field

from app.core.ontology_manager import OntologyManager
from app.core.reasoning_engine import ReasoningEngine

router = APIRouter(prefix="/ontology", tags=["Ontology Management & SPARQL"])
onto_manager = OntologyManager()
reasoning_engine = ReasoningEngine(onto_manager)

class TripleCreateRequest(BaseModel):
    subject: str = Field(..., description="Subject term or URI (e.g. 'GreenLeafCafe')")
    predicate: str = Field(..., description="Predicate relation (e.g. 'servesCuisine' or 'locatedIn')")
    object: str = Field(..., description="Object term or value (e.g. 'PrefVegan')")
    is_literal: bool = Field(False, description="True if object is a literal string/number")
    datatype: Optional[str] = Field(None, description="XML Schema datatype URI if literal")

class TripleDeleteRequest(BaseModel):
    subject: str = Field(..., description="Subject to match or '*'")
    predicate: str = Field(..., description="Predicate to match or '*'")
    object: str = Field(..., description="Object to match or '*'")

class SPARQLQueryRequest(BaseModel):
    query: str = Field(..., description="Full SPARQL SELECT query string")

@router.get("/graph")
async def get_knowledge_graph():
    """Returns the complete knowledge graph formatted for React Flow canvas."""
    return onto_manager.to_react_flow_data()

@router.get("/triples")
async def get_all_triples(
    limit: int = Query(100, ge=1, le=1000),
    offset: int = Query(0, ge=0),
    search: Optional[str] = None
):
    """Returns RDF triples loaded in the active ontology triple store."""
    triples = onto_manager.get_all_triples(limit=limit, offset=offset, search=search)
    return {
        "total": len(onto_manager.get_graph()),
        "returned": len(triples),
        "offset": offset,
        "triples": triples
    }

@router.post("/triples")
async def create_triple(req: TripleCreateRequest):
    """Dynamically asserts and adds a new RDF triple to the active ontology graph."""
    success = onto_manager.add_triple(
        subject=req.subject,
        predicate=req.predicate,
        obj=req.object,
        is_literal=req.is_literal,
        datatype=req.datatype
    )
    if not success:
        raise HTTPException(status_code=400, detail="Failed to assert triple in RDF graph.")
    return {
        "status": "success",
        "message": f"Asserted ({req.subject}, {req.predicate}, {req.object})",
        "total_triples": len(onto_manager.get_graph())
    }

@router.delete("/triples")
async def remove_triple(req: TripleDeleteRequest):
    """Deletes matching RDF triples from the ontology knowledge base."""
    success = onto_manager.remove_triple(
        subject=req.subject,
        predicate=req.predicate,
        obj=req.object
    )
    if not success:
        raise HTTPException(status_code=400, detail="Failed to remove triple from RDF graph.")
    return {
        "status": "success",
        "message": f"Removed matching triples for ({req.subject}, {req.predicate}, {req.object})",
        "total_triples": len(onto_manager.get_graph())
    }

@router.get("/classes")
async def get_ontology_classes():
    """Returns all OWL 2 / RDFS classes defined in the ontology schema."""
    classes = onto_manager.get_ontology_classes()
    return {
        "count": len(classes),
        "classes": classes
    }

@router.get("/properties")
async def get_ontology_properties():
    """Returns all OWL Object and Datatype properties with domains and ranges."""
    props = onto_manager.get_ontology_properties()
    return {
        "count": len(props),
        "properties": props
    }

@router.post("/sparql")
async def execute_sparql_query(req: SPARQLQueryRequest):
    """Executes a custom SPARQL query directly against the RDFLib knowledge base."""
    result = onto_manager.execute_arbitrary_sparql(req.query)
    if not result.get("success", False):
        raise HTTPException(status_code=400, detail=result.get("error", "SPARQL execution error"))
    return result

@router.post("/reason")
async def run_reasoning_closure():
    """Executes W3C OWL 2 RL deductive closure over the active knowledge base."""
    _, initial_count, final_count = reasoning_engine.run_owl_rl_deduction()
    return {
        "status": "success",
        "semantics": "W3C OWL 2 RL",
        "initial_triples": initial_count,
        "final_triples": final_count,
        "inferred_triples_count": final_count - initial_count
    }

@router.get("/facilities")
async def get_facilities():
    """Returns all facility entities registered in the ontology via SPARQL retrieval."""
    facilities = onto_manager.query_facilities()
    return {
        "count": len(facilities),
        "facilities": facilities
    }
