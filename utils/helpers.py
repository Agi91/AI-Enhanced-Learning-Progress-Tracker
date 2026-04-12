import re

def clean_json_string(raw_string: str) -> str:
    """
    Cleans up a string returned by an LLM to extract only the valid JSON part.
    Removes markdown code blocks if present.
    """
    # Remove ```json ... ``` blocks
    clean_str = re.sub(r'^```json\s*(.*?)\s*```$', r'\1', raw_string.strip(), flags=re.DOTALL)
    # Remove generic ``` ... ``` blocks
    clean_str = re.sub(r'^```\s*(.*?)\s*```$', r'\1', clean_str.strip(), flags=re.DOTALL)
    
    # Sometimes it adds explanation at the top or bottom. We try to find first [ or { and last ] or }
    match = re.search(r'(\[.*\]|\{.*\})', clean_str, flags=re.DOTALL)
    if match:
        clean_str = match.group(1)
        
    return clean_str
