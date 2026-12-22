import os
import json
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pathlib import Path
from pypdf import PdfReader
from dotenv import load_dotenv
from groq import Groq
from pydantic import BaseModel

load_dotenv()
my_api_key = os.getenv("GROQ_API_KEY")

if not my_api_key:
    raise ValueError("GROQ_API_KEY environment variable is not set.")

client = Groq(api_key=my_api_key)
model = "openai/gpt-oss-120b"

BASE_DIR = Path(__file__).parent

app=FastAPI()

#the portfolio website calls this backend from the browser

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "https://portfolio-utkarsh-sahgal.vercel.app",
        "http://localhost:5180"
    ],
    allow_methods=["*"],
    allow_headers=["*"]
)

#parsing resume

class Experience(BaseModel):
    company: str | None = None
    role: str | None = None
    duration: str | None = None
    description: str | None = None
    skills_used: list[str] = []

class Resume(BaseModel):
    name: str | None = None
    email: str | None = None
    phone: str | None = None

    total_experience_years: float | None = None

    skills: list[str] = []
    experiences: list[Experience] = []
    education: list[str] = []
    projects: list[str] = []
    certifications: list[str] = []

resume_schema = Resume.model_json_schema()

class ChatRequest(BaseModel):
    question: str

def ask_candidate(question: str, resume: Resume, site_info: str):

    system_prompt = f"""
You are an AI assistant representing a job candidate.

Below is everything you know about the candidate.

Resume:

{resume.model_dump_json(indent=2)}

Content of the candidate's portfolio website (projects, skills, links):

{site_info}

Rules:

1. Answer only using this information.

2. Never hallucinate.

3. If information is unavailable,
say

"I don't have enough information to answer that."

4. Be professional.

5. Answer as if HR is interviewing this candidate.

6. Keep answers short. Plain text only: no markdown, no **bold**, no bullet lists or headings.
"""

    response = client.chat.completions.create(

        model=model,

        messages=[

            {
                "role":"system",
                "content":system_prompt
            },

            {
                "role":"user",
                "content":question
            }

        ],
        stream=True

    )
    for chunk in response:
        content=chunk.choices[0].delta.content
        if content:
            yield content

def personal(question: str, personal_info: str):

    system_prompt = f"""
You are an AI assistant representing a job candidate.

Below is personal information about the candidate,
written by the candidate.

{personal_info}

Rules:

1. Answer only using this information.

2. Never hallucinate.

3. If information is unavailable,
say

"I don't have enough information to answer that."

4. Be friendly but professional.

5. Keep answers short. Plain text only: no markdown, no **bold**, no bullet lists or headings.
"""

    response = client.chat.completions.create(

        model=model,

        messages=[

            {
                "role":"system",
                "content":system_prompt
            },

            {
                "role":"user",
                "content":question
            }

        ],
        stream=True

    )
    for chunk in response:
        content=chunk.choices[0].delta.content
        if content:
            yield content

#avatar: turns a visitor's request into an edit the website applies to the 3D avatar

AVATAR_OPTIONS = {
    "outfit": ["casual", "suit"],
    "hair": ["curly", "short", "mohawk", "bald"],
    "glasses": ["square", "round", "shades", "none"],
    "action": ["dance", "handstand", "jump", "spin", "wave", "nod", "point", "think"]
}
AVATAR_COLORS = ["hoodie", "pants", "shoes", "suit", "tie", "hair", "glasses"]
CLOTHES = ["hoodie", "pants", "suit"]
SKIN = (217, 165, 127)
SKIN_BLOCKED_REPLY = "I can't wear that colour, it's too close to my skin tone. Pick another one!"

def is_hex_color(value):
    return isinstance(value, str) and len(value) == 7 and value[0] == "#" and all(c in "0123456789abcdefABCDEF" for c in value[1:])

def looks_like_skin(value):
    #clothes the colour of his skin would make him look undressed
    rgb = [int(value[i:i+2], 16) for i in (1, 3, 5)]
    return sum((a - b) ** 2 for a, b in zip(rgb, SKIN)) ** 0.5 < 100

def avatar(question: str):
    system_prompt = f"""
    You control the 3D avatar on a candidate's portfolio website.
    Turn the visitor's request into an edit of the avatar.

    You can only use these options:

    {json.dumps(AVATAR_OPTIONS, indent=2)}

    Colours can be set for these parts, as hex codes like "#1a181d":
    {AVATAR_COLORS}
    "hoodie", "pants" and "shoes" are the casual outfit,
    "suit" and "tie" are the suit outfit.

    Return ONLY valid JSON with these keys:

    {{
        "outfit": one of the outfit options or null,
        "hair": one of the hair options or null,
        "glasses": one of the glasses options or null,
        "colors": {{ part: hex colour }} for the parts to recolour, or {{}},
        "action": one of the action options or null,
        "reply": one short, friendly sentence about what the avatar did
    }}

    Important rules:

    1. Only change what the visitor asked for. Leave the rest null.
    2. If a request is not possible with these options, do the closest
       thing that is, and say so in "reply".
    3. Never undress the avatar or make anything sexual, nude,
       violent or offensive. Skin-coloured clothes count as undressing.
       For such requests return every key null, "colors" as {{}},
       and politely decline in "reply".
    4. If the visitor asks to change clothes, also set "outfit" to the
       outfit those clothes belong to.
    """
    messages=[
        {
            "role" : "system",
            "content" : system_prompt
        },
        {
            "role" : "user",
            "content" : question
        }
    ]
    response_format={
        "type": "json_object"
    }
    response=client.chat.completions.create(model=model, messages=messages, response_format=response_format)
    edit = json.loads(response.choices[0].message.content)

    #never trust the llm: keep only options the website knows how to draw
    clean = {key: edit.get(key) if edit.get(key) in options else None for key, options in AVATAR_OPTIONS.items()}
    colors = edit.get("colors") if isinstance(edit.get("colors"), dict) else {}
    clean["colors"] = {part: value for part, value in colors.items() if part in AVATAR_COLORS and is_hex_color(value)}
    clean["reply"] = edit.get("reply") or "Done!"

    skin_clothes = [part for part in CLOTHES if part in clean["colors"] and looks_like_skin(clean["colors"][part])]
    if skin_clothes:
        clean = {key: None for key in AVATAR_OPTIONS} | {"colors": {}, "reply": SKIN_BLOCKED_REPLY}
    return clean

