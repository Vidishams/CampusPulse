"""
MongoDB stores an ObjectId under _id, but Pydantic/JSON need a plain
string "id". These two helpers are used everywhere a document goes
in/out of the DB so we don't repeat the conversion logic in every route.
"""
from bson import ObjectId


def doc_to_out(doc: dict) -> dict:
    doc = dict(doc)
    doc["id"] = str(doc.pop("_id"))
    return doc


def to_object_id(id_str: str) -> ObjectId:
    try:
        return ObjectId(id_str)
    except Exception:
        raise ValueError("Invalid id format")
