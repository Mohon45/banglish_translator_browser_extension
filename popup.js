document.addEventListener("DOMContentLoaded", () => {
    // Convert buttons
    document
        .getElementById("toBangla")
        .addEventListener("click", () => handleConvert("bangla"));
    document
        .getElementById("toEnglish")
        .addEventListener("click", () => handleConvert("english"));

    // Swap button
    document.getElementById("swapBtn").addEventListener("click", swapTexts);

    // Clear button
    document.getElementById("clearBtn").addEventListener("click", clearInput);

    // Copy button
    document.getElementById("copyBtn").addEventListener("click", copyOutput);
});

function handleConvert(type) {
    const loaderId = type === "bangla" ? "banglaLoader" : "englishLoader";
    const textId = type === "bangla" ? "banglaText" : "englishText";
    const btnId = type === "bangla" ? "toBangla" : "toEnglish";

    document.getElementById(loaderId).style.display = "block";
    document.getElementById(textId).style.display = "none";
    document.getElementById(btnId).disabled = true;

    const text = document.getElementById("inputText").value;
    if (!text.trim()) {
        document.getElementById(loaderId).style.display = "none";
        document.getElementById(textId).style.display = "inline";
        document.getElementById(btnId).disabled = false;
        return;
    }

    chrome.runtime.sendMessage(
        { action: "convert", text, type },
        (response) => {
            if (response && response.result) {
                document.getElementById("outputText").value = response.result;
            }
            document.getElementById(loaderId).style.display = "none";
            document.getElementById(textId).style.display = "inline";
            document.getElementById(btnId).disabled = false;
        },
    );
}

function swapTexts() {
    const input = document.getElementById("inputText");
    const output = document.getElementById("outputText");
    const temp = input.value;
    input.value = output.value;
    output.value = temp;
}

function clearInput() {
    document.getElementById("inputText").value = "";
    document.getElementById("outputText").value = "";
}

function copyOutput() {
    const output = document.getElementById("outputText").value;
    if (!output) return;
    navigator.clipboard.writeText(output).then(() => {
        const label = document.getElementById("copyLabel");
        label.textContent = "Copied!";
        setTimeout(() => {
            label.textContent = "Copy";
        }, 1500);
    });
}
