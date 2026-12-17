SKILLS_BY_CATEGORY = {
    "ai_ml": [
        "python", "machine learning", "deep learning", "tensorflow",
        "pytorch", "scikit-learn", "pandas", "numpy", "nlp",
        "computer vision", "langchain", "rag", "llm", "fastapi",
        "data analysis", "statistics",
    ],
    "backend": [
        "python", "java", "node.js", "django", "flask", "fastapi",
        "spring boot", "postgresql", "mysql", "mongodb", "redis",
        "rest api", "docker", "git", "linux",
    ],
    "frontend": [
        "javascript", "typescript", "react", "vue", "angular",
        "html", "css", "tailwind", "next.js", "redux",
    ],
    "data": [
        "sql", "excel", "power bi", "tableau", "pandas", "numpy",
        "data analysis", "statistics", "etl", "spark", "airflow",
        "postgresql", "mysql",
    ],
    "devops": [
        "docker", "kubernetes", "aws", "azure", "gcp", "jenkins",
        "git", "linux", "terraform", "ci/cd", "bash",
    ],
    "mobile": [
        "flutter", "react native", "kotlin", "swift", "android",
        "ios", "dart", "firebase",
    ],
    "marketing": [
        "seo", "google ads", "facebook ads", "social media marketing",
        "content writing", "email marketing", "google analytics",
        "copywriting", "brand management", "market research",
    ],
    "electrical_engineering": [
        "circuit design", "plc programming", "autocad electrical",
        "power systems", "embedded systems", "matlab", "pcb design",
        "control systems", "electrical maintenance", "scada",
    ],
    "mechanical_engineering": [
        "autocad", "solidworks", "thermodynamics", "manufacturing",
        "hvac", "quality control", "maintenance", "cnc machining",
        "fluid mechanics", "project management",
    ],
    "civil_engineering": [
        "autocad", "structural design", "site supervision",
        "quantity surveying", "estimation", "concrete technology",
        "surveying", "primavera", "construction management",
    ],
    "finance_accounting": [
        "accounting", "financial reporting", "taxation", "auditing",
        "quickbooks", "excel", "budgeting", "bank reconciliation",
        "payroll", "financial analysis",
    ],
    "human_resources": [
        "recruitment", "onboarding", "payroll", "performance management",
        "training and development", "hr policies", "employee relations",
        "talent acquisition", "attendance management",
    ],
    "sales": [
        "lead generation", "cold calling", "crm", "negotiation",
        "client relationship", "sales targets", "product demonstration",
        "market research", "communication skills",
    ],
    "design": [
        "figma", "adobe photoshop", "adobe illustrator", "ui design",
        "ux design", "graphic design", "branding", "video editing",
        "adobe premiere", "canva",
    ],
    "healthcare": [
        "patient care", "clinical documentation", "medical records",
        "pharmacy", "nursing", "diagnosis support", "infection control",
        "healthcare management", "medical billing",
    ],
}

ALL_SKILLS = sorted({skill for skills in SKILLS_BY_CATEGORY.values() for skill in skills})
