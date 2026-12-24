class PriorityQueue {
    constructor(comparator = (a, b) => b - a) {
        this.heap = []; 
        this.comparator = comparator; 
    }

    size() {
        return this.heap.length; 
    }

    isEmpty() {
        return this.size() === 0; 
    }

    peek() {
        return this.isEmpty() ? null : this.heap[0]; 
    }

    enqueue(value) {
        this.heap.push(value); 
        this.#bubbleUp(this.size() - 1); 
    } 

    swap(index_a, index_b) {
        [this.heap[index_a], this.heap[index_b]] = [this.heap[index_b], this.heap[index_a]]; 
    }

    dequeue() {
        if (this.isEmpty()) return null; 
        if (this.size() == 1) return this.heap.pop(); 

        const top = this.heap[0]; 
        this.heap[0] = this.heap.pop(); 
        this.#siftDown(0); 
        return top; 
    }

    #bubbleUp(index) {
        while (index > 0) {

            const par = Math.floor((index-1)/2); 
            
            if (this.comparator(this.heap[index], this.heap[par]) >= 0) break; 

            this.swap(index, par); 
            index = par; 
        }
            
    }

    #siftDown(index) {
        const n = this.size(); 
        while (true) {
            let best = index; 
            const left = 2 * index + 1; 
            const right = 2 * index + 2; 

            if (left < n && this.comparator(this.heap[left], this.heap[best]) < 0) {
                best = left; 
            }
            if (right < n && this.comparator(this.heap[right], this.heap[best]) < 0) {
                best = right; 
            }

            if (best == index) break; 

            this.swap(index, best); 
            index = best; 
        }
    }
}

export default PriorityQueue; 
