import urllib.parse

def analyze_url(url: str):
    parsed = urllib.parse.urlparse(url)
    domain = parsed.netloc
    
    known_bad = ["test.onion", "badactor.com"]
    is_bad = domain in known_bad
    
    # Hackathon simulation logic
    return {
        "domain": domain,
        "age": "unknown",
        "knownBad": is_bad,
        "domainRisk": 90 if is_bad else 20
    }
