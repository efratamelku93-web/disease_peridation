from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime, timezone
import os
import json
import numpy as np
from dotenv import load_dotenv
from google import genai
from google.genai import types
from pymongo import MongoClient, DESCENDING
from bson import ObjectId
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score
from fastapi import FastAPI, HTTPException, File, Form, UploadFile

load_dotenv()

app = FastAPI(title="HealthAI Multilingual NLP & MongoDB API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# 1. Gemini AI Setup
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "").strip()
GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite").strip()

ai_client = None
if GEMINI_API_KEY and "እዚህ_ጋር" not in GEMINI_API_KEY:
    ai_client = genai.Client(api_key=GEMINI_API_KEY)
    print(f"✅ Gemini AI API Key Loaded (Model: {GEMINI_MODEL})")
else:
    print("⚠️ GEMINI_API_KEY not set — using local Multilingual NLP + ML fallback.")

# 2. MongoDB Setup
MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017").strip()
MONGO_DB_NAME = os.getenv("MONGO_DB_NAME", "healthai_db").strip()

chats_collection = None
try:
    mongo_client = MongoClient(MONGO_URI, serverSelectionTimeoutMS=2500)
    mongo_client.admin.command("ping")
    db = mongo_client[MONGO_DB_NAME]
    chats_collection = db["chats"]
    print(f"✅ MongoDB Connected ({MONGO_DB_NAME}.chats)")
except Exception as e:
    print(f"⚠️ MongoDB not connected: {e}")

# 3. Symptoms, Languages & Multilingual NLP Dictionary
SYMPTOMS = [
    "fever", "cough", "headache", "fatigue",
    "sore_throat", "runny_nose", "body_ache", "chills",
    "sweating", "nausea", "vomiting", "diarrhea",
    "abdominal_pain", "skin_rash", "sneezing", "loss_of_appetite"
]

SUPPORTED_LANGUAGES = ["Auto", "English", "Amharic", "Afaan Oromo", "Tigrigna"]

# Multilingual NLP Keywords (English, Amharic Ge'ez & Finglish, Afaan Oromo, Tigrigna)
MULTILINGUAL_NLP_MAP = {
    # English synonyms
    "sore throat": "sore_throat", "throat pain": "sore_throat",
    "runny nose": "runny_nose", "stuffy nose": "runny_nose",
    "body ache": "body_ache", "body pain": "body_ache",
    "stomach pain": "abdominal_pain", "abdominal pain": "abdominal_pain", "belly pain": "abdominal_pain",
    "skin rash": "skin_rash", "rash": "skin_rash",
    "loss of appetite": "loss_of_appetite", "no appetite": "loss_of_appetite",
    "tired": "fatigue", "weakness": "fatigue",
    "high temperature": "fever", "shivering": "chills", "sweat": "sweating",
    "throw up": "vomiting", "loose motion": "diarrhea",

    # Amharic (Ge'ez & Finglish)
    "ትኩሳት": "fever", "tikusat": "fever", "tekusat": "fever",
    "ሳል": "cough", "sal": "cough",
    "ራስ ምታት": "headache", "ras mitat": "headache", "rasmetat": "headache", "yeras mitat": "headache",
    "ድካም": "fatigue", "dikam": "fatigue",
    "ጉሮሮ": "sore_throat", "guroro": "sore_throat",
    "ንፍጥ": "runny_nose", "አፍንጫ": "runny_nose", "nift": "runny_nose",
    "ሰውነት": "body_ache", "sewnet": "body_ache",
    "ብርድ": "chills", "bird": "chills",
    "ላብ": "sweating", "lab": "sweating",
    "ማቅለሽለሽ": "nausea", "makleshlesh": "nausea",
    "ትውከት": "vomiting", "tiwket": "vomiting", "mastawok": "vomiting",
    "ተቅማጥ": "diarrhea", "tekmat": "diarrhea",
    "ሆድ": "abdominal_pain", "hod": "abdominal_pain", "yehod himem": "abdominal_pain",
    "ሽፍታ": "skin_rash", "shifta": "skin_rash",
    "ማስነጠስ": "sneezing", "masnetes": "sneezing",
    "ምግብ": "loss_of_appetite", "migib": "loss_of_appetite",

    # Afaan Oromo
    "ho'a": "fever", "ho'ina": "fever", "qaama ho'a": "fever",
    "qufaa": "cough",
    "dhukkubbii mataa": "headache", "mataa dhukkubbii": "headache", "mataa": "headache",
    "dadhabbii": "fatigue",
    "qoonqoo": "sore_throat",
    "qorra": "chills", "hollannaa": "chills",
    "dammaqaa": "sweating", "dafka": "sweating",
    "haqqisaa": "vomiting",
    "albaatii": "diarrhea",
    "garaa": "abdominal_pain", "dhukkubbii garaa": "abdominal_pain",
    "haxxifannaa": "sneezing",

    # Tigrigna
    "ረስኒ": "fever", "resni": "fever",
    "ሰዓል": "cough", "seal": "cough",
    "ሕማም ርእሲ": "headache", "ርእሲ": "headache",
    "ድኻም": "fatigue",
    "ከብዲ": "abdominal_pain",
    "ተምላስ": "vomiting",
}

