import nltk 
from nltk.corpus import brown

nltk.download("brown", quiet=True)

tokens = list(brown.words()[:5000])

with open("data/brown.txt", "w", encoding="utf-8") as f:
    f.write(" ".join(tokens))

print(f"Saved {len(tokens)} tokens to data/brown.txt")


