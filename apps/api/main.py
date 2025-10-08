from flask import Flask, jsonify
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

@app.route('/')
def index():
    return jsonify({
        'message': 'Music Streaming Learning Studio API',
        'status': 'running',
        'version': '1.0.0'
    })

@app.route('/api/health')
def health():
    return jsonify({
        'status': 'healthy',
        'service': 'api',
        'timestamp': '2025-10-07T18:00:00Z'
    })

@app.route('/api/tracks')
def get_tracks():
    return jsonify({
        'tracks': [
            {
                'id': 1,
                'title': 'Sample Track 1',
                'artist': 'Sample Artist',
                'duration': '3:45'
            }
        ]
    })

if __name__ == '__main__':
    print("Starting Music Streaming Learning Studio API...")
    print("API will be available at http://localhost:5000")
    app.run(debug=True, host='0.0.0.0', port=5000)