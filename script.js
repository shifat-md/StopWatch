// Stopwatch State
let count = 0;       // Hundredths of a second (0-99)
let second = 0;      // Seconds (0-59)
let minute = 0;      // Minutes (0+)
let myInterval = null;
let isRunning = false;

// Laps Tracking
let laps = [];
let lastLapTotalCentiseconds = 0;

// DOM Elements
const minuteEl = document.getElementById("minute");
const secondEl = document.getElementById("second");
const counterEl = document.getElementById("counter");

const startBtn = document.getElementById("start");
const stopBtn = document.getElementById("stop");
const resetBtn = document.getElementById("reset");
const lapBtn = document.getElementById("lap");

const stopwatchCard = document.getElementById("stopwatchCard");
const statusText = document.getElementById("statusText");
const lapsContainer = document.getElementById("lapsContainer");
const emptyLap = document.getElementById("emptyLap");

// Helper: Format single digit numbers with leading zero
function pad(num) {
    return num.toString().padStart(2, "0");
}

// Render the formatted display
function updateDisplay() {
    minuteEl.innerText = pad(minute);
    secondEl.innerText = pad(second);
    counterEl.innerText = pad(count);
}

// Convert current time to total centiseconds (hundredths of a second)
function getTotalCentiseconds() {
    return (minute * 60 * 100) + (second * 100) + count;
}

// Format centiseconds into MM:SS.cc
function formatTimeFromCentiseconds(totalCenti) {
    const mins = Math.floor(totalCenti / 6000);
    const secs = Math.floor((totalCenti % 6000) / 100);
    const cents = totalCenti % 100;
    return `${pad(mins)}:${pad(secs)}.${pad(cents)}`;
}

// Timer tick function
function counter() {
    count++;
    if (count === 100) {
        count = 0;
        second++;
    }
    if (second === 60) {
        second = 0;
        minute++;
    }
    updateDisplay();
}

// Start Timer
function startTimer() {
    if (!isRunning) {
        isRunning = true;
        myInterval = setInterval(counter, 10);

        // Update UI states
        stopwatchCard.classList.remove("paused");
        stopwatchCard.classList.add("active");
        statusText.innerText = "Running";

        startBtn.disabled = true;
        stopBtn.disabled = false;
        lapBtn.disabled = false;
        resetBtn.disabled = false;
    }
}

// Pause/Stop Timer
function stopTimer() {
    if (isRunning) {
        clearInterval(myInterval);
        myInterval = null;
        isRunning = false;

        // Update UI states
        stopwatchCard.classList.remove("active");
        stopwatchCard.classList.add("paused");
        statusText.innerText = "Paused";

        startBtn.disabled = false;
        stopBtn.disabled = true;
        lapBtn.disabled = true;
        resetBtn.disabled = false;
    }
}

// Reset Timer
function resetTimer() {
    clearInterval(myInterval);
    myInterval = null;
    isRunning = false;

    count = 0;
    second = 0;
    minute = 0;
    lastLapTotalCentiseconds = 0;
    laps = [];

    updateDisplay();

    // Reset UI states
    stopwatchCard.classList.remove("active", "paused");
    statusText.innerText = "Ready";

    startBtn.disabled = false;
    stopBtn.disabled = true;
    lapBtn.disabled = true;
    resetBtn.disabled = true;

    // Clear laps container
    lapsContainer.innerHTML = '<div class="lap-empty-state" id="emptyLap">No laps recorded yet</div>';
}

// Record a Lap
function recordLap() {
    if (!isRunning && getTotalCentiseconds() === 0) return;

    const currentTotal = getTotalCentiseconds();
    const lapDuration = currentTotal - lastLapTotalCentiseconds;
    lastLapTotalCentiseconds = currentTotal;

    const lapNumber = laps.length + 1;
    laps.push({
        lapNumber: lapNumber,
        lapTime: lapDuration,
        totalTime: currentTotal
    });

    renderLaps();
}

// Render laps list and highlight fastest & slowest
function renderLaps() {
    if (laps.length === 0) {
        lapsContainer.innerHTML = '<div class="lap-empty-state" id="emptyLap">No laps recorded yet</div>';
        return;
    }

    // Determine fastest & slowest laps (only if at least 2 laps exist)
    let fastestLapNum = null;
    let slowestLapNum = null;

    if (laps.length >= 2) {
        let minTime = Infinity;
        let maxTime = -Infinity;

        laps.forEach(lap => {
            if (lap.lapTime < minTime) {
                minTime = lap.lapTime;
                fastestLapNum = lap.lapNumber;
            }
            if (lap.lapTime > maxTime) {
                maxTime = lap.lapTime;
                slowestLapNum = lap.lapNumber;
            }
        });

        // Don't mark identical times as fastest and slowest
        if (minTime === maxTime) {
            fastestLapNum = null;
            slowestLapNum = null;
        }
    }

    // Render list (newest first)
    const reversedLaps = [...laps].reverse();
    lapsContainer.innerHTML = reversedLaps.map(lap => {
        let badge = "";
        let extraClass = "";

        if (lap.lapNumber === fastestLapNum) {
            extraClass = "fastest";
            badge = '<span class="lap-badge">Fastest</span>';
        } else if (lap.lapNumber === slowestLapNum) {
            extraClass = "slowest";
            badge = '<span class="lap-badge">Slowest</span>';
        }

        return `
            <div class="lap-item ${extraClass}">
                <div class="lap-tag">
                    <span>Lap ${lap.lapNumber}</span>
                    ${badge}
                </div>
                <div>+${formatTimeFromCentiseconds(lap.lapTime)}</div>
                <div style="color: var(--text-muted); font-size: 0.8rem;">${formatTimeFromCentiseconds(lap.totalTime)}</div>
            </div>
        `;
    }).join("");
}

// Event Listeners
startBtn.addEventListener("click", startTimer);
stopBtn.addEventListener("click", stopTimer);
resetBtn.addEventListener("click", resetTimer);
lapBtn.addEventListener("click", recordLap);

// Keyboard Shortcuts
window.addEventListener("keydown", (e) => {
    // Avoid triggering when user is in input/textarea (future-proofing)
    if (["input", "textarea"].includes(document.activeElement.tagName.toLowerCase())) {
        return;
    }

    if (e.code === "Space") {
        e.preventDefault();
        if (isRunning) {
            stopTimer();
        } else {
            startTimer();
        }
    } else if (e.key === "l" || e.key === "L") {
        if (isRunning) {
            recordLap();
        }
    } else if (e.key === "r" || e.key === "R") {
        resetTimer();
    }
});

// Initial display setup
updateDisplay();