WORKSPACES = [
    {"id": "all", "label": "All Symptoms", "items": None},
    {"id": "respiratory", "label": "Respiratory", "items": ["cough", "sore_throat", "runny_nose", "sneezing"]},
    {"id": "systemic", "label": "Fever & Systemic", "items": ["fever", "chills", "sweating", "fatigue", "body_ache"]},
    {"id": "digestive", "label": "Digestive", "items": ["nausea", "vomiting", "diarrhea", "abdominal_pain", "loss_of_appetite"]},
    {"id": "neuro_skin", "label": "Head & Skin", "items": ["headache", "skin_rash"]},
]

QUICK_CHIPS = [
    {"label": "English (Flu)", "text": "I have fever, cough, body ache and fatigue"},
    {"label": "አማርኛ (Malaria)", "text": "ትኩሳት፣ ብርድ ብርድ ማለት፣ ላብ እና ራስ ምታት አለብኝ"},
    {"label": "Afaan Oromo", "text": "Dhukkubbii mataa, ho'a qaamaa fi qufaa qaba"},
]

HEALTH_TIPS = [
    "Drink 7–8 glasses of clean water daily to stay hydrated and support immunity.",
    "Eat balanced meals rich in fresh fruits, vegetables, and whole grains.",
    "Get 7–9 hours of restful sleep every night for optimal recovery.",
    "Wash hands regularly with soap and clean water to prevent infections.",
    "Consult a licensed physician if high fever or severe pain lasts more than 3 days.",
]

DOCTOR_ADVICE = {
    "summary": "This AI tool provides preliminary predictions for educational and informational support only. Seek immediate care from a licensed physician if you experience:",
    "warnings": [
        "High fever lasting more than 48–72 hours",
        "Difficulty breathing, chest pain, or severe abdominal pain",
        "Persistent vomiting or inability to keep fluids down",
    ],
}

# 4. Local Backup ML Model
def encode_symptoms(present_symptoms: List[str]) -> List[int]:
    return [1 if symptom in present_symptoms else 0 for symptom in SYMPTOMS]

TRAINING_DATA = [
    (["cough", "sore_throat", "runny_nose", "sneezing"], "Common Cold"),
    (["fever", "cough", "body_ache", "fatigue", "headache"], "Influenza (Flu)"),
    (["fever", "chills", "sweating", "headache", "nausea"], "Malaria"),
    (["fever", "abdominal_pain", "headache", "loss_of_appetite", "fatigue"], "Typhoid"),
    (["nausea", "vomiting", "diarrhea", "abdominal_pain"], "Food Poisoning"),
    (["headache", "nausea", "fatigue"], "Migraine"),
    (["sneezing", "runny_nose", "skin_rash"], "Allergy"),
]

