import re
from pathlib import Path

import joblib
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

from ml.skills import ALL_SKILLS

MODELS_DIR = Path(__file__).resolve().parents[2] / "models"
classifier = joblib.load(MODELS_DIR / "classifier.joblib")
regressor = joblib.load(MODELS_DIR / "regressor.joblib")

FEATURES = [
    "skill_overlap",
    "matched_skills",
    "missing_skills",
    "tfidf_similarity",
    "experience_diff",
    "education_match",
]


def extract_skills(text):
    text_lower = text.lower()
    found = []
    for skill in ALL_SKILLS:
        pattern = r"\b" + re.escape(skill) + r"\b"
        if re.search(pattern, text_lower):
            found.append(skill)
    return found


def extract_experience(text):
    matches = re.findall(r"(\d+)\+?\s*(?:years|yrs)", text.lower())
    if matches:
        return max(int(m) for m in matches)
    return 0


def extract_education(text):
    text_lower = text.lower()
    if any(word in text_lower for word in ["master", "mba", "m.sc", "ms "]):
        return 3
    if any(word in text_lower for word in ["bachelor", "b.sc", "bs ", "be ", "bba"]):
        return 2
    if "intermediate" in text_lower:
        return 1
    return 0


def tfidf_similarity(resume_text, job_text):
    vectorizer = TfidfVectorizer()
    matrix = vectorizer.fit_transform([resume_text, job_text])
    return float(cosine_similarity(matrix[0], matrix[1])[0][0])


def analyze(resume_text, job_text):
    resume_skills = set(extract_skills(resume_text))
    job_skills = set(extract_skills(job_text))

    matched = resume_skills & job_skills
    missing = job_skills - resume_skills
    extra = resume_skills - job_skills

    if job_skills:
        skill_overlap = len(matched) / len(job_skills)
    else:
        skill_overlap = 0

    experience_diff = extract_experience(resume_text) - extract_experience(job_text)
    education_match = int(
        extract_education(resume_text) >= extract_education(job_text)
    )

    features = pd.DataFrame(
        [
            {
                "skill_overlap": skill_overlap,
                "matched_skills": len(matched),
                "missing_skills": len(missing),
                "tfidf_similarity": tfidf_similarity(resume_text, job_text),
                "experience_diff": experience_diff,
                "education_match": education_match,
            }
        ]
    )[FEATURES]

    score = int(round(float(regressor.predict(features)[0])))
    score = max(0, min(100, score))
    label = str(classifier.predict(features)[0])

    return {
        "score": score,
        "label": label,
        "matched_skills": sorted(matched),
        "missing_skills": sorted(missing),
        "extra_skills": sorted(extra),
    }
