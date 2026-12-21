"""Derive job-search queries from the role titles written in a CV.

Saad's logic (21 Dec 2026): read what is written inside the CV - if it
says "AI Engineer" or "Python Developer", find jobs for those titles.
A skills-string query ("docker fastapi langchain machine learning")
is too narrow for city listings and returned 0 jobs for Lahore, while
title searches returned 14-15. Titles are how employers write postings,
so titles are what we search.

Extraction order:
1. Known role titles found in the CV text, weighted by where they
   appear (headline/top lines and experience titles count most) and
   how often. Seniority words are stripped to the canonical title.
2. If no title is written in the CV, infer one from the skill mix.
3. The router falls back to a skills query only after that.
"""

import re

# Canonical title -> aliases as they appear in CVs. Longest alias wins,
# so "AI Automation Developer" beats "AI Developer" beats "Developer".
KNOWN_TITLES = {
    # AI / ML / data
    "AI Automation Developer": ["ai automation developer", "ai automation engineer",
                                "automation developer", "automation engineer"],
    "AI Engineer": ["ai engineer", "artificial intelligence engineer",
                    "genai engineer", "generative ai engineer", "llm engineer",
                    "ai developer", "ai software engineer"],
    "Machine Learning Engineer": ["machine learning engineer", "ml engineer",
                                  "machine learning developer"],
    "Data Scientist": ["data scientist"],
    "Data Analyst": ["data analyst", "business intelligence analyst", "bi analyst"],
    "Data Engineer": ["data engineer"],
    "NLP Engineer": ["nlp engineer", "natural language processing engineer"],
    "Computer Vision Engineer": ["computer vision engineer"],
    "Prompt Engineer": ["prompt engineer"],
    "Chatbot Developer": ["chatbot developer"],
    # Software
    "Python Developer": ["python developer", "python engineer",
                         "python software engineer"],
    "Full Stack Developer": ["full stack developer", "full-stack developer",
                             "fullstack developer", "full stack engineer",
                             "full-stack engineer"],
    "Backend Developer": ["backend developer", "back-end developer",
                          "backend engineer", "back-end engineer"],
    "Frontend Developer": ["frontend developer", "front-end developer",
                           "frontend engineer", "front-end engineer",
                           "react developer", "angular developer",
                           "vue developer"],
    "Software Engineer": ["software engineer", "software developer"],
    "Web Developer": ["web developer"],
    "Mobile App Developer": ["mobile app developer", "mobile developer",
                             "flutter developer", "react native developer",
                             "android developer", "ios developer"],
    "Java Developer": ["java developer", "java engineer"],
    "Node.js Developer": ["node.js developer", "nodejs developer",
                          "node developer"],
    "PHP Developer": ["php developer", "laravel developer"],
    ".NET Developer": [".net developer", "dotnet developer",
                       "asp.net developer"],
    "DevOps Engineer": ["devops engineer"],
    "QA Engineer": ["qa engineer", "quality assurance engineer",
                    "software tester", "sqa engineer"],
    "UI/UX Designer": ["ui/ux designer", "ui designer", "ux designer",
                       "product designer"],
    "Graphic Designer": ["graphic designer"],
    "Web Scraping Developer": ["web scraping developer",
                               "data extraction specialist",
                               "scraping developer"],
    # Non-tech categories already in the skills dictionary
    "Digital Marketing Executive": ["digital marketing executive",
                                    "digital marketing specialist",
                                    "seo specialist", "seo executive",
                                    "social media manager",
                                    "marketing executive"],
    "Content Writer": ["content writer", "copywriter"],
    "Accountant": ["accountant", "accounts officer", "finance officer"],
    "HR Executive": ["hr executive", "human resources executive",
                     "hr officer", "recruiter", "talent acquisition"],
    "Sales Executive": ["sales executive", "sales representative",
                        "business development executive",
                        "business development officer"],
    "Electrical Engineer": ["electrical engineer"],
    "Mechanical Engineer": ["mechanical engineer"],
    "Civil Engineer": ["civil engineer"],
    "Nurse": ["staff nurse", "registered nurse", "nurse"],
    "Pharmacist": ["pharmacist"],
    "Teacher": ["teacher", "lecturer", "instructor"],
    "Project Manager": ["project manager", "project coordinator"],
    "Customer Support Representative": ["customer support representative",
                                        "customer service representative",
                                        "support executive"],
}

# alias -> canonical, longest alias first for matching
_ALIASES = sorted(
    ((alias, canonical) for canonical, aliases in KNOWN_TITLES.items()
     for alias in aliases),
    key=lambda pair: -len(pair[0]),
)

