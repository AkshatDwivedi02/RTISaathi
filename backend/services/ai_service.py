import os
from datetime import datetime

from google import genai
from dotenv import load_dotenv

load_dotenv()

# Configure Gemini client
client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))

# Load the system prompt
_PROMPT_PATH = os.path.join(os.path.dirname(os.path.dirname(__file__)), "prompts", "rti_prompt.txt")

with open(_PROMPT_PATH, "r", encoding="utf-8") as f:
    SYSTEM_PROMPT = f.read()


def generate_rti(complaint: str, department: str, name: str, language: str = "English") -> str:
    """
    Generate a formally worded RTI application using Google Gemini.

    Args:
        complaint: The citizen's complaint in plain language
        department: The department to address the RTI to
        name: Applicant's name
        language: Language for the RTI (default: English)

    Returns:
        The generated RTI application text
    """
    today = datetime.now().strftime("%d/%m/%Y")

    user_prompt = (
        f"Complaint: {complaint}\n"
        f"Department: {department}\n"
        f"Applicant Name: {name}\n"
        f"Date: {today}\n"
    )

    if language and language.lower() != "english":
        user_prompt += f"\nIMPORTANT: Generate the entire RTI application in {language} language."

    response = client.models.generate_content(
        model="gemini-1.5-flash",
        contents=user_prompt,
        config={
            "system_instruction": SYSTEM_PROMPT,
        },
    )

    return response.text
