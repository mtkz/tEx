export default function copyTextFromElement(elementId:string) {
    const element = document.getElementById(elementId);
    if (!element) {
        console.warn("Element not found:", elementId);
        return;
    }

    let textToCopy = "";

    if (element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement) {
        textToCopy = element.value;
    } else {
        textToCopy = element.innerText || element.textContent || "";
    }

    if (!textToCopy) {
        console.warn("No text to copy");
        return;
    }

    // Try using Clipboard API if available
    if (navigator.clipboard) {
        navigator.clipboard.writeText(textToCopy)
            .then(() => console.log("Text copied to clipboard"))
            .catch(err => console.warn("Clipboard API failed:", err));
    } else {
        // Fallback for older browsers
        const tempInput = document.createElement("textarea");
        tempInput.value = textToCopy;
        document.body.appendChild(tempInput);
        tempInput.select();
        document.execCommand("copy");
        document.body.removeChild(tempInput);
        console.log("Text copied using fallback");
    }
}