import os
from dotenv import load_dotenv
from utils.ai_engine import generate_admin_quiz

load_dotenv()

text = "Quantum mechanics is a fundamental theory in physics that provides a description of the physical properties of nature at the scale of atoms and subatomic particles. It is the foundation of all quantum physics including quantum chemistry, quantum field theory, quantum technology, and quantum information science."

print("Testing AI Engine...")
try:
    res = generate_admin_quiz(text)
    print("Result:", res)
except Exception as e:
    print("Error encountered:")
    import traceback
    traceback.print_exc()
