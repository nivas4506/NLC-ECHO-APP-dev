import os
from datetime import datetime, timezone, timedelta
from flask import Flask, jsonify, request, send_file
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy
from flask_jwt_extended import JWTManager, jwt_required, create_access_token, get_jwt_identity
from werkzeug.utils import secure_filename
from models import db, User, Artist, Album, Track, Playlist, PlaylistTrack, user_likes
import json

# Initialize Flask app
app = Flask(__name__)
CORS(app)

# Configuration
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///music_app.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.config['JWT_SECRET_KEY'] = 'your-secret-key-change-in-production'
app.config['JWT_ACCESS_TOKEN_EXPIRES'] = timedelta(days=1)
app.config['UPLOAD_FOLDER'] = 'uploads'
app.config['MAX_CONTENT_LENGTH'] = 100 * 1024 * 1024  # 100MB max file size

# Initialize extensions
db.init_app(app)
jwt = JWTManager(app)

# Create upload folder if it doesn't exist
os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)

# Create database tables
with app.app_context():
    db.create_all()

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
        'timestamp': datetime.now(timezone.utc).isoformat()
    })

# Authentication endpoints
@app.route('/api/auth/register', methods=['POST'])
def register():
    try:
        data = request.get_json()

        if not data or not data.get('username') or not data.get('email') or not data.get('password'):
            return jsonify({'error': 'Missing required fields'}), 400

        # Check if user already exists
        existing_user = User.query.filter_by(email=data['email']).first()
        if existing_user:
            return jsonify({'error': 'User already exists with this email'}), 409

        existing_username = User.query.filter_by(username=data['username']).first()
        if existing_username:
            return jsonify({'error': 'Username already taken'}), 409

        # Create new user
        user = User(
            username=data['username'],
            email=data['email'],
            first_name=data.get('first_name'),
            last_name=data.get('last_name')
        )
        user.set_password(data['password'])

        db.session.add(user)
        db.session.commit()

        # Create access token
        access_token = create_access_token(identity=user.id)

        return jsonify({
            'message': 'User registered successfully',
            'user': user.to_dict(),
            'access_token': access_token
        }), 201

    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@app.route('/api/auth/login', methods=['POST'])
def login():
    try:
        data = request.get_json()

        if not data or not data.get('email') or not data.get('password'):
            return jsonify({'error': 'Email and password are required'}), 400

        user = User.query.filter_by(email=data['email']).first()

        if not user or not user.check_password(data['password']):
            return jsonify({'error': 'Invalid email or password'}), 401

        if not user.is_active:
            return jsonify({'error': 'Account is disabled'}), 401

        # Create access token
        access_token = create_access_token(identity=user.id)

        return jsonify({
            'message': 'Login successful',
            'user': user.to_dict(),
            'access_token': access_token
        }), 200

    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/auth/profile', methods=['GET'])
@jwt_required()
def get_profile():
    try:
        user_id = get_jwt_identity()
        user = User.query.get(user_id)

        if not user:
            return jsonify({'error': 'User not found'}), 404

        return jsonify({'user': user.to_dict()}), 200

    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/auth/profile', methods=['PUT'])
@jwt_required()
def update_profile():
    try:
        user_id = get_jwt_identity()
        user = User.query.get(user_id)

        if not user:
            return jsonify({'error': 'User not found'}), 404

        data = request.get_json()

        if 'username' in data:
            # Check if new username is available
            existing = User.query.filter_by(username=data['username']).first()
            if existing and existing.id != user.id:
                return jsonify({'error': 'Username already taken'}), 409
            user.username = data['username']

        if 'email' in data:
            # Check if new email is available
            existing = User.query.filter_by(email=data['email']).first()
            if existing and existing.id != user.id:
                return jsonify({'error': 'Email already in use'}), 409
            user.email = data['email']

        if 'first_name' in data:
            user.first_name = data['first_name']

        if 'last_name' in data:
            user.last_name = data['last_name']

        user.updated_at = datetime.now(timezone.utc)
        db.session.commit()

        return jsonify({
            'message': 'Profile updated successfully',
            'user': user.to_dict()
        }), 200

    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