#routing: decides which function answers and where the website should go

SECTIONS = ["home", "about", "tapes", "contact"]
BLOCKED_REPLY = "Let's keep it friendly. Ask me about my work, my life, or my avatar!"

def route(question: str):
    system_prompt = f"""
    You are the router for a chatbot on a candidate's portfolio website.

    Decide two things about the visitor's message.

    1. topic:
    - "resume" for questions about work, skills, experience,
      education, projects, certifications or the website itself
    - "personal" for personal questions such as hobbies, interests,
      family, likes, dislikes or life outside work
    - "avatar" for requests to change the 3D avatar's look (clothes,
      colours, hairstyle, glasses) or to make it move (dance,
      handstand, jump, spin, wave and so on)
    - "blocked" for abusive, hateful, sexual or nudity related messages
    - "none" if the message is only an action, like sending a message

    2. section: the part of the website to open, or null.
    - "home" for the intro at the top
    - "about" for skills
    - "tapes" for projects
    - "contact" for the contact form: messages, complaints,
      feedback, job offers or getting in touch
    Only choose a section if the visitor asks to see, open or go
    somewhere, or wants to send a message.

    Return ONLY valid JSON with these keys:

    {{
        "topic": "resume" | "personal" | "avatar" | "blocked" | "none",
        "section": "home" | "about" | "tapes" | "contact" | null,
        "draft": the message the visitor wants to send, written for the
                 contact form, or null,
        "reply": one short sentence confirming the action when topic is
                 "none", or null
    }}

    Important rules:

    1. Do not invent facts about the candidate in "reply".
    2. Only fill "draft" when section is "contact".
    """
    messages=[
        {
            "role" : "system",
            "content" : system_prompt
        },
        {
            "role" : "user",
            "content" : question
        }
    ]
    response_format={
        "type": "json_object"
    }
    response=client.chat.completions.create(model=model, messages=messages, response_format=response_format)
    action = json.loads(response.choices[0].message.content)

    #never trust the llm with a section the website does not have
    if action.get("section") not in SECTIONS:
        action["section"] = None
    return action

def parse_resume(resume_text):
    system_prompt = f"""
    You are an expert resume parser.

    Extract information from the resume based on its meaning,
    not only based on exact section headings.

    Different resumes may use different headings.

    For example:
    - Experience
    - Professional Experience
    - Work History
    - Employment
    - Internships

    These may all contain relevant experience.

    Skills may also appear in the skills section, work experience,
    internships or projects.

    Return ONLY valid JSON matching this schema:

    {resume_schema}

    Important rules:

    1. Do not invent information.
    2. If a value is not available, return null.
    3. If a list has no information, return an empty list.
    4. Include internships inside experiences.
    5. Extract skills mentioned across the entire resume.
    """
    user_prompt = f"""
    Parse the following resume:

    {resume_text}
    """
    message_system={
        "role" : "system",
        "content" : system_prompt
    }
    message_user={
        "role" : "user",
        "content" : user_prompt
    }
    messages=[message_system, message_user]
    response_format={
        "type": "json_object"
    }
    response=client.chat.completions.create(model=model, messages=messages, response_format=response_format)
    raw_output = response.choices[0].message.content
    data = json.loads(raw_output)
    resume = Resume(**data)
    return resume

#pdf extraction

def read_pdf(file_path: Path):
    reader= PdfReader(file_path)
    text ="" 
    for page in reader.pages:
        page_text=page.extract_text()

        if page_text:
            text+=page_text+"\n"
    
    return text

#text extraction

def read_text(file_path: Path):
    return file_path.read_text(encoding="utf-8")

#parse once at startup, not on every chat message

resume = parse_resume(read_pdf(BASE_DIR / "RESUME.pdf"))
#personal.txt is not in the public repo: hosts like Render pass its path as a secret file
personal_info = read_text(Path(os.getenv("PERSONAL_FILE", BASE_DIR / "personal.txt")))
site_info = read_text(BASE_DIR.parent / "frontend" / "js" / "data.js")

@app.get("/")
def home():
    resume_text=read_pdf(BASE_DIR / "RESUME.pdf")
    resume=parse_resume(resume_text)
    print(resume.model_dump_json(indent=2))
    return{
        "message":"Parsed!!"
    }

@app.post("/chat")
def chat(request:ChatRequest):
    action=route(request.question)
    topic=action.get("topic")

    if topic == "blocked":
        action={"section": None}
    edit=avatar(request.question) if topic == "avatar" else None

    #first line tells the website what to do, the rest is the answer
    def stream():
        yield json.dumps({"section": action["section"], "draft": action.get("draft"), "avatar": edit}) + "\n"

        if topic == "resume":
            yield from ask_candidate(request.question, resume, site_info)
        elif topic == "personal":
            yield from personal(request.question, personal_info)
        elif topic == "avatar":
            yield edit["reply"]
        elif topic == "blocked":
            yield BLOCKED_REPLY
        else:
            yield action.get("reply") or "Done!"

    return StreamingResponse(stream(), media_type="text/plain")
