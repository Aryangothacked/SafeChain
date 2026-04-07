def check_hash(file_hash: str):
    """
    Check against synthetic known database.
    WARNING: Never use actual CSAM hashes during hackathons.
    """
    # Sample MD5 / SHA-256 synthetic match targets
    known_hashes = [
        "d41d8cd98f00b204e9800998ecf8427e" # Example hash
    ]
    
    is_known = file_hash in known_hashes
    return {
        "isKnownCSAM": is_known,
        "matchConfidence": 1.0 if is_known else 0.0
    }