# Music data endpoints
@app.route('/api/tracks', methods=['GET'])
def get_tracks():
    try:
        # Get query parameters
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 20, type=int)
        search = request.args.get('search')
        artist_id = request.args.get('artist_id', type=int)
        album_id = request.args.get('album_id', type=int)
        genre = request.args.get('genre')

        # Build query
        query = Track.query.filter_by(is_active=True)

        if search:
            query = query.filter(Track.title.ilike(f'%{search}%'))

        if artist_id:
            query = query.filter_by(artist_id=artist_id)

        if album_id:
            query = query.filter_by(album_id=album_id)

        if genre:
            query = query.filter_by(genre=genre)

        # Paginate results
        tracks = query.paginate(page=page, per_page=per_page)

        return jsonify({
            'tracks': [track.to_dict() for track in tracks.items],
            'pagination': {
                'page': tracks.page,
                'per_page': tracks.per_page,
                'total': tracks.total,
                'pages': tracks.pages
            }
        }), 200

    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/tracks/<int:track_id>')
def get_track(track_id):
    try:
        track = Track.query.filter_by(id=track_id, is_active=True).first()

        if not track:
            return jsonify({'error': 'Track not found'}), 404

        return jsonify({'track': track.to_dict()}), 200

    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/artists', methods=['GET'])
def get_artists():
    try:
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 20, type=int)
        search = request.args.get('search')

        query = Artist.query.filter_by(is_active=True)

        if search:
            query = query.filter(Artist.name.ilike(f'%{search}%'))

        artists = query.paginate(page=page, per_page=per_page)

        return jsonify({
            'artists': [artist.to_dict() for artist in artists.items],
            'pagination': {
                'page': artists.page,
                'per_page': artists.per_page,
                'total': artists.total,
                'pages': artists.pages
            }
        }), 200

    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/albums', methods=['GET'])
def get_albums():
    try:
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 20, type=int)
        search = request.args.get('search')
        artist_id = request.args.get('artist_id', type=int)

        query = Album.query.filter_by(is_active=True)

        if search:
            query = query.filter(Album.title.ilike(f'%{search}%'))

        if artist_id:
            query = query.filter_by(artist_id=artist_id)

        albums = query.paginate(page=page, per_page=per_page)

        return jsonify({
            'albums': [album.to_dict() for album in albums.items],
            'pagination': {
                'page': albums.page,
                'per_page': albums.per_page,
                'total': albums.total,
                'pages': albums.pages
            }
        }), 200

    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/playlists', methods=['GET'])
@jwt_required()
def get_playlists():
    try:
        user_id = get_jwt_identity()
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 20, type=int)

        query = Playlist.query.filter_by(user_id=user_id, is_active=True)
        playlists = query.paginate(page=page, per_page=per_page)

        return jsonify({
            'playlists': [playlist.to_dict() for playlist in playlists.items],
            'pagination': {
                'page': playlists.page,
                'per_page': playlists.per_page,
                'total': playlists.total,
                'pages': playlists.pages
            }
        }), 200

    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/playlists', methods=['POST'])
@jwt_required()
def create_playlist():
    try:
        user_id = get_jwt_identity()
        data = request.get_json()

        if not data or not data.get('name'):
            return jsonify({'error': 'Playlist name is required'}), 400

        playlist = Playlist(
            name=data['name'],
            description=data.get('description'),
            is_public=data.get('is_public', True),
            user_id=user_id
        )

        db.session.add(playlist)
        db.session.commit()

        return jsonify({
            'message': 'Playlist created successfully',
            'playlist': playlist.to_dict()
        }), 201

    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@app.route('/api/playlists/<int:playlist_id>/tracks', methods=['POST'])