FALLBACK_RECS = {
    "Common Cold": {
        "description": "A mild viral infection of the nose and throat.",
        "precautions": ["Get plenty of rest", "Drink warm fluids"],
        "medications": ["Paracetamol", "Vitamin C"],
        "diet": ["Warm soup", "Ginger tea with honey"],
    },
    "Influenza (Flu)": {
        "description": "A contagious respiratory illness caused by influenza viruses.",
        "precautions": ["Stay home and rest", "Stay hydrated"],
        "medications": ["Paracetamol / Acetaminophen"],
        "diet": ["Warm broth", "Vitamin C rich fruits"],
    },
    "Malaria": {
        "description": "A mosquito-borne infectious disease affecting red blood cells.",
        "precautions": ["Seek immediate medical blood test", "Stay hydrated"],
        "medications": ["Antimalarial therapy (prescribed by a doctor)"],
        "diet": ["Fresh fruit juices", "Light easily digestible meals"],
    },
    "Typhoid": {
        "description": "A bacterial infection often spread through contaminated food or water.",
        "precautions": ["Drink boiled or bottled water", "Consult a doctor promptly"],
        "medications": ["Prescribed antibiotics", "ORS"],
        "diet": ["Soft boiled rice", "Bananas", "Clean fluids"],
    },
    "Food Poisoning": {
        "description": "Illness caused by eating contaminated or spoiled food.",
        "precautions": ["Prevent dehydration", "Rest your stomach"],
        "medications": ["Oral Rehydration Salts (ORS)"],
        "diet": ["Clear broth", "Bananas", "Clean water"],
    },
    "Migraine": {
        "description": "A neurological condition causing intense, throbbing headaches.",
        "precautions": ["Rest in a quiet dark room", "Avoid bright screens"],
        "medications": ["Ibuprofen (consult a doctor)"],
        "diet": ["Plenty of water", "Magnesium-rich foods"],
    },
    "Allergy": {
        "description": "An immune system reaction to pollen, dust, or food.",
        "precautions": ["Avoid known allergens", "Keep living spaces dust-free"],
        "medications": ["Antihistamines (consult a pharmacist/doctor)"],
        "diet": ["Fresh vegetables", "Plenty of water"],
    },
}

X_train = np.array([encode_symptoms(s) for s, _ in TRAINING_DATA])
y_train = np.array([d for _, d in TRAINING_DATA])
fallback_model = RandomForestClassifier(n_estimators=100, random_state=42)
fallback_model.fit(X_train, y_train)
MODEL_ACCURACY = f"{round(accuracy_score(y_train, fallback_model.predict(X_train)) * 100, 1)}%"


class AIPredictionSchema(BaseModel):
    detected_language: str
    predicted_disease: str
    confidence: str
    description: str
    precautions: List[str]
    medications: List[str]
    diet: List[str]


class AIChatSchema(BaseModel):
    type: str
    detected_language: str
    detected_symptoms: List[str]
    predicted_disease: Optional[str] = None
    confidence: Optional[str] = None
    description: Optional[str] = None
    precautions: List[str] = []
    medications: List[str] = []
    diet: List[str] = []
    title: Optional[str] = None
    reply: Optional[str] = None
    items: List[str] = []


class SymptomInput(BaseModel):
    symptoms: List[str]
    severity: Optional[str] = "Moderate"
    language: Optional[str] = "Auto"
    chat_id: Optional[str] = None


class ChatInput(BaseModel):
    message: str
    severity: Optional[str] = "Moderate"
    language: Optional[str] = "Auto"
    chat_id: Optional[str] = None


def extract_multilingual_nlp(text: str) -> List[str]:
    lower = text.lower()
    found = set()
    for sym in SYMPTOMS:
        if sym in lower or sym.replace("_", " ") in lower:
            found.add(sym)
    for phrase, mapped in MULTILINGUAL_NLP_MAP.items():
        if phrase in lower and mapped in SYMPTOMS:
            found.add(mapped)
    return list(found)


def save_turn_to_mongodb(chat_id: Optional[str], title: str, user_msg: dict, ai_msg: dict) -> Optional[str]:
    if chats_collection is None:
        return chat_id

    now = datetime.now(timezone.utc).isoformat()
    if chat_id:
        try:
            oid = ObjectId(chat_id)
            res = chats_collection.update_one(
                {"_id": oid},
                {
                    "$push": {"messages": {"$each": [user_msg, ai_msg]}},
                    "$set": {"updated_at": now},
                },
            )
            if res.matched_count > 0:
                return chat_id
        except Exception:
            pass

    doc = {
        "title": title,
        "created_at": now,
        "updated_at": now,
        "messages": [user_msg, ai_msg],
    }
    inserted = chats_collection.insert_one(doc)
    return str(inserted.inserted_id)


