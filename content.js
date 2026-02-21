(() => {
    let activeInput = null;
    let iconEl = null;
    let menuEl = null;
    let loaderEl = null;
    let isConverting = false;

    const logoUrl = chrome.runtime.getURL("logo.png");

    // ── Create the floating icon ──
    iconEl = document.createElement("div");
    iconEl.id = "banglish-icon";
    iconEl.innerHTML = `<img src="${logoUrl}" class="banglish-icon-img" alt="Banglish" draggable="false" />`;
    document.body.appendChild(iconEl);

    // ── Create the dropdown menu ──
    menuEl = document.createElement("div");
    menuEl.id = "banglish-menu";
    menuEl.innerHTML = `
        <button class="banglish-menu-item" data-type="bangla">
            <span class="banglish-menu-flag">🇧🇩</span>
            <span>বাংলায় রূপান্তর করুন</span>
        </button>
        <button class="banglish-menu-item" data-type="english">
            <span class="banglish-menu-flag">🇺🇸</span>
            <span>Convert to English</span>
        </button>
    `;
    document.body.appendChild(menuEl);

    // ── Create the loader ──
    loaderEl = document.createElement("div");
    loaderEl.id = "banglish-loader";
    loaderEl.innerHTML = `<div class="banglish-loader-spinner"></div><span>Converting...</span>`;
    document.body.appendChild(loaderEl);

    // ── Get text from any input type ──
    function getTextFrom(el) {
        if (!el) return "";
        if (el.isContentEditable) return el.innerText || el.textContent || "";
        return el.value || "";
    }

    // ── Set text on any input type (React/Facebook compatible) ──
    function setTextOn(el, text) {
        if (!el) return;

        if (el.isContentEditable) {
            el.focus();
            const range = document.createRange();
            range.selectNodeContents(el);
            const sel = window.getSelection();
            sel.removeAllRanges();
            sel.addRange(range);
            document.execCommand("insertText", false, text);
        } else {
            // Use native setter for React compatibility
            const proto =
                el.tagName === "TEXTAREA"
                    ? HTMLTextAreaElement.prototype
                    : HTMLInputElement.prototype;
            const descriptor = Object.getOwnPropertyDescriptor(proto, "value");

            if (descriptor && descriptor.set) {
                descriptor.set.call(el, text);
            } else {
                el.value = text;
            }

            el.dispatchEvent(new Event("input", { bubbles: true }));
            el.dispatchEvent(new Event("change", { bubbles: true }));
        }
    }

    // ── Smart gap-finding positioning ──
    // Finds the best position around the input where there's open space
    function findBestPosition(el) {
        const rect = el.getBoundingClientRect();
        const scrollX = window.scrollX;
        const scrollY = window.scrollY;
        const iconSize = 30;
        const gap = 6;
        const viewW = window.innerWidth;
        const viewH = window.innerHeight;

        // Candidate positions: bottom-right, bottom-left, top-right, top-left,
        // right-middle, left-middle
        const candidates = [
            {
                name: "bottom-right",
                top: rect.bottom + scrollY + gap,
                left: rect.right + scrollX - iconSize,
            },
            {
                name: "bottom-left",
                top: rect.bottom + scrollY + gap,
                left: rect.left + scrollX,
            },
            {
                name: "top-right",
                top: rect.top + scrollY - iconSize - gap,
                left: rect.right + scrollX - iconSize,
            },
            {
                name: "top-left",
                top: rect.top + scrollY - iconSize - gap,
                left: rect.left + scrollX,
            },
            {
                name: "right-middle",
                top: rect.top + scrollY + rect.height / 2 - iconSize / 2,
                left: rect.right + scrollX + gap,
            },
            {
                name: "left-middle",
                top: rect.top + scrollY + rect.height / 2 - iconSize / 2,
                left: rect.left + scrollX - iconSize - gap,
            },
        ];

        // Check which positions have no overlapping elements
        for (const pos of candidates) {
            const clientX = pos.left - scrollX;
            const clientY = pos.top - scrollY;

            // Must be within viewport
            if (
                clientX < 0 ||
                clientY < 0 ||
                clientX + iconSize > viewW ||
                clientY + iconSize > viewH
            ) {
                continue;
            }

            // Check if space is "clear" — the element at that point isn't
            // another input or a container that would look odd
            const elAtPoint = document.elementFromPoint(
                clientX + iconSize / 2,
                clientY + iconSize / 2,
            );

            // Good if it hits the body, html, or a generic container (not another input)
            if (elAtPoint) {
                const isOtherInput =
                    elAtPoint.tagName === "INPUT" ||
                    elAtPoint.tagName === "TEXTAREA" ||
                    elAtPoint.tagName === "BUTTON" ||
                    elAtPoint.tagName === "A" ||
                    elAtPoint.isContentEditable;

                // If it's the active element itself or a non-interactive element, it's a gap
                if (!isOtherInput || elAtPoint === el) {
                    return { top: pos.top, left: pos.left };
                }
            } else {
                // Nothing at that point — it's a gap
                return { top: pos.top, left: pos.left };
            }
        }

        // Fallback: bottom-right
        return {
            top: rect.bottom + scrollY + gap,
            left: rect.right + scrollX - iconSize,
        };
    }

    // ── Position elements ──
    function positionIcon(el) {
        const pos = findBestPosition(el);
        iconEl.style.top = `${pos.top}px`;
        iconEl.style.left = `${pos.left}px`;
    }

    function positionMenu() {
        const iconRect = iconEl.getBoundingClientRect();
        const scrollX = window.scrollX;
        const scrollY = window.scrollY;

        let top = iconRect.bottom + scrollY + 4;
        let left = iconRect.left + scrollX;

        // Adjust if menu overflows right
        requestAnimationFrame(() => {
            const menuRect = menuEl.getBoundingClientRect();
            if (menuRect.right > window.innerWidth) {
                menuEl.style.left = `${window.innerWidth + scrollX - menuRect.width - 10}px`;
            }
            // Adjust if menu overflows bottom
            if (menuRect.bottom > window.innerHeight) {
                menuEl.style.top = `${iconRect.top + scrollY - menuRect.height - 4}px`;
            }
        });

        menuEl.style.top = `${top}px`;
        menuEl.style.left = `${left}px`;
    }

    function positionLoader(el) {
        const rect = el.getBoundingClientRect();
        const scrollX = window.scrollX;
        const scrollY = window.scrollY;
        loaderEl.style.top = `${rect.bottom + scrollY + 4}px`;
        loaderEl.style.left = `${rect.left + scrollX + rect.width / 2 - 60}px`;
    }

    // ── Show / hide ──
    function showIcon(el) {
        activeInput = el;
        iconEl.classList.add("visible");
        positionIcon(el);
    }

    function hideIcon() {
        iconEl.classList.remove("visible");
    }

    function showMenu() {
        menuEl.classList.add("visible");
        positionMenu();
    }

    function hideMenu() {
        menuEl.classList.remove("visible");
    }

    function showLoader() {
        if (!activeInput) return;
        loaderEl.classList.add("visible");
        positionLoader(activeInput);
    }

    function hideLoader() {
        loaderEl.classList.remove("visible");
    }

    function hideAll() {
        hideIcon();
        hideMenu();
        activeInput = null;
    }

    // ── Detect editable elements ──
    function isEditableElement(el) {
        if (!el) return false;
        if (el.id === "banglish-icon" || el.id === "banglish-menu")
            return false;
        if (el.closest("#banglish-icon, #banglish-menu")) return false;

        if (el.tagName === "TEXTAREA") return true;
        if (
            el.tagName === "INPUT" &&
            ["text", "search", "email", "url", ""].includes(
                (el.type || "").toLowerCase(),
            )
        )
            return true;
        if (el.isContentEditable) return true;

        return false;
    }

    // ── Focus detection ──
    document.addEventListener(
        "focusin",
        (e) => {
            const el = e.target;
            if (isEditableElement(el)) {
                hideMenu();
                showIcon(el);
            }
        },
        true,
    );

    // ── Hide on focus out ──
    document.addEventListener(
        "focusout",
        () => {
            setTimeout(() => {
                const focused = document.activeElement;
                if (
                    iconEl.contains(focused) ||
                    menuEl.contains(focused) ||
                    focused === activeInput
                ) {
                    return;
                }
                hideAll();
            }, 200);
        },
        true,
    );

    // ── Click outside to close menu ──
    document.addEventListener("mousedown", (e) => {
        if (!iconEl.contains(e.target) && !menuEl.contains(e.target)) {
            hideMenu();
        }
    });

    // ── Icon click → toggle menu ──
    iconEl.addEventListener("mousedown", (e) => {
        e.preventDefault();
        e.stopPropagation();
    });

    iconEl.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (!activeInput) return;
        const text = getTextFrom(activeInput).trim();
        if (!text) return;

        if (menuEl.classList.contains("visible")) {
            hideMenu();
        } else {
            showMenu();
        }
    });

    // ── Menu item click → convert ──
    menuEl.addEventListener("mousedown", (e) => {
        e.preventDefault();
        e.stopPropagation();
    });

    menuEl.addEventListener("click", (e) => {
        const btn = e.target.closest(".banglish-menu-item");
        if (!btn || !activeInput || isConverting) return;

        e.preventDefault();
        e.stopPropagation();

        const type = btn.dataset.type;
        const text = getTextFrom(activeInput).trim();
        if (!text) return;

        isConverting = true;
        hideMenu();
        hideIcon();
        showLoader();

        chrome.runtime.sendMessage(
            { action: "convert", text, type },
            (response) => {
                isConverting = false;
                hideLoader();

                if (
                    response &&
                    response.result &&
                    !response.result.startsWith("Error:")
                ) {
                    setTextOn(activeInput, response.result);
                }

                if (activeInput) {
                    activeInput.focus();
                    showIcon(activeInput);
                }
            },
        );
    });

    // ── Reposition on scroll / resize ──
    const reposition = () => {
        if (activeInput) {
            positionIcon(activeInput);
            if (menuEl.classList.contains("visible")) positionMenu();
            if (loaderEl.classList.contains("visible"))
                positionLoader(activeInput);
        }
    };

    window.addEventListener("scroll", reposition, true);
    window.addEventListener("resize", reposition);
})();
