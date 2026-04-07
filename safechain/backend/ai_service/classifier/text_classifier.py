# Note: For the actual live hackathon demo, uncomment the huggingface transformers code below
# Be sure to download the model beforehand to avoid an internet bottleneck during the pitch!

# from transformers import pipeline
# classifier = pipeline("zero-shot-classification", model="facebook/bart-large-mnli")

def classify_text(text: str):
    """
    Mock classification fallback.
    """
    # result = classifier(text, candidate_labels=["csam", "grooming", "exploitation", "distribution", "other"])
    # return {"category": result["labels"][0], "confidence": result["scores"][0]}
    
    text = text.lower()
    if "csam" in text or "exploit" in text:
        return {"category": "csam", "confidence": 0.95}
    if "groom" in text:
        return {"category": "grooming", "confidence": 0.85}
        
    return {"category": "other", "confidence": 0.50}