@jwt_required()
def add_track_to_playlist(playlist_id):
    try:
        user_id = get_jwt_identity()
        data = request.get_json()

        if not data or not data.get('track_id'):
            return jsonify({'error': 'Track ID is required'}), 400

        # Verify playlist belongs to user
        playlist = Playlist.query.filter_by(id=playlist_id, user_id=user_id).first()
        if not playlist:
            return jsonify({'error': 'Playlist not found'}), 404

        # Check if track exists
        track = Track.query.filter_by(id=data['track_id'], is_active=True).first()
        if not track:
            return jsonify({'error': 'Track not found'}), 404

        # Check if track is already in playlist
        existing = PlaylistTrack.query.filter_by(
            playlist_id=playlist_id,
            track_id=data['track_id']
        ).first()

        if existing:
            return jsonify({'error': 'Track already in playlist'}), 409

        # Get next position
        max_position = db.session.query(db.func.max(PlaylistTrack.position)).filter_by(playlist_id=playlist_id).scalar()
        next_position = (max_position or 0) + 1

        # Add track to playlist
        playlist_track = PlaylistTrack(
            playlist_id=playlist_id,
            track_id=data['track_id'],
            position=next_position
        )

        db.session.add(playlist_track)
        db.session.commit()

        return jsonify({
            'message': 'Track added to playlist',
            'playlist_track': playlist_track.to_dict()
        }), 201

    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@app.route('/api/tracks/<int:track_id>/like', methods=['POST'])
@jwt_required()
def like_track(track_id):
    try:
        user_id = get_jwt_identity()

        # Check if track exists
        track = Track.query.filter_by(id=track_id, is_active=True).first()
        if not track:
            return jsonify({'error': 'Track not found'}), 404

        # Check if already liked
        existing_like = db.session.query(user_likes).filter_by(
            user_id=user_id,
            track_id=track_id
        ).first()

        if existing_like:
            return jsonify({'error': 'Track already liked'}), 409

        # Add like
        stmt = user_likes.insert().values(user_id=user_id, track_id=track_id)
        db.session.execute(stmt)
        db.session.commit()

        return jsonify({'message': 'Track liked successfully'}), 201

    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@app.route('/api/tracks/<int:track_id>/like', methods=['DELETE'])
@jwt_required()
def unlike_track(track_id):
    try:
        user_id = get_jwt_identity()

        # Check if track exists
        track = Track.query.filter_by(id=track_id, is_active=True).first()
        if not track:
            return jsonify({'error': 'Track not found'}), 404

        # Remove like
        stmt = user_likes.delete().where(
            db.and_(user_likes.c.user_id == user_id, user_likes.c.track_id == track_id)
        )
        result = db.session.execute(stmt)
        db.session.commit()

        if result.rowcount == 0:
            return jsonify({'error': 'Like not found'}), 404

        return jsonify({'message': 'Track unliked successfully'}), 200

    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@app.route('/api/stream/<int:track_id>')
def stream_track(track_id):
    try:
        track = Track.query.filter_by(id=track_id, is_active=True).first()

        if not track or not track.file_url:
            return jsonify({'error': 'Track not found or unavailable'}), 404

        # For demo purposes, we'll just return a message
        # In production, you'd implement actual file streaming
        return jsonify({
            'message': 'Streaming endpoint',
            'track': track.to_dict(),
            'note': 'Implement actual file streaming based on your storage solution'
        }), 200

    except Exception as e:
        return jsonify({'error': str(e)}), 500

# Error handlers
@app.errorhandler(404)
def not_found(error):
    return jsonify({'error': 'Resource not found'}), 404

@app.errorhandler(500)
def internal_error(error):
    return jsonify({'error': 'Internal server error'}), 500

@app.errorhandler(401)
def unauthorized(error):
    return jsonify({'error': 'Unauthorized access'}), 401

if __name__ == '__main__':
    print("Starting Music Streaming Learning Studio API...")
    print("API will be available at http://localhost:5000")
    app.run(debug=True, host='0.0.0.0', port=5000)