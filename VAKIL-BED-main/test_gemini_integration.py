# test_gemini_integration.py
# Test script to verify Gemini integration works

import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

def test_gemini_integration():
    """Test the Gemini integration with a simple legal query."""
    
    # Check if API key is set
    api_key = os.getenv('GEMINI_API_KEY')
    if not api_key or api_key == 'your_gemini_api_key_here':
        print("❌ GEMINI_API_KEY not set in environment variables!")
        print("Please set your GEMINI_API_KEY in your environment or .env file")
        return False
    
    print("✅ GEMINI_API_KEY found")
    
    # Test the imports
    try:
        from api.ai_features import process_legal_query
        print("✅ Successfully imported ai_features module")
    except Exception as e:
        print(f"❌ Error importing ai_features: {e}")
        return False
    
    # Test with a simple legal query
    test_query = "What is the punishment for theft under IPC?"
    
    try:
        print(f"🔍 Testing query: '{test_query}'")
        response = process_legal_query(test_query)
        print(f"✅ Response received: {response[:100]}...")
        return True
    except Exception as e:
        print(f"❌ Error testing Gemini integration: {e}")
        return False

if __name__ == "__main__":
    print("🧪 Testing Gemini Integration...")
    success = test_gemini_integration()
    
    if success:
        print("\n🎉 Gemini integration test completed successfully!")
    else:
        print("\n💥 Gemini integration test failed!")
        print("\n📋 Next steps:")
        print("1. Get your Gemini API key from: https://makersuite.google.com/app/apikey")
        print("2. Set GEMINI_API_KEY environment variable")
        print("3. Run: pip install langchain-google-genai")
        print("4. Run this test again")
