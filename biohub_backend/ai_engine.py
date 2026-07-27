"""
BioHubCloud AI Engine
Hybrid Bio-AI: Gemini + NCBI/UniProt + multi-key rotation.
Uses environment variables for API keys (never hardcode).
"""

import os
import json
import requests
import google.generativeai as genai
from typing import List, Dict, Any


class BioAIEngine:
    """
    Multimodal Bio-AI Assistant for BioHubCloud.
    Supports multiple Gemini keys with rotation.
    Integrates NCBI E-utilities + UniProt.
    """

    def __init__(self):
        self.gemini_keys: List[str] = self._load_api_keys()
        self.current_key_index = 0
        self._configure_gemini()

    def _load_api_keys(self) -> List[str]:
        """Load keys from environment (supports rotation)."""
        keys = []
        # Primary + fallback keys
        primary = os.getenv("GEMINI_API_KEY")
        fallback = os.getenv("GEMINI_API_KEY_2")
        if primary:
            keys.append(primary)
        if fallback:
            keys.append(fallback)
        # Also support OpenAI key if needed
        openai_key = os.getenv("OPENAI_API_KEY")
        if openai_key:
            keys.append(openai_key)  # Can be used for fallback
        return keys or ["YOUR_GEMINI_KEY_HERE"]  # Placeholder for dev

    def _configure_gemini(self):
        if self.gemini_keys:
            genai.configure(api_key=self.gemini_keys[self.current_key_index])

    def _rotate_key(self):
        """Rotate to next API key if limit reached."""
        if len(self.gemini_keys) > 1:
            self.current_key_index = (self.current_key_index + 1) % len(self.gemini_keys)
            self._configure_gemini()

    def get_ncbi_gene_info(self, gene_name: str) -> Dict[str, Any]:
        """Fetch gene data from NCBI E-utilities (free)."""
        url = f"https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi"
        params = {
            "db": "gene",
            "term": gene_name,
            "retmode": "json",
            "retmax": 3
        }
        try:
            resp = requests.get(url, params=params, timeout=10)
            return resp.json()
        except Exception:
            return {"error": "NCBI request failed"}

    def get_uniprot_protein(self, accession: str) -> Dict[str, Any]:
        """Fetch protein data from UniProt REST API."""
        url = f"https://rest.uniprot.org/uniprotkb/{accession}.json"
        try:
            resp = requests.get(url, timeout=10)
            return resp.json() if resp.status_code == 200 else {"error": "Not found"}
        except Exception:
            return {"error": "UniProt request failed"}

    def bio_ai_chat(self, user_query: str, context: str = "") -> str:
        """
        Core Bio-AI chat using Gemini.
        Always grounds response in biological data.
        """
        try:
            model = genai.GenerativeModel('gemini-1.5-flash')
            prompt = (
                "You are BioHubCloud's expert Biology AI. "
                "Answer ONLY using biological/genomic knowledge. "
                f"User query: {user_query}. "
                f"Extra context from databases: {context}. "
                "Provide references, detailed explanation, and suggestions."
            )
            response = model.generate_content(prompt)
            return response.text
        except Exception as e:
            self._rotate_key()
            return f"AI temporarily unavailable. Error: {str(e)}. Try again."

    def generate_detailed_report(self, sequence_data: Dict[str, Any], query: str) -> str:
        """Generate rich report with references."""
        context = json.dumps(sequence_data)
        return self.bio_ai_chat(query, context)


# Example usage
if __name__ == "__main__":
    engine = BioAIEngine()
    print("Bio-AI Engine initialized successfully.")