"""Compile a friendly YAML flow DSL into JSON Schema + JSONForms/RJSF UI schemas.

A strategist writes a flat list of fields (or grouped `steps`) in YAML; this turns it into
the contract the frontend renders. Conditionals are declarative:

  show_if: { field: is_fraud, equals: "Yes" }      # same-page reveal, or a whole step
  steps: [ {title, fields, show_if?}, ... ]         # multi-page wizard (Categorization stepper)

Adding a flow == adding a YAML file. The only thing that ever needs code is a brand-new
control TYPE (one mapping here + one renderer in the frontend engine), reusable forever.

Conditional requiredness/constraints are emitted as JSON-Schema `if/then` so a hidden field
never blocks submit, and a shown field is enforced — all declarative, no per-form hooks.
"""

from __future__ import annotations

import json
import sys
from pathlib import Path

import yaml

FLOWS_DIR = Path(__file__).parent / "flows"


def _scope(field: str) -> str:
    return f"#/properties/{field}"


def _cond_schema(cond: dict) -> dict:
    if "equals" in cond:
        return {"const": cond["equals"]}
    if "one_of" in cond:
        return {"enum": cond["one_of"]}
    raise ValueError(f"show_if needs 'equals' or 'one_of': {cond!r}")


def _rule(cond: dict) -> dict:
    return {"effect": "SHOW", "condition": {"scope": _scope(cond["field"]), "schema": _cond_schema(cond)}}


def field_parts(f: dict):
    """Return (name, base_property, value_constraints, ui_options, rjsf_entry).

    `base_property` is the structural schema (type/enum/items) — safe to apply even when the
    field is hidden. `value_constraints` (minLength/minItems/pattern/const) are placed on the
    base for unconditional fields, or inside an `if/then` for conditional ones.
    """
    name, ftype, label = f["name"], f["type"], f.get("label", f["name"])
    base: dict = {"title": label}
    constraints: dict = {}
    options: dict = {}
    rjsf = None

    if ftype == "short_text":
        base["type"] = "string"
        if "min_length" in f:
            constraints["minLength"] = f["min_length"]
            options["minLength"] = f["min_length"]
        if "pattern" in f:
            constraints["pattern"] = f["pattern"]
        if f.get("placeholder"):
            options["placeholder"] = f["placeholder"]
            rjsf = {"ui:placeholder": f["placeholder"]}

    elif ftype == "long_text":
        base["type"] = "string"
        if "min_length" in f:
            constraints["minLength"] = f["min_length"]
            options["minLength"] = f["min_length"]
        options["control"] = "multiline"
        if f.get("placeholder"):
            options["placeholder"] = f["placeholder"]
        rjsf = {"ui:widget": "textarea"}

    elif ftype == "choice":
        base["type"] = "string"
        base["enum"] = f["options"]
        options["control"] = "choice"
        rjsf = {"ui:widget": "radio"}

    elif ftype == "tier":
        tiers = f["tiers"]
        base.update({"type": "integer", "minimum": 0, "maximum": len(tiers) - 1, "default": 0})
        options["control"] = "tier"
        options["tiers"] = tiers
        rjsf = {"ui:widget": "tierSlider"}

    elif ftype == "documents":
        base["type"] = "array"
        base["items"] = {"type": "string"}
        if "min_items" in f:
            constraints["minItems"] = f["min_items"]
        options["control"] = "documents"
        options["minItems"] = f.get("min_items", 1)
        rjsf = {"ui:field": "fileUpload"}

    elif ftype == "toggle":
        base.update({"type": "boolean", "default": False})
        options["toggle"] = True
        rjsf = {"ui:widget": "switch"}

    elif ftype == "attestation":
        base["type"] = "boolean"
        constraints["const"] = True  # must be true — declarative, no hook
        options["control"] = "attestation"
        rjsf = {"ui:widget": "checkbox"}

    else:
        raise ValueError(f"Unknown field type: {ftype!r} (field {name!r})")

    return name, base, constraints, options, rjsf


def _control(name: str, options: dict, own_show_if: dict | None) -> dict:
    el: dict = {"type": "Control", "scope": _scope(name)}
    if options:
        el["options"] = options
    if own_show_if:
        el["rule"] = _rule(own_show_if)
    return el


def compile_flow(spec: dict) -> dict:
    props: dict = {}
    order: list[str] = []
    required: list[str] = []  # unconditional
    rjsf_ui: dict = {}
    # one bucket per distinct condition → becomes one if/then entry
    buckets: dict[str, dict] = {}

    def bucket_for(cond: dict) -> dict:
        key = json.dumps(cond, sort_keys=True, ensure_ascii=False)
        return buckets.setdefault(key, {"cond": cond, "required": [], "props": {}})

    def add_field(f: dict, step_cond: dict | None):
        name, base, constraints, options, rjsf = field_parts(f)
        own_cond = f.get("show_if")
        effective = own_cond or step_cond
        order.append(name)
        if rjsf:
            rjsf_ui[name] = rjsf
        if effective:
            props[name] = base  # constraints deferred to if/then
            if constraints:
                bucket_for(effective)["props"][name] = constraints
            if f.get("required"):
                bucket_for(effective)["required"].append(name)
        else:
            props[name] = {**base, **constraints}
            if f.get("required"):
                required.append(name)
        return _control(name, options, own_cond)

    if spec.get("steps"):
        categories = []
        for step in spec["steps"]:
            step_cond = step.get("show_if")
            elements = [add_field(f, step_cond) for f in step["fields"]]
            cat: dict = {"type": "Category", "label": step.get("title", ""), "elements": elements}
            if step_cond:
                cat["rule"] = _rule(step_cond)
            categories.append(cat)
        ui_schema = {"type": "Categorization", "options": {"variant": "stepper"}, "elements": categories}
    else:
        elements = [add_field(f, None) for f in spec["fields"]]
        ui_schema = {"type": "VerticalLayout", "elements": elements}

    rjsf_ui["ui:order"] = order

    data_schema: dict = {"type": "object", "properties": props}
    if required:
        data_schema["required"] = required
    all_of = []
    for b in buckets.values():
        then: dict = {}
        if b["required"]:
            then["required"] = b["required"]
        if b["props"]:
            then["properties"] = b["props"]
        if then:
            all_of.append(
                {
                    "if": {
                        "properties": {b["cond"]["field"]: _cond_schema(b["cond"])},
                        "required": [b["cond"]["field"]],
                    },
                    "then": then,
                }
            )
    if all_of:
        data_schema["allOf"] = all_of

    return {
        "id": spec["id"],
        "title": spec.get("title", spec["id"]),
        "description": spec.get("description"),
        "submitLabel": spec.get("submit_label", "Submit"),
        "dataSchema": data_schema,
        "uiSchema": ui_schema,
        "rjsfUiSchema": rjsf_ui,
    }


def load_all() -> dict:
    out: dict = {}
    for path in sorted(FLOWS_DIR.glob("*.yaml")):
        spec = yaml.safe_load(path.read_text())
        out[spec["id"]] = compile_flow(spec)
    return out


if __name__ == "__main__":
    json.dump(load_all(), sys.stdout, indent=2, ensure_ascii=False)
    sys.stdout.write("\n")
