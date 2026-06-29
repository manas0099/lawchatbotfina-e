# set_gemini_key.py
# Script to help set the GEMINI_API_KEY environment variable

import os

def set_gemini_key():
    """Interactive script to set GEMINI_API_KEY"""
    
    print("🔑 Gemini API Key Setup")
    print("=" * 50)
    
    # Check if key is already set
    current_key = os.getenv('GEMINI_API_KEY')
    if current_key and current_key != 'your_gemini_api_key_here':
        print(f"✅ GEMINI_API_KEY is already set: {current_key[:10]}...")
        return True
    
    print("❌ GEMINI_API_KEY not found or not set properly")
    print("\n📋 To get your API key:")
    print("1. Visit: https://makersuite.google.com/app/apikey")
    print("2. Create a new API key")
    print("3. Copy the key")
    
    api_key = input("\n🔑 Enter your Gemini API key: ").strip()
    
    if not api_key:
        print("❌ No API key provided!")
        return False
    
    # Set the environment variable for current session
    os.environ['GEMINI_API_KEY'] = api_key
    print(f"✅ GEMINI_API_KEY set for current session: {api_key[:10]}...")
    
    print("\n⚠️  Note: This sets the key for the current session only.")
    print("For permanent setup, set it in your system environment variables:")
    print("Windows: setx GEMINI_API_KEY \"your_key_here\"")
    print("Linux/Mac: export GEMINI_API_KEY=\"your_key_here\"")
    
    return True

if __name__ == "__main__":
    set_gemini_key()
