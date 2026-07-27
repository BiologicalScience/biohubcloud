"""
BioHubCloud Biological Logic Module
Core OOP class for genomic sequence analysis.
Follows clean code principles: small functions (10-25 lines), docstrings.
"""

from Bio.Seq import Seq
from Bio.SeqUtils import gc_fraction, molecular_weight
import json
from typing import Dict, Any, Optional


class BioLogic:
    """
    Main class for biological sequence processing.
    Supports DNA/RNA translation, GC content, etc.
    """

    VALID_BASES = set("ATGCU")

    def __init__(self, sequence: str, seq_type: str = "DNA"):
        """
        Initialize with sequence and type.
        Validates input to prevent crashes.
        """
        self.sequence = self._sanitize_sequence(sequence)
        self.seq_type = seq_type.upper()
        if not self.sequence:
            raise ValueError("Invalid or empty sequence provided.")

    def _sanitize_sequence(self, seq: str) -> str:
        """Remove whitespace and validate characters."""
        cleaned = ''.join(seq.upper().split())
        if not all(base in self.VALID_BASES for base in cleaned):
            raise ValueError("Invalid nucleotide detected. Only A,T,G,C,U allowed.")
        return cleaned

    def get_sequence_length(self) -> int:
        """Return length of sequence."""
        return len(self.sequence)

    def get_gc_content(self) -> float:
        """Calculate GC content percentage."""
        if not self.sequence:
            return 0.0
        return round(gc_fraction(self.sequence) * 100, 2)

    def transcribe_dna_to_rna(self) -> str:
        """DNA to RNA transcription (T -> U)."""
        if self.seq_type != "DNA":
            raise ValueError("Sequence must be DNA for transcription.")
        seq_obj = Seq(self.sequence)
        return str(seq_obj.transcribe())

    def translate_to_protein(self) -> str:
        """Translate RNA/DNA to protein sequence."""
        seq_obj = Seq(self.sequence)
        if self.seq_type == "DNA":
            seq_obj = seq_obj.transcribe()
        # Use standard genetic code, stop at first stop codon
        protein = str(seq_obj.translate(to_stop=True))
        return protein

    def get_molecular_weight(self) -> float:
        """Calculate approximate molecular weight."""
        seq_obj = Seq(self.sequence)
        if self.seq_type == "DNA":
            seq_obj = seq_obj.transcribe()
        return round(molecular_weight(seq_obj, seq_type="RNA"), 2)

    def to_json(self) -> str:
        """Return analysis results as JSON string."""
        result: Dict[str, Any] = {
            "sequence_length": self.get_sequence_length(),
            "gc_content": f"{self.get_gc_content()}%",
            "protein": self.translate_to_protein(),
            "molecular_weight": self.get_molecular_weight(),
            "rna_sequence": self.transcribe_dna_to_rna() if self.seq_type == "DNA" else self.sequence
        }
        return json.dumps(result, indent=2)


# Example usage for offline test
if __name__ == "__main__":
    try:
        bio = BioLogic("ATGCGTACGTAGCTAG", "DNA")
        print(bio.to_json())
    except ValueError as e:
        print(f"Error: {e}")