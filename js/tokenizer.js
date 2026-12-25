import PriorityQueue from './priorityqueue.js'; 

class Tokenizer {
    constructor() {
        this.vocab = new Map(); 
        this.initVocab();
        this.LIMIT = 2500; 
        this.encoder = new TextEncoder(); 
        this.decoder = new TextDecoder(); 
        this.nextTokenId = 256; 
        this.mergeHistory = []; 
    }

    initVocab() {

        for (let i = 0; i < 256; i++) { 
            this.vocab.set(i, [i]); 
        }

    }

    preProcess(text) {
        const bytes = Array.from(this.encoder.encode(text)); 

        return bytes; 
    }

    //spectial chars: space: 32, newline: 10, tab: 9, carriage: 13
    
    countPairs(sequences) {
        const pairCounts = new Map(); 

        for (const sequence of sequences) {
            for (let i = 0; i < sequence.length - 1; i++) {
                const key = `${sequence[i]},${sequence[i+1]}`; 

                pairCounts.set(
                    key, 
                    (pairCounts.get(key) ?? 0) + 1 
                ); 

            }
        }


        return pairCounts; 
    }

    getBestPair(pairCounts) {
        const pq = new PriorityQueue((a, b) => b.frequency - a.frequency); 

        for (const [key, frequency] of pairCounts) {
            const pair = key.split(',').map(Number); 
            pq.enqueue({pair, frequency}); 
        }

        if (pq.isEmpty()) return null; 

        const best = pq.dequeue(); 

        if (best.frequency < 2) return null; 

        return best.pair; 
    }

    mergePair(sequences, bestPair) { 
        const nextToken = this.nextTokenId; 
        
        const ID1 = bestPair[0]; 
        const ID2 = bestPair[1]; 

        const ID1_bytes = this.vocab.get(ID1); 
        const ID2_bytes = this.vocab.get(ID2); 

        const newID_bytes = [...ID1_bytes, ...ID2_bytes]; 

        this.vocab.set(nextToken, newID_bytes); 

        for (let i = 0; i < sequences.length; i++) {
            const newSequence = []; 

            for (let j = 0; j < sequences[i].length; j++){
                if (j < sequences[i].length-1 &&
                    sequences[i][j] === ID1 &&
                    sequences[i][j+1] === ID2
                ){
                    newSequence.push(nextToken); 
                    j++; 
                }else {
                    newSequence.push(sequences[i][j]); 
                }
            }
            sequences[i] = newSequence; 
        }

        this.mergeHistory.push([ID1, ID2]); 
        this.nextTokenId++; 
    }

    train(corpus) {
        const words = corpus.split(/\s+/); 
        const sequences = words.map(word => this.preProcess(word));  
        while (this.vocab.size < this.LIMIT){

            const pairCounts = this.countPairs(sequences); 
            const bestPair = this.getBestPair(pairCounts); 
            if (bestPair === null) break; 

            this.mergePair(sequences, bestPair); 
        }
    }

    encode(text) { 
        let bytes = Array.from(this.encoder.encode(text)); 


        for (let i = 0; i < this.mergeHistory.length; i++) { 
            const newToken = 256+i; 
            const id1 = this.mergeHistory[i][0]; 
            const id2 = this.mergeHistory[i][1]; 
            const mergedBytes = []; 

            for (let j = 0; j < bytes.length; j++) {
                if (j < bytes.length-1 &&
                    bytes[j] === id1 && 
                    bytes[j+1] === id2) 
                {
                    mergedBytes.push(newToken); 
                    j++; 
                }else {
                    mergedBytes.push(bytes[j]); 
                }
            }

            bytes = mergedBytes; 
        }

        return bytes; 
    }

    decode(tokenIds) {
        const bytes = []; 

        for (const id of tokenIds) {
            bytes.push(...this.vocab.get(id)); 
        }

        return this.decoder.decode(new Uint8Array(bytes)); 
    }
};

export default Tokenizer; 

