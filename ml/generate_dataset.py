import random

import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

from skills import SKILLS_BY_CATEGORY

random.seed(42)

TITLES = {
    "ai_ml": "AI Engineer",
    "backend": "Backend Developer",
    "frontend": "Frontend Developer",
    "data": "Data Analyst",
    "devops": "DevOps Engineer",
    "mobile": "Mobile App Developer",
    "marketing": "Digital Marketer",
    "electrical_engineering": "Electrical Engineer",
    "mechanical_engineering": "Mechanical Engineer",
    "civil_engineering": "Civil Engineer",
    "finance_accounting": "Accountant",
    "human_resources": "HR Executive",
    "sales": "Sales Executive",
    "design": "Graphic Designer",
    "healthcare": "Healthcare Professional",
}

EDUCATION = {1: "Intermediate", 2: "Bachelor", 3: "Master"}


def make_resume(category):
    skills = random.sample(SKILLS_BY_CATEGORY[category], k=random.randint(4, 8))
    experience = random.randint(0, 10)
    education = random.choice([1, 2, 2, 2, 3])
    text = (
        f"{TITLES[category]} with {experience} years of experience. "
        f"Skills: {', '.join(skills)}. Education: {EDUCATION[education]}."
    )
    return {
        "category": category,
        "skills": skills,
        "experience": experience,
        "education": education,
        "text": text,
    }


def make_job(category):
    required_skills = random.sample(
        SKILLS_BY_CATEGORY[category], k=random.randint(5, 8)
    )
    required_experience = random.randint(0, 8)
    required_education = random.choice([1, 2, 2, 3])
    text = (
        f"We are hiring a {TITLES[category]}. "
        f"Required skills: {', '.join(required_skills)}. "
        f"Experience required: {required_experience} years. "
        f"Education: {EDUCATION[required_education]}."
    )
    return {
        "category": category,
        "required_skills": required_skills,
        "required_experience": required_experience,
        "required_education": required_education,
        "text": text,
    }


def rule_based_score(skill_overlap, tfidf_similarity, experience_score, education_score):
    score = (
        60 * skill_overlap
        + 20 * tfidf_similarity
        + experience_score
        + education_score
    )
    score += random.uniform(-3, 3)
    return max(0, min(100, round(score)))


def category_from_score(score):
    if score >= 70:
        return "Strong"
    if score >= 45:
        return "Medium"
    return "Weak"


def main():
    resumes = []
    jobs = []
    for category in SKILLS_BY_CATEGORY:
        for _ in range(20):
            resumes.append(make_resume(category))
            jobs.append(make_job(category))

    all_texts = [r["text"] for r in resumes] + [j["text"] for j in jobs]
    vectorizer = TfidfVectorizer()
    tfidf_matrix = vectorizer.fit_transform(all_texts)
    resume_vectors = tfidf_matrix[: len(resumes)]
    job_vectors = tfidf_matrix[len(resumes):]

    rows = []
    for i, resume in enumerate(resumes):
        same_category = [
            j for j, job in enumerate(jobs) if job["category"] == resume["category"]
        ]
        other_category = [
            j for j, job in enumerate(jobs) if job["category"] != resume["category"]
        ]
        chosen_jobs = random.sample(same_category, k=7) + random.sample(
            other_category, k=3
        )
        for j in chosen_jobs:
            job = jobs[j]
            matched = set(resume["skills"]) & set(job["required_skills"])
            skill_overlap = len(matched) / len(job["required_skills"])
            tfidf_similarity = float(
                cosine_similarity(resume_vectors[i], job_vectors[j])[0][0]
            )
            experience_diff = resume["experience"] - job["required_experience"]
            if experience_diff >= 0:
                experience_score = 10
            else:
                experience_score = max(0, 10 + experience_diff * 3)
            education_match = int(resume["education"] >= job["required_education"])
            education_score = 10 if education_match else 4

            score = rule_based_score(
                skill_overlap, tfidf_similarity, experience_score, education_score
            )

            rows.append(
                {
                    "resume_category": resume["category"],
                    "job_category": job["category"],
                    "resume_text": resume["text"],
                    "job_text": job["text"],
                    "skill_overlap": round(skill_overlap, 3),
                    "matched_skills": len(matched),
                    "missing_skills": len(job["required_skills"]) - len(matched),
                    "tfidf_similarity": round(tfidf_similarity, 3),
                    "experience_diff": experience_diff,
                    "education_match": education_match,
                    "score": score,
                    "label": category_from_score(score),
                }
            )

    df = pd.DataFrame(rows)
    df.to_csv("data/dataset.csv", index=False)
    print("Dataset ban gaya:", len(df), "rows")
    print(df["label"].value_counts())
    print(df.head())


if __name__ == "__main__":
    main()