def fallback_predict(symptoms: List[str], severity: str, language: str = "English"):
    valid = [s for s in symptoms if s in SYMPTOMS] or symptoms
    vec = np.array([encode_symptoms(valid)])
    disease = str(fallback_model.predict(vec)[0])
    conf = round(float(np.max(fallback_model.predict_proba(vec)[0])) * 100, 2)
    rec = FALLBACK_RECS.get(disease, {})
    return {
        "detected_language": language,
        "predicted_disease": disease,
        "confidence": f"{conf}%",
        "severity": severity,
        "detected_symptoms": valid,
        "description": rec.get("description", ""),
        "precautions": list(rec.get("precautions", [])),
        "medications": list(rec.get("medications", [])),
        "diet": list(rec.get("diet", [])),
    }


def predict_with_api_key(symptoms: List[str], severity: str, language: str):
    target_lang = "English" if language == "Auto" else language
    if ai_client is None:
        return fallback_predict(symptoms, severity, target_lang)

    prompt = (
        f"You are a multilingual medical AI assistant. A patient selected these symptoms: {', '.join(symptoms)}. "
        f"Severity level: {severity}. Target response language: {target_lang}.\n"
        f"Write ALL text fields (predicted_disease, description, precautions, medications, diet) in {target_lang}. "
        "Set detected_language to the language used. Give a realistic confidence percentage like '86%'. "
        "Include 3 practical precautions, 2 medication notes, and 3 diet tips."
    )
    try:
        response = ai_client.models.generate_content(
            model=GEMINI_MODEL,
            contents=prompt,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                response_schema=AIPredictionSchema,
            ),
        )
        data = response.parsed.model_dump() if response.parsed else json.loads(response.text)
        data["severity"] = severity
        data["detected_symptoms"] = symptoms
        return data
    except Exception as e:
        print(f"Gemini API error (falling back to ML): {e}")
        return fallback_predict(symptoms, severity, target_lang)


@app.get("/")
def home():
    return {
        "status": "online",
        "ai_api_active": ai_client is not None,
        "mongodb_connected": chats_collection is not None,
    }


@app.get("/dashboard")
def get_dashboard_data():
    return {
        "symptoms": SYMPTOMS,
        "languages": SUPPORTED_LANGUAGES,
        "workspaces": WORKSPACES,
        "quick_chips": QUICK_CHIPS,
        "health_tips": HEALTH_TIPS,
        "doctor_advice": DOCTOR_ADVICE,
        "model_info": {
            "name": "Multilingual AI + ML" if ai_client else "Multilingual NLP + ML",
            "version": "v1.0",
            "accuracy": "AI Live" if ai_client else MODEL_ACCURACY,
            "symptoms_count": len(SYMPTOMS),
            "diseases_count": len(FALLBACK_RECS),
            "mongodb_connected": chats_collection is not None,
        },
    }


@app.get("/chats")
def list_chats():
    if chats_collection is None:
        return {"chats": []}
    cursor = chats_collection.find({}, {"messages": 1, "title": 1, "updated_at": 1}).sort("updated_at", DESCENDING).limit(30)
    return {
        "chats": [
            {
                "id": str(doc["_id"]),
                "title": doc.get("title", "Health Check"),
                "updated_at": doc.get("updated_at", ""),
                "message_count": len(doc.get("messages", [])),
            }
            for doc in cursor
        ]
    }


@app.get("/chats/{chat_id}")
def get_chat(chat_id: str):
    if chats_collection is None:
        raise HTTPException(status_code=503, detail="MongoDB is not connected.")
    try:
        doc = chats_collection.find_one({"_id": ObjectId(chat_id)})
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid chat ID.")
    if not doc:
        raise HTTPException(status_code=404, detail="Chat not found.")
    return {
        "id": str(doc["_id"]),
        "title": doc.get("title", "Health Check"),
        "messages": doc.get("messages", []),
    }


@app.delete("/chats/{chat_id}")
def delete_chat(chat_id: str):
    if chats_collection is None:
        raise HTTPException(status_code=503, detail="MongoDB is not connected.")
    try:
        res = chats_collection.delete_one({"_id": ObjectId(chat_id)})
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid chat ID.")
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Chat not found.")
    return {"deleted": True}


