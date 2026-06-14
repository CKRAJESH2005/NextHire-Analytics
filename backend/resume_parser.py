import pdfplumber

def extract_text_from_pdf(pdf_path):
    text = ""

    with pdfplumber.open(pdf_path) as pdf:
        for page in pdf.pages:
            page_text = page.extract_text()

            if page_text:
                text += page_text + "\n"

    return text

def extract_skills(text):

    skills_db = [
        "Python",
        "SQL",
        "Machine Learning",
        "AWS",
        "Docker",
        "Java",
        "React",
        "FastAPI",
        "TensorFlow"
        "HTML",
        "CSS",
        "JavaScript",
        "C",
        "C++",
        "Business Administration",
        "Management",
        "Leadership",
        "Communication",
        "Excel"
]



    found_skills = []

    for skill in skills_db:
        if skill.lower() in text.lower():
            found_skills.append(skill)

    return found_skills

def recommend_roles(skills):

    roles = []

    if "Python" in skills and "Machine Learning" in skills:
        roles.append("Data Scientist")

    if "Python" in skills and "SQL" in skills:
        roles.append("Data Analyst")

    if "React" in skills:
        roles.append("Frontend Developer")

    if "FastAPI" in skills:
        roles.append("Backend Developer")

    if "Business Administration" in skills:
        roles.append("Business Analyst")

    if "Management" in skills:
        roles.append("Project Manager")

    if "AWS" in skills:
        roles.append("Cloud Engineer")

    return roles

def learning_path(roles):

    roadmap = []

    if "Data Scientist" in roles:
        roadmap.extend([
            "Learn Python Advanced",
            "Learn Machine Learning",
            "Build Data Science Projects"
        ])

    if "Backend Developer" in roles:
        roadmap.extend([
            "Learn FastAPI",
            "Learn SQL",
            "Build REST APIs"
        ])

    if "Cloud Engineer" in roles:
        roadmap.extend([
            "Learn AWS",
            "Learn Docker",
            "Learn Kubernetes"
        ])

    return roadmap