_SENIORITY = r"(?:senior|junior|lead|principal|associate|sr\.?|jr\.?|mid[- ]level|entry[- ]level)\s+"

# Titles too generic to search alone when a specific one exists.
_GENERIC = {"Software Engineer", "Web Developer", "Teacher"}


def _find_titles(text):
    """Score canonical titles found in the CV text.

    Headline area (first lines, where the person's own title sits) and
    short standalone lines (experience headings) weigh most; repeated
    mentions add a little. Returns {canonical: score}.
    """
    scores = {}
    lines = [line.strip() for line in (text or "").splitlines()]
    lowered = (text or "").lower()

    for alias, canonical in _ALIASES:
        pattern = r"\b(?:" + _SENIORITY + r")?" + re.escape(alias) + r"\b"
        hits = [m.start() for m in re.finditer(pattern, lowered)]
        if not hits:
            continue
        score = min(len(hits), 4) * 2  # frequency, capped
        score += len(alias.split())    # specificity: longer title wins
        # Position: a title near the top is the person's own headline.
        first = hits[0] / max(len(lowered), 1)
        if first < 0.08:
            score += 6
        elif first < 0.25:
            score += 3
        scores[canonical] = max(scores.get(canonical, 0), score)

    # Standalone short lines that are exactly a title (headline or an
    # experience heading like "AI Automation Developer - Tkxel").
    for index, line in enumerate(lines[:60]):
        if not line or len(line) > 70:
            continue
        low = line.lower()
        for alias, canonical in _ALIASES:
            if re.search(r"\b(?:" + _SENIORITY + r")?" + re.escape(alias)
                         + r"\b", low):
                bonus = 5 if index < 8 else 3
                scores[canonical] = scores.get(canonical, 0) + bonus
                break  # one title per heading line, longest alias first
    return scores


def _infer_title_from_skills(skills):
    """No title written in the CV: guess the closest role from skills."""
    have = set(skills)
    if have & {"langchain", "rag", "llm", "machine learning",
               "deep learning", "nlp", "computer vision"}:
        return "AI Engineer"
    if "python" in have:
        return "Python Developer"
    if have & {"react", "angular", "vue", "next.js"} and \
            have & {"node.js", "django", "flask", "fastapi", "postgresql"}:
        return "Full Stack Developer"
    if have & {"react", "angular", "vue", "javascript", "typescript"}:
        return "Frontend Developer"
    if have & {"django", "flask", "fastapi", "node.js", "spring boot"}:
        return "Backend Developer"
    if have & {"power bi", "tableau", "data analysis"}:
        return "Data Analyst"
    if have & {"flutter", "react native", "kotlin", "swift"}:
        return "Mobile App Developer"
    if have & {"seo", "google ads", "social media marketing"}:
        return "Digital Marketing Executive"
    if have & {"figma", "ui design", "ux design"}:
        return "UI/UX Designer"
    if have & {"accounting", "quickbooks", "financial reporting"}:
        return "Accountant"
    return None


def extract_titles(cv_text, skills=None, limit=3):
    """Top role titles to search for, best first (max `limit`).

    Specific titles beat generic ones; a generic title is only kept
    when nothing specific was found. Falls back to a skill-inferred
    title, then to an empty list (router then uses a skills query).
    """
    scores = _find_titles(cv_text)
    ranked = sorted(scores, key=lambda t: -scores[t])
    specific = [t for t in ranked if t not in _GENERIC]
    chosen = (specific or ranked)[:limit]
    if not chosen and skills:
        inferred = _infer_title_from_skills(skills)
        if inferred:
            chosen = [inferred]
    return chosen


def widen_titles(titles):
    """Broader variants when a city search comes back thin: drop the
    qualifier word ("AI Automation Developer" -> "AI Developer" is not
    a posting title, so map to the closest broad role instead)."""
    broader = {
        "AI Automation Developer": "AI Engineer",
        "Machine Learning Engineer": "AI Engineer",
        "NLP Engineer": "AI Engineer",
        "Computer Vision Engineer": "AI Engineer",
        "Prompt Engineer": "AI Engineer",
        "Chatbot Developer": "AI Engineer",
        "Web Scraping Developer": "Python Developer",
        "Node.js Developer": "Backend Developer",
        "PHP Developer": "Web Developer",
        ".NET Developer": "Software Engineer",
        "Java Developer": "Software Engineer",
    }
    out = []
    for title in titles:
        wide = broader.get(title)
        if wide and wide not in titles and wide not in out:
            out.append(wide)
    return out
