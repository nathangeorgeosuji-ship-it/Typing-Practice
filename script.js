// script.js
document.addEventListener('DOMContentLoaded', () => {

    // ─────────────────────────────────────────────
    // SENTENCE BANK (20 TOTAL)
    // ─────────────────────────────────────────────
    const sentences = [
        "The fox jumps over the wooden fence.",
        "Typing fast takes time and practice.",
        "A quick brown dog runs under a tree.",
        "Coding every day builds strong skills.",
        "Wind softly moves through the tall grass.",
        "Never give up on your big dreams.",
        "Practice makes progress not perfection.",
        "Bright stars shine across the night sky.",
        "Learning new things keeps the mind sharp.",
        "Happy people spread happiness everywhere.",
        "The forest path twists between old trees.",
        "A calm river flows over smooth stones.",
        "Small steps can lead to huge success.",
        "Every moment is a chance to grow.",
        "Hard work beats talent when talent rests.",
        "Warm sunlight glows on the open field.",
        "Curiosity is the key to discovery.",
        "Patience is a superpower most forget.",
        "Your future self will thank you later.",
        "Great things start with simple ideas."
    ];

    // ─────────────────────────────────────────────
    // SPECIAL KEY MAP
    // ─────────────────────────────────────────────
    const specialKeyMap = {
        '[': 'bracket-left',
        ']': 'bracket-right',
        ';': 'semicolon',
        "'": 'apostrophe',
        ',': 'comma',
        '.': 'period',
        '\\': 'backslash'
    };

    const activeClass = 'active';
    const activeSet = new Set();
    let capsOn = false;
    let shiftPressed = false;

    function keyToClass(key) {
        if (!key) return null;
        const k = key.length === 1 ? key.toLowerCase() : key;
        if (specialKeyMap[k]) return specialKeyMap[k];
        if (/^[a-z]$/.test(k)) return k;
        return null;
    }

    function addActive(cls) {
        const el = document.querySelector(`.${cls}`);
        if (el) el.classList.add(activeClass);
    }

    function removeActive(cls) {
        const el = document.querySelector(`.${cls}`);
        if (el) el.classList.remove(activeClass);
    }

    // ─────────────────────────────────────────────
    // SHIFT + CAPS UPPERCASE UPDATE
    // ─────────────────────────────────────────────
    function updateLetterCase() {
        const keys = document.querySelectorAll('.top-line div p, .middle-line div p, .last-line div p');
        const isUpper = capsOn || shiftPressed;

        keys.forEach(keyEl => {
            const char = keyEl.textContent.trim();
            if (/^[a-z]$/i.test(char)) {
                keyEl.textContent = isUpper ? char.toUpperCase() : char.toLowerCase();
            }
        });
    }

    // ─────────────────────────────────────────────
    // SENTENCE SYSTEM
    // ─────────────────────────────────────────────
    const sentenceElement = document.querySelector(".con");
    const errorElement = document.querySelector(".error");

    let index = 0;
    let correctChars = 0;
    let wrongChars = 0;
    let startTime = null;

    const wpmDisplay = document.querySelector(".wpm");
    const accDisplay = document.querySelector(".acc");

    function loadNewSentence() {
        const randomSentence = sentences[Math.floor(Math.random() * sentences.length)];

        sentenceElement.textContent = "";
        errorElement.textContent = "";

        index = 0;
        correctChars = 0;
        wrongChars = 0;
        startTime = null;

        wpmDisplay.textContent = "WPM: 0";
        accDisplay.textContent = "ACC: 100%";

        randomSentence.split("").forEach(char => {
            const span = document.createElement("span");
            span.textContent = char;
            span.style.opacity = "0.25";
            sentenceElement.appendChild(span);
        });
    }

    // load first sentence on page start
    loadNewSentence();

    // ─────────────────────────────────────────────
    // WPM + ACC UPDATE
    // ─────────────────────────────────────────────
    function updateStats() {
        if (!startTime) return;

        const minutes = (Date.now() - startTime) / 60000;
        const wpm = Math.round((correctChars / 5) / minutes);
        const accuracy = Math.round((correctChars / (correctChars + wrongChars)) * 100);

        wpmDisplay.textContent = "WPM: " + (isFinite(wpm) ? wpm : 0);
        accDisplay.textContent = "ACC: " + (isFinite(accuracy) ? accuracy + "%" : "100%");
    }

    // ─────────────────────────────────────────────
    // KEYDOWN — TYPING LOGIC + HIGHLIGHT
    // ─────────────────────────────────────────────
    window.addEventListener("keydown", (e) => {

        if (e.key === "Shift") {
            shiftPressed = true;
            updateLetterCase();
        }

        if (e.getModifierState("CapsLock") !== capsOn) {
            capsOn = e.getModifierState("CapsLock");
            updateLetterCase();
        }

        const cls = keyToClass(e.key);
        if (cls && !activeSet.has(cls)) {
            activeSet.add(cls);
            addActive(cls);
        }

        // only count valid characters
        if (e.key.length !== 1) return;

        const spans = sentenceElement.querySelectorAll("span");
        const current = spans[index].textContent;

        // start timer at first correct input
        if (!startTime) startTime = Date.now();

        if (e.key === current) {
            spans[index].style.opacity = "1";
            index++;
            correctChars++;
            errorElement.textContent = "";
        } else {
            wrongChars++;
            errorElement.textContent = e.key;
        }

        updateStats();
    });

    // ─────────────────────────────────────────────
    // KEYUP
    // ─────────────────────────────────────────────
    window.addEventListener("keyup", (e) => {
        if (e.key === "Shift") {
            shiftPressed = false;
            updateLetterCase();
        }

        const cls = keyToClass(e.key);
        if (cls) {
            activeSet.delete(cls);
            removeActive(cls);
        }
    });

    // ─────────────────────────────────────────────
    // BLUR — RESET PRESSED KEYS
    // ─────────────────────────────────────────────
    window.addEventListener("blur", () => {
        shiftPressed = false;
        updateLetterCase();
        activeSet.forEach(cls => removeActive(cls));
        activeSet.clear();
    });

    // ─────────────────────────────────────────────
    // BUTTON RESET
    // ─────────────────────────────────────────────
    document.querySelector(".But").addEventListener("click", () => {
        loadNewSentence();
    });

    // ─────────────────────────────────────────────
    // MOUSE / TOUCH SUPPORT
    // ─────────────────────────────────────────────
    const keyEls = document.querySelectorAll('.top-line div, .middle-line div, .last-line div');
    keyEls.forEach(el => {
        el.addEventListener('mousedown', () => el.classList.add(activeClass));
        el.addEventListener('mouseup', () => el.classList.remove(activeClass));
        el.addEventListener('mouseleave', () => el.classList.remove(activeClass));

        el.addEventListener('touchstart', (ev) => {
            ev.preventDefault();
            el.classList.add(activeClass);
        }, { passive: false });

        el.addEventListener('touchend', () => el.classList.remove(activeClass));
    });

});
