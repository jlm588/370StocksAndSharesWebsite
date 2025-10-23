document.addEventListener("DOMContentLoaded", function() {
    const tipCategory = document.getElementById("tipCategory");
    const tipDisplay = document.getElementById("tipDisplay");
    const newTipBtn = document.getElementById("newTipBtn");
    const copyTipBtn = document.getElementById("copyTipBtn");
    const loadingIndicator = document.getElementById("loadingIndicator");
    const apiError = document.getElementById("apiError");

    let currentTip = null;

    // Function to display a tip
    function displayTip(tip) {
        if (tip) {
            const cat = getCategoryInfo(tip.category);
            // Show word and emoji together
            tipCategory.textContent = `${cat.word} ${cat.emoji}`;
            tipCategory.style.backgroundColor = cat.color;
            tipDisplay.textContent = tip.tip;
            // store both original category and enriched info
            currentTip = Object.assign({}, tip, { displayCategory: cat });
        }
    }

    // Function to get info (word, emoji, color) based on category
    function getCategoryInfo(category) {
        const info = {
            "Budgeting": { word: "Budgeting", emoji: "🧾", color: "#4CAF50" },
            "Saving": { word: "Saving", emoji: "💰", color: "#2196F3" },
            "Investing": { word: "Investing", emoji: "📈", color: "#FF9800" },
            "Emergency Funds": { word: "Emergency Funds", emoji: "🚨", color: "#F44336" },
            "Debt Management": { word: "Debt Management", emoji: "🪙", color: "#9C27B0" },
            "Retirement Planning": { word: "Retirement Planning", emoji: "🏖️", color: "#00BCD4" },
            "Credit Management": { word: "Credit Management", emoji: "💳", color: "#795548" },
            "Tax Planning": { word: "Tax Planning", emoji: "🧾", color: "#607D8B" },
            "Financial Goals": { word: "Financial Goals", emoji: "🎯", color: "#E91E63" },
            "Financial Basics": { word: "Financial Basics", emoji: "📚", color: "#FF5722" }
        };

        // Default info if category not found
        return info[category] || { word: category || "Financial Basics", emoji: "📚", color: "#607D8B" };
    }

    // Function to fetch tip from Flask API
    async function fetchTipFromAPI() {
        try {
            const response = await fetch('/api/financial_tip');
            const data = await response.json();
            
            if (response.ok) {
                return {
                    category: data.category,
                    tip: data.tip
                };
            } else {
                // API returned an error but with fallback tip
                return {
                    category: data.category || "Financial Basics",
                    tip: data.tip || "Track your expenses weekly to spot unnecessary spending."
                };
            }
        } catch (error) {
            console.error('Error fetching tip:', error);
            // Return fallback tip if API call fails completely
            return {
                category: "Financial Basics",
                tip: "Track your expenses weekly to spot unnecessary spending."
            };
        }
    }

    // Function to show loading state
    function showLoading() {
        loadingIndicator.style.display = "block";
        apiError.style.display = "none";
        tipCategory.textContent = "";
        tipDisplay.textContent = "";
    }

    // Function to hide loading state
    function hideLoading() {
        loadingIndicator.style.display = "none";
    }

    // Function to show error
    function showError(message) {
        apiError.textContent = message;
        apiError.style.display = "block";
        loadingIndicator.style.display = "none";
    }

    // Event listener for New Tip button
    if (newTipBtn) {
        newTipBtn.addEventListener("click", async function() {
            showLoading();
            
            try {
                const tip = await fetchTipFromAPI();
                displayTip(tip);
                hideLoading();
            } catch (error) {
                showError("Failed to load tip. Please try again.");
            }
        });
    }

    // Event listener for Copy Tip button
    if (copyTipBtn) {
        copyTipBtn.addEventListener("click", function() {
            if (currentTip && tipDisplay.textContent) {
                const disp = currentTip.displayCategory || { word: currentTip.category, emoji: '' };
                const tipText = `${disp.word} ${disp.emoji}: ${currentTip.tip}`;
                
                // Use modern clipboard API if available
                if (navigator.clipboard && window.isSecureContext) {
                    navigator.clipboard.writeText(tipText).then(() => {
                        // Show feedback
                        const originalText = copyTipBtn.textContent;
                        copyTipBtn.textContent = "Copied!";
                        setTimeout(() => {
                            copyTipBtn.textContent = originalText;
                        }, 2000);
                    }).catch(() => {
                        fallbackCopyTextToClipboard(tipText);
                    });
                } else {
                    fallbackCopyTextToClipboard(tipText);
                }
            }
        });
    }

    // Fallback copy function for older browsers
    function fallbackCopyTextToClipboard(text) {
        const textArea = document.createElement("textarea");
        textArea.value = text;
        textArea.style.top = "0";
        textArea.style.left = "0";
        textArea.style.position = "fixed";
        textArea.style.opacity = "0";

        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();

        try {
            document.execCommand('copy');
            const originalText = copyTipBtn.textContent;
            copyTipBtn.textContent = "Copied!";
            setTimeout(() => {
                copyTipBtn.textContent = originalText;
            }, 2000);
        } catch (err) {
            alert("Failed to copy tip to clipboard");
        }

        document.body.removeChild(textArea);
    }

    // Display initial tip when page loads
    async function loadInitialTip() {
        showLoading();
        try {
            const tip = await fetchTipFromAPI();
            displayTip(tip);
            hideLoading();
        } catch (error) {
            showError("Failed to load initial tip.");
            // Show a fallback tip even if API fails
            displayTip({
                category: "Financial Basics",
                tip: "Track your expenses weekly to spot unnecessary spending."
            });
            hideLoading();
        }
    }

    // Load initial tip
    loadInitialTip();
});
