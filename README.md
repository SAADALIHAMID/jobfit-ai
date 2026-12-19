# JobFit AI

Resume vs job description match score and skill-gap analysis.

Upload a PDF resume, paste a job description, and get:
- Match score (0-100) and category (Strong / Medium / Weak)
- Matched, missing, and extra skills
- Saved analysis history

## Stack
- Backend: FastAPI, PostgreSQL, SQLAlchemy, JWT auth
- ML: scikit-learn (Gradient Boosting classifier + regressor), TF-IDF similarity
- Frontend: React (Vite), Tailwind CSS, React Router

## ML approach
Balanced dataset of 3,000 resume-job pairs across 15 skill categories
(7 same-category + 3 other-category jobs per resume). Labels are rule-based
(skill overlap, TF-IDF similarity, experience, education), so the model
learns the labelling rule: test accuracy 0.970, regressor MAE 1.61.
With real recruiter data these numbers would be lower.

## Run locally
Backend:
```bash
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```
Copy `.env.example` to `.env` and set `DATABASE_URL` and `JWT_SECRET`.

Frontend:
```bash
cd frontend
npm install
npm run dev
```

Built by Saad Ali Hamid.
