from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, List
import time
import re
import urllib.parse
import os
import asyncio

app = FastAPI(title="SafeChain AI Classifier")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load model lazily (don't block startup)
classifier = None
model_loaded = False

@app.on_event("startup")
async def load_model():
    global classifier, model_loaded
    try:
        from transformers import pipeline
        # Load in executor to not block event loop
        loop = asyncio.get_event_loop()
        classifier = await loop.run_in_executor(
            None,
            lambda: pipeline("zero-shot-classification", model="facebook/bart-large-mnli")
        )
        model_loaded = True
        print("✅ AI Model loaded successfully")
    except Exception as e:
        print(f"⚠️ Model load failed: {e}. Using rule-based fallback.")
        model_loaded = False

class ClassifyRequest(BaseModel):
    url: str
    contentType: str = "unknown"
    description: str = ""

KNOWN_BAD_DOMAINS = [
    "bad-content-demo-123.tk", "harmful-site-demo.onion",
    "test-csam-demo.xyz", "exploit-demo-999.ml",
]

SAFE_TLDS = [".gov", ".edu", ".org", ".ac.in", ".gov.in"]
RISKY_TLDS = [".xyz", ".tk", ".ml", ".ga", ".cf", ".onion", ".bit"]

def analyze_url(url: str) -> dict:
    flags = []
    domain_risk = 0

    try:
        parsed = urllib.parse.urlparse(url if "://" in url else "http://" + url)
        domain = parsed.netloc or parsed.path.split("/")[0]
        domain = domain.lower().strip()
    except:
        domain = url.lower()[:50]

    # TOR detection
    if domain.endswith(".onion"):
        flags.append("TOR_DETECTED")
        domain_risk += 40

    # Known bad domains
    if any(bad in domain for bad in KNOWN_BAD_DOMAINS):
        flags.append("KNOWN_OFFENDER")
        domain_risk += 50

    # Risky TLDs
    if any(domain.endswith(t) for t in RISKY_TLDS) and ".onion" not in domain:
        flags.append("SUSPICIOUS_TLD")
        domain_risk += 25

    # Safe TLDs (reduce risk)
    if any(domain.endswith(t) for t in SAFE_TLDS):
        domain_risk -= 20

    # URL encoding / obfuscation
    if "%" in url and len(re.findall(r'%[0-9a-fA-F]{2}', url)) > 3:
        flags.append("OBFUSCATED")
        domain_risk += 15

    # High entropy subdomain
    parts = domain.split(".")
    if parts and len(parts[0]) > 12 and re.search(r'\d{4,}', parts[0]):
        flags.append("SUSPICIOUS_DOMAIN")
        domain_risk += 20

    # Encrypted content indicators
    if any(kw in url.lower() for kw in ["enc=", "aes", "cipher", "encrypted"]):
        flags.append("ENCRYPTED_CONTENT")
        domain_risk += 10

    return {
        "domain": domain,
        "domainRisk": max(0, min(100, domain_risk)),
        "flags": flags,
        "knownBad": "KNOWN_OFFENDER" in flags,
    }

LABELS = [
    "child sexual abuse material",
    "grooming attempt",
    "exploitation content",
    "general harmful content",
    "safe content",
]

MULTIPLIERS = {
    "child sexual abuse material": 1.0,
    "grooming attempt": 0.85,
    "exploitation content": 0.75,
    "general harmful content": 0.5,
    "safe content": 0.05,
}

def rule_based_classify(url: str, contentType: str) -> dict:
    """Fallback when model not loaded"""
    text = (url + " " + contentType).lower()
    
    if any(w in text for w in ["csam", "child", "minor", "underage", "lolita"]):
        return {"category": "child sexual abuse material", "confidence": 0.85}
    if any(w in text for w in ["groom", "meet", "secret", "gift"]):
        return {"category": "grooming attempt", "confidence": 0.7}
    if any(w in text for w in ["exploit", "abuse", "trafficking"]):
        return {"category": "exploitation content", "confidence": 0.75}
    return {"category": "general harmful content", "confidence": 0.5}

@app.post("/classify")
async def classify(req: ClassifyRequest):
    start = time.time()
    
    url_result = analyze_url(req.url)
    
    if model_loaded and classifier:
        try:
            text = f"URL: {req.url} Content type: {req.contentType}"
            loop = asyncio.get_event_loop()
            result = await loop.run_in_executor(None, lambda: classifier(text, LABELS))
            top_label = result["labels"][0]
            confidence = float(result["scores"][0])
        except Exception as e:
            print(f"Model inference error: {e}")
            r = rule_based_classify(req.url, req.contentType)
            top_label, confidence = r["category"], r["confidence"]
    else:
        r = rule_based_classify(req.url, req.contentType)
        top_label, confidence = r["category"], r["confidence"]

    multiplier = MULTIPLIERS.get(top_label, 0.5)
    risk_score = int(min(100, url_result["domainRisk"] * 0.5 + confidence * 100 * multiplier * 0.5))
    risk_level = "HIGH" if risk_score > 80 else "MEDIUM" if risk_score > 30 else "LOW"

    return {
        "riskScore": risk_score,
        "riskLevel": risk_level,
        "category": top_label,
        "confidence": round(confidence, 3),
        "flags": url_result["flags"],
        "domainAnalysis": {
            "domain": url_result["domain"],
            "knownBad": url_result["knownBad"],
            "domainRisk": url_result["domainRisk"],
        },
        "processingTimeMs": round((time.time() - start) * 1000, 1),
        "modelUsed": "bart-large-mnli" if model_loaded else "rule-based-fallback",
    }

@app.get("/health")
async def health():
    return {"status": "ok", "modelLoaded": model_loaded, "timestamp": time.time()}
