from langgraph.graph import END, StateGraph

from app.agents.nodes import audit_node, copywrite_node, extract_node, factcheck_node
from app.agents.state import AgentState

MAX_ITERATIONS = 3


def _route_factcheck(state: AgentState) -> str:
    if state["is_approved"] or state.get("iteration_count", 0) >= MAX_ITERATIONS:
        return END
    return "copywriter"


def build_graph() -> StateGraph:
    workflow = StateGraph(AgentState)

    workflow.add_node("extractor", extract_node)
    workflow.add_node("auditor", audit_node)
    workflow.add_node("copywriter", copywrite_node)
    workflow.add_node("factchecker", factcheck_node)

    workflow.set_entry_point("extractor")
    workflow.add_edge("extractor", "auditor")
    workflow.add_edge("auditor", "copywriter")
    workflow.add_edge("copywriter", "factchecker")
    workflow.add_conditional_edges(
        "factchecker",
        _route_factcheck,
        {END: END, "copywriter": "copywriter"},
    )

    return workflow.compile()


app_graph = build_graph()
