"""
BioHubCloud Main Flask Application
Serves API endpoints for sequence analysis and Bio-AI chat.
"""

from flask import Flask, request, jsonify
from logic import BioLogic
import os

app = Flask(__name__)


@app.route('/api/analyze', methods=['POST'])
def analyze_sequence():
    """Endpoint for FASTA/sequence analysis -> JSON output."""
    data = request.get_json()
    if not data or 'sequence' not in data:
        return jsonify({"error": "Missing sequence"}), 400

    try:
        bio = BioLogic(data['sequence'], data.get('type', 'DNA'))
        return jsonify(json.loads(bio.to_json()))
    except ValueError as e:
        return jsonify({"error": str(e)}), 400


@app.route('/api/health', methods=['GET'])
def health_check():
    return jsonify({"status": "ok", "service": "biohubcloud-backend"})


if __name__ == '__main__':
    port = int(os.environ.get("PORT", 5000))
    app.run(host='0.0.0.0', port=port, debug=False)