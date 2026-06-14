def calculate_ats_score(resume_skills, required_skills):
    matched = len(set(resume_skills) & set(required_skills))
    total = len(required_skills)

    if total == 0:
        return 0

    score = (matched / total) * 100
    return round(score, 2)

def get_candidate_rank(score):

    if score >= 81:
        return "Platinum"

    elif score >= 61:
        return "Gold"

    elif score >= 41:
        return "Silver"

    else:
        return "Bronze"