@app.post("/predict")
def predict_disease(data: SymptomInput):
    if not data.symptoms:
        raise HTTPException(status_code=400, detail="Please select at least one symptom.")
    severity = data.severity or "Moderate"
    language = data.language or "Auto"

    pred = predict_with_api_key(data.symptoms, severity, language)
    result = {"type": "prediction", **pred}

    now_time = datetime.now().strftime("%I:%M %p")
    user_text = "I have " + ", ".join(s.replace("_", " ") for s in data.symptoms)
    user_msg = {"role": "user", "text": user_text, "time": now_time}
    ai_msg = {
        "role": "ai",
        "data": result,
        "symptoms": pred["detected_symptoms"],
        "severity": severity,
        "time": now_time,
    }
    saved_chat_id = save_turn_to_mongodb(
        data.chat_id, pred["predicted_disease"], user_msg, ai_msg
    )
    result["chat_id"] = saved_chat_id
    return result


@app.post("/chat")
def ai_chat(data: ChatInput):
    text = data.message.strip()
    if not text:
        raise HTTPException(status_code=400, detail="Message cannot be empty.")
    severity = data.severity or "Moderate"
    language = data.language or "Auto"
    now_time = datetime.now().strftime("%I:%M %p")

    if ai_client is None:
        detected = extract_multilingual_nlp(text)
        if detected:
            pred = fallback_predict(detected, severity, "Auto-NLP" if language == "Auto" else language)
            result = {"type": "prediction", **pred}
            title = pred["predicted_disease"]
            ai_msg = {"role": "ai", "data": result, "symptoms": detected, "severity": severity, "time": now_time}
        else:
            result = {
                "type": "info",
                "detected_language": language,
                "title": "Multilingual HealthAI Assistant",
                "reply": "Set GEMINI_API_KEY in backend/.env for full conversational NLP in Amharic, Afaan Oromo, Tigrigna, and English — or mention symptoms like fever/ትኩሳት/ho'a, cough/ሳል/qufaa.",
                "items": HEALTH_TIPS,
            }
            title = text[:35]
            ai_msg = {"role": "info", "title": result["title"], "text": result["reply"], "items": result["items"], "time": now_time}
    else:
        lang_instruction = (
            "Automatically detect the language of the user's message (such as English, Amharic/አማርኛ, Afaan Oromo, Tigrigna/ትግርኛ, Arabic, French, etc.) "
            "and respond in THAT EXACT SAME LANGUAGE for every output field."
            if language == "Auto"
            else f"Write EVERY output field in {language} regardless of the input language."
        )

        prompt = (
            f"You are HealthAI, a multilingual medical NLP assistant. Severity: {severity}.\n"
            f"Language rule: {lang_instruction}\n"
            f"User message: \"{text}\"\n\n"
            "Instructions:\n"
            "- Understand symptoms written in any language (including Amharic Ge'ez or Latin-script Amharic/Finglish, Afaan Oromo, Tigrigna, English, etc.).\n"
            "- If the user describes medical symptoms, set type='prediction', list the standardized English snake_case symptom names in detected_symptoms, "
            "and fill predicted_disease, confidence (e.g. '88%'), description, precautions, medications, and diet in the target language.\n"
            "- If the user asks a general health question, asks about a condition, or greets you, set type='info', set detected_symptoms=[], "
            "and fill title, reply, and optional items in the target language."
        )
        try:
            response = ai_client.models.generate_content(
                model=GEMINI_MODEL,
                contents=prompt,
                config=types.GenerateContentConfig(
                    response_mime_type="application/json",
                    response_schema=AIChatSchema,
                ),
            )
            result = response.parsed.model_dump() if response.parsed else json.loads(response.text)
            result["severity"] = severity

            if result.get("type") == "prediction":
                title = result.get("predicted_disease") or text[:35]
                ai_msg = {
                    "role": "ai",
                    "data": result,
                    "symptoms": result.get("detected_symptoms", []),
                    "severity": severity,
                    "time": now_time,
                }
            else:
                title = result.get("title") or text[:35]
                ai_msg = {
                    "role": "info",
                    "title": result.get("title"),
                    "text": result.get("reply"),
                    "items": result.get("items", []),
                    "time": now_time,
                }
        except Exception as e:
            print(f"Gemini Chat error: {e}")
            raise HTTPException(status_code=500, detail="AI service error. Please check your API key.")

    user_msg = {"role": "user", "text": text, "time": now_time}
    saved_chat_id = save_turn_to_mongodb(data.chat_id, title, user_msg, ai_msg)
    result["chat_id"] = saved_chat_id
    return result
