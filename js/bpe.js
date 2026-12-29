import Tokenizer from './tokenizer.js'; 

const tokenizer = new Tokenizer(); 

async function initialize() {
    const response = await fetch('./data/brown.txt'); 
    const corpus = await response.text(); 

    tokenizer.train(corpus); 

    document.getElementById('status').textContent = 
        `Training complete. Vocabulary size: ${tokenizer.vocab.size}`; 

    document.getElementById('inputText').disabled = false; 
}

initialize(); 

function renderInitialEncoding(text) {
    const characters = Array.from(text); 
    const result = [];  

    for (const character of characters) {
        const bytes = Array.from(tokenizer.encoder.encode(character)); 
        result.push({ character, bytes }); 
    }

    return result; 
}

function renderMergedEncoding(text, tokenIds) {

    const tokenMap = []; 

    for (const tokenId of tokenIds) {
        const bytes = tokenizer.vocab.get(tokenId); 
        const letters = tokenizer.decoder.decode(new Uint8Array(bytes)); 
        tokenMap.push({ tokenId, bytes, letters }); 
    }

    return tokenMap; 

}

function renderDecodedText(tokenIds) {
    return tokenizer.decode(tokenIds); 
}


const input = document.getElementById('inputText'); 

input.addEventListener('input', () => {
    const text = input.value; 

    const tokenIds = tokenizer.encode(text); 

    const byteCharMap = renderInitialEncoding(text);
    let initial = ''; 
    for (const item of byteCharMap) {
        initial += `${item.character} : ${item.bytes}\n`; 
    }

    document.getElementById('initialEncoding').textContent = initial; 

    
    const tokenMap = renderMergedEncoding(text, tokenIds); 
    let merged = ''; 
    for (const item of tokenMap) { 
        if (item.tokenId == 32) {
            merged += "-SPACE-\n"; 
        } else if (item.tokenId == 10) {
            merged += "-NEWLINE-\n"; 
        } else if (item.tokenId == 9) {
            merged += "-TAB-\n"; 
        } else if (item.tokenId == 13) {
            merged += "-RETURN-\n"; 
        } else {
            merged += `${item.tokenId} merged from bytes ${item.bytes}, encodes:  ${item.letters}\n`; 
        }
    }
    document.getElementById('mergedEncoding').textContent = merged; 

    const decoded = renderDecodedText(tokenIds); 
    document.getElementById('decodedText').textContent = decoded; 
    
});




