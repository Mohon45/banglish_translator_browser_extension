const BACKEND_URL = "https://api-ashen-zeta.vercel.app/api/translate";

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === "convert") {
        fetch(BACKEND_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                text: request.text,
                type: request.type, // "bangla" or "english"
            }),
        })
            .then((res) => res.json())
            .then((data) => {
                console.log("API Response:", data);
                if (data.result) {
                    sendResponse({ result: data.result });
                } else {
                    console.error("API Error:", data.error || data);
                    sendResponse({
                        result: `Error: ${data.error || "Unexpected API response"}`,
                    });
                }
            })
            .catch((err) => {
                console.error("Fetch failed:", err);
                sendResponse({ result: `Error: ${err.message}` });
            });

        return true; // keep message channel open for async response
    }
});