@app.post("/chat-upload")
def ai_chat_upload(
    message: str = Form(""),
    severity: str = Form("Moderate"),
    language: str = Form("Auto"),
    chat_id: Optional[str] = Form(None),
    file: Optional[UploadFile] = File(None),
):
    text = message.strip()
    now_time = datetime.now().strftime("%I:%M %p")
    attachment_meta = None
    contents = []

    file_text_extra = ""
    if file is not None:
        file_bytes = file.file.read()
        mime = file.content_type or "application/octet-stream"
        filename = file.filename or "attachment"
        attachment_meta = {"name": filename, "isImage": mime.startswith("image/")}

        if mime.startswith("text/") or filename.lower().endswith((".txt", ".csv")):
            decoded = file_bytes.decode("utf-8", errors="ignore")[:8000]
            file_text_extra = f"\n\n[Uploaded File Content ({filename})]:\n{decoded}"
        else:
            contents.append(types.Part.from_bytes(data=file_bytes, mime_type=mime))

    user_display_text = text if text else (f"Uploaded: {attachment_meta['name']}" if attachment_meta else "")
    if not user_display_text:
        raise HTTPException(status_code=400, detail="Please enter a message or attach a file/image.")

    if ai_client is None:
        combined_text = f"{text} {file_text_extra}"
        detected = extract_multilingual_nlp(combined_text)
        if detected:
            pred = fallback_predict(detected, severity, "Auto-NLP" if language == "Auto" else language)
            result = {"type": "prediction", **pred}
            title = pred["predicted_disease"]
            ai_msg = {"role": "ai", "data": result, "symptoms": detected, "severity": severity, "time": now_time}
        else:
            result = {
                "type": "info",
                "detected_language": language,
                "title": "API Key Required for Images/Files",
                "reply": "To analyze medical images or PDF files, please add GEMINI_API_KEY in backend/.env.",
                "items": HEALTH_TIPS,
            }
            title = user_display_text[:35]
            ai_msg = {"role": "info", "title": result["title"], "text": result["reply"], "items": result["items"], "time": now_time}
    else:
        lang_instruction = (
            "Automatically detect the user's language (English, Amharic, Afaan Oromo, Tigrigna, etc.) and respond in that same language."
            if language == "Auto"
            else f"Write EVERY output field in {language}."
        )
        prompt = (
            f"You are HealthAI, a multimodal medical AI assistant. Severity: {severity}.\n"
            f"Language rule: {lang_instruction}\n"
            f"User message: \"{text or 'Please analyze the attached medical image or document.'}\"{file_text_extra}\n\n"
            "Instructions:\n"
            "- Analyze any attached image (such as skin rash, test result, prescription) or document carefully.\n"
            "- If symptoms or a medical condition are evident, set type='prediction', list detected_symptoms, and fill predicted_disease, confidence, description, precautions, medications, and diet.\n"
            "- Otherwise set type='info', set detected_symptoms=[], and provide title, reply, and helpful bullet items.\n"
            "- Always remind the user to consult a licensed doctor for official diagnosis."
        )
        contents.append(prompt)
        try:
            response = ai_client.models.generate_content(
                model=GEMINI_MODEL,
                contents=contents,
                config=types.GenerateContentConfig(
                    response_mime_type="application/json",
                    response_schema=AIChatSchema,
                ),
            )
            result = response.parsed.model_dump() if response.parsed else json.loads(response.text)
            result["severity"] = severity

            if result.get("type") == "prediction":
                title = result.get("predicted_disease") or user_display_text[:35]
                ai_msg = {
                    "role": "ai",
                    "data": result,
                    "symptoms": result.get("detected_symptoms", []),
                    "severity": severity,
                    "time": now_time,
                }
            else:
                title = result.get("title") or user_display_text[:35]
                ai_msg = {
                    "role": "info",
                    "title": result.get("title"),
                    "text": result.get("reply"),
                    "items": result.get("items", []),
                    "time": now_time,
                }
        except Exception as e:
            print(f"Multimodal AI error: {e}")
            raise HTTPException(status_code=500, detail="Failed to analyze uploaded file/image.")

    user_msg = {"role": "user", "text": user_display_text, "attachment": attachment_meta, "time": now_time}
    saved_chat_id = save_turn_to_mongodb(chat_id, title, user_msg, ai_msg)
    result["chat_id"] = saved_chat_id
    return result