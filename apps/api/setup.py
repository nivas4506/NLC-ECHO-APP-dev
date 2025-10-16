#!/usr/bin/env python3
"""
Setup script for Music Streaming Learning Studio API
"""

import os
import sys
import subprocess
import venv
from pathlib import Path

def run_command(command, cwd=None):
    """Run a shell command and return the result."""
    try:
        result = subprocess.run(
            command,
            shell=True,
            cwd=cwd,
            capture_output=True,
            text=True,
            check=True
        )
        return result.stdout
    except subprocess.CalledProcessError as e:
        print(f"Error running command '{command}': {e}")
        print(f"Error output: {e.stderr}")
        return None

def setup_virtual_environment():
    """Create and activate virtual environment."""
    print("Setting up virtual environment...")

    # Create virtual environment
    venv_path = Path("venv")
    if not venv_path.exists():
        venv.create(venv_path, with_pip=True)
        print("✓ Virtual environment created")
    else:
        print("✓ Virtual environment already exists")

    # Determine activation command based on OS
    if os.name == 'nt':  # Windows
        activate_cmd = "venv\\Scripts\\activate"
        pip_cmd = "venv\\Scripts\\pip"
    else:  # Unix/Linux/Mac
        activate_cmd = "source venv/bin/activate"
        pip_cmd = "venv/bin/pip"

    return activate_cmd, pip_cmd

def install_dependencies(pip_cmd):
    """Install Python dependencies."""
    print("Installing Python dependencies...")

    requirements_file = "requirements.txt"
    if not Path(requirements_file).exists():
        print(f"❌ Requirements file '{requirements_file}' not found")
        return False

    result = run_command(f"{pip_cmd} install -r {requirements_file}")
    if result:
        print("✓ Dependencies installed successfully")
        return True
    else:
        print("❌ Failed to install dependencies")
        return False

def create_env_file():
    """Create .env file if it doesn't exist."""
    env_file = ".env"
    if not Path(env_file).exists():
        print("Creating .env file...")
        with open(env_file, 'w') as f:
            f.write("# Flask Configuration\n")
            f.write("FLASK_APP=main.py\n")
            f.write("FLASK_ENV=development\n")
            f.write("FLASK_DEBUG=true\n")
            f.write("\n# Database\n")
            f.write("DATABASE_URL=sqlite:///music_app.db\n")
            f.write("\n# JWT Configuration\n")
            f.write("JWT_SECRET_KEY=your-secret-key-change-in-production-please-use-a-long-random-string\n")
            f.write("\n# File Upload Configuration\n")
            f.write("UPLOAD_FOLDER=uploads\n")
            f.write("MAX_CONTENT_LENGTH=104857600\n")  # 100MB
        print("✓ .env file created")
    else:
        print("✓ .env file already exists")

def main():
    """Main setup function."""
    print("🎵 Music Streaming Learning Studio API Setup")
    print("=" * 50)

    # Check if we're in the right directory
    if not Path("requirements.txt").exists() or not Path("main.py").exists():
        print("❌ Please run this script from the apps/api directory")
        sys.exit(1)

    # Setup virtual environment
    activate_cmd, pip_cmd = setup_virtual_environment()

    # Install dependencies
    if not install_dependencies(pip_cmd):
        sys.exit(1)

    # Create .env file
    create_env_file()

    print("\n🎉 Setup completed successfully!")
    print("\nTo run the API:")
    print("1. Activate the virtual environment:")
    if os.name == 'nt':  # Windows
        print("   .\\venv\\Scripts\\activate")
    else:  # Unix/Linux/Mac
        print("   source venv/bin/activate")
    print("2. Start the API server:")
    print("   python main.py")
    print("\nThe API will be available at: http://localhost:5000")
    print("API documentation: Check README.md for all endpoints")

if __name__ == "__main__":
    main()