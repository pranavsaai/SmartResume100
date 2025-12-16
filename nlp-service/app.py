import PyPDF2
import docx
from fastapi import FastAPI, UploadFile, File, HTTPException
from pydantic import BaseModel
from typing import List, Dict, Any
import io, json, os
try:
    from sentence_transformers import SentenceTransformer
    from sklearn.metrics.pairwise import cosine_similarity
    ST_MODEL = SentenceTransformer('all-MiniLM-L6-v2')
except Exception:
    ST_MODEL = None

app = FastAPI(title="Smart Resume NLP Service")
SKILLS_FILE = os.path.join(os.path.dirname(__file__), "skills_list.json")
with open(SKILLS_FILE, "r", encoding="utf-8") as f:
    SKILLS = json.load(f)

def extract_text_from_pdf_bytes(file_bytes: bytes) -> str:
    try:
        reader = PyPDF2.PdfReader(io.BytesIO(file_bytes))
        parts = []
        for p in reader.pages:
            text = p.extract_text()
            if text:
                parts.append(text)
        return "\n".join(parts)
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"PDF parse error: {e}")

def extract_text_from_docx_bytes(file_bytes: bytes) -> str:
    doc = docx.Document(io.BytesIO(file_bytes))
    parts = [p.text for p in doc.paragraphs if p.text]
    return "\n".join(parts)

def extract_text_from_bytes(filename: str, file_bytes: bytes) -> str:
    fn = filename.lower()
    if fn.endswith(".pdf"):
        return extract_text_from_pdf_bytes(file_bytes)
    if fn.endswith(".docx"):
        return extract_text_from_docx_bytes(file_bytes)
    try:
        return file_bytes.decode("utf-8")
    except Exception:
        raise HTTPException(status_code=400, detail="Unsupported file type. Use PDF or DOCX or plain text.")

def extract_skills_from_text(text: str) -> List[str]:
    t = text.lower()
    found = []
    for skill in SKILLS:
        if skill.lower() in t:
            found.append(skill)
    return sorted(list(set(found)))

def simple_score(resume_text: str, jd_text: str) -> Dict[str, Any]:
    resume_skills = set(extract_skills_from_text(resume_text))
    jd_skills = set(extract_skills_from_text(jd_text))
    matched = sorted(list(resume_skills & jd_skills))
    missing = sorted(list(jd_skills - resume_skills))
    score = int(len(matched) / max(len(jd_skills), 1) * 100)
    return {"score": score, "matched": matched, "missing": missing, "resume_skills": sorted(list(resume_skills)), "jd_skills": sorted(list(jd_skills))}

def semantic_score(resume_text: str, jd_text: str) -> Dict[str, Any]:
    if ST_MODEL is None:
        return simple_score(resume_text, jd_text)
    docs = [resume_text, jd_text]
    emb = ST_MODEL.encode(docs)
    sim = float(cosine_similarity([emb[0]], [emb[1]])[0][0])
    sim_score = int(sim * 100)
    base = simple_score(resume_text, jd_text)
    base["semantic_score"] = sim_score
    base["blended_score"] = int((base["score"] * 0.6) + (sim_score * 0.4))
    return base

class ScoreRequest(BaseModel):
    resume_text: str = None
    job_description: str

@app.post("/parse")
async def parse_resume(file: UploadFile = File(...)):
    content = await file.read()
    text = extract_text_from_bytes(file.filename, content)
    skills = extract_skills_from_text(text)
    years = 0
    lower = text.lower()
    import re
    m = re.findall(r'(\d+)\+?\s*(years|yrs|year)', lower)
    if m:
        years = max(int(x[0]) for x in m)
    return {"filename": file.filename, "text_excerpt": text[:2000], "skills": skills, "years_experience_est": years}

@app.post("/score")
async def score(req: ScoreRequest):
    if not req.resume_text or not req.resume_text.strip():
        raise HTTPException(status_code=400, detail="resume_text required")
    
    jd = req.job_description or ""
    if ST_MODEL is not None:
        result = semantic_score(req.resume_text, jd)
    else:
        result = simple_score(req.resume_text, jd)
        result["semantic_score"] = None
        result["blended_score"] = result["score"]
    
    return result

@app.get("/health")
def health():
    return {"status": "ok", "semantic_model": bool(ST_MODEL)}