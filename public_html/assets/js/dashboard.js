async function analyzeSequence() {
    const sequence = document.getElementById('sequence').value.trim();
    const seqType = document.getElementById('seqType').value;
    const resultBox = document.getElementById('result');

    if (!sequence) {
        resultBox.innerHTML = '<span class="text-danger">Please enter a sequence.</span>';
        return;
    }

    resultBox.innerHTML = 'Analyzing...';

    try {
        const response = await fetch('/api/analyze', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ sequence, type: seqType })
        });

        const data = await response.json();
        resultBox.innerHTML = JSON.stringify(data, null, 2);
    } catch (err) {
        resultBox.innerHTML = `<span class="text-danger">Error: ${err.message}</span>`;
    }
}