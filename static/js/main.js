document.addEventListener('DOMContentLoaded', () => {
    const calendarGrid = document.getElementById('calendar-grid');
    const countrySelect = document.getElementById('country-select');
    const prevYearBtn = document.getElementById('prev-year');
    const nextYearBtn = document.getElementById('next-year');
    const currentYearSpan = document.getElementById('current-year');
    const themeToggle = document.getElementById('theme-toggle');
    const body = document.body;

    const modal = document.getElementById('holiday-modal');
    const modalDate = document.getElementById('modal-date');
    const modalHolidayName = document.getElementById('modal-holiday-name');
    const closeHolidayModal = document.getElementById('close-holiday-modal');

    const noteModal = document.getElementById('note-modal');
    const noteModalDate = document.getElementById('note-modal-date');
    const noteText = document.getElementById('note-text');
    const saveNoteBtn = document.getElementById('save-note');
    const deleteNoteBtn = document.getElementById('delete-note');
    const closeNoteModal = document.getElementById('close-note-modal');
    const notesFab = document.getElementById('notes-fab');
    const toastContainer = document.getElementById('toast-container');
    const viewToggleBtn = document.getElementById('view-toggle');

    let currentYear = new Date().getFullYear();
    let holidaysData = {};
    let longWeekendHolidays = new Set();
    let notes = JSON.parse(localStorage.getItem('calendarNotes') || '{}');
    let activeNoteDate = null;
    let viewMode = localStorage.getItem('viewMode') || 'full';



    const monthNames = [
        "January", "February", "March", "April", "May", "June",
        "July", "August", "September", "October", "November", "December"
    ];
    const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

    // Initialize
    currentYearSpan.textContent = currentYear;
    loadTheme();
    fetchHolidaysAndRender();

    // Event Listeners
    countrySelect.addEventListener('change', fetchHolidaysAndRender);

    prevYearBtn.addEventListener('click', () => {
        currentYear--;
        currentYearSpan.textContent = currentYear;
        fetchHolidaysAndRender();
    });

    nextYearBtn.addEventListener('click', () => {
        currentYear++;
        currentYearSpan.textContent = currentYear;
        fetchHolidaysAndRender();
    });

    themeToggle.addEventListener('click', () => {
        body.classList.toggle('dark-mode');
        body.classList.toggle('light-mode');
        const isDark = body.classList.contains('dark-mode');
        localStorage.setItem('theme', isDark ? 'dark' : 'light');
        themeToggle.querySelector('.icon').textContent = isDark ? '☀️' : '🌙';
    });

    notesFab.addEventListener('click', () => {
        const today = new Date().toISOString().split('T')[0];
        openNoteModal(today);
    });

    viewToggleBtn.addEventListener('click', () => {
        viewMode = (viewMode === 'full') ? 'single' : 'full';
        localStorage.setItem('viewMode', viewMode);
        updateViewMode();
    });

    saveNoteBtn.addEventListener('click', () => {
        if (activeNoteDate) {
            const text = noteText.value.trim();
            if (text) {
                notes[activeNoteDate] = text;
                localStorage.setItem('calendarNotes', JSON.stringify(notes));
                showToast("Note saved!");
                noteModal.style.display = "none";
                renderCalendar();
            }
        }
    });

    deleteNoteBtn.addEventListener('click', () => {
        if (activeNoteDate && notes[activeNoteDate]) {
            delete notes[activeNoteDate];
            localStorage.setItem('calendarNotes', JSON.stringify(notes));
            showToast("Note deleted");
            noteModal.style.display = "none";
            renderCalendar();
        }
    });

    closeHolidayModal.onclick = () => modal.style.display = "none";
    closeNoteModal.onclick = () => noteModal.style.display = "none";

    window.onclick = (event) => {
        if (event.target == modal) modal.style.display = "none";
    };

    // Functions
    async function fetchHolidaysAndRender() {
        const country = countrySelect.value;
        try {
            const response = await fetch(`/api/holidays?country=${country}&year=${currentYear}`);
            holidaysData = await response.json();
            identifyLongWeekends();

            renderCalendar();
            checkTodayReminders();
        } catch (error) {
            console.error('Error fetching holidays:', error);
            renderCalendar(); // Render anyway, without holidays
        }
    }



    function checkTodayReminders() {
        const todayStr = new Date().toISOString().split('T')[0];
        if (notes[todayStr]) {
            showToast(`📌 Reminder: ${notes[todayStr]}`, 10000);
        }
    }

    function renderCalendar() {
        calendarGrid.innerHTML = '';
        for (let month = 0; month < 12; month++) {
            renderMonth(month);
        }
        updateViewMode(); // Call AFTER rendering months

    }

    function updateViewMode() {
        if (viewMode === 'single') {
            calendarGrid.classList.add('single-view');
            viewToggleBtn.classList.add('active');
        } else {
            calendarGrid.classList.remove('single-view');
            viewToggleBtn.classList.remove('active');
        }

        // After DOM update, ensure active month is tagged
        const today = new Date();
        const currentMonthIdx = today.getMonth();
        const isCurrentYear = currentYear === today.getFullYear();

        const months = calendarGrid.querySelectorAll('.month');
        let activeMonthIndex = 0;

        months.forEach((m, idx) => {
            // Default to today's month if in current year, otherwise show January (or keep current if possible)
            // For now, let's stick to today's month if looking at current year, else idx 0
            const activeIdx = isCurrentYear ? currentMonthIdx : 0;

            if (idx === activeIdx) {
                m.classList.add('active-month');
                activeMonthIndex = idx;
            } else {
                m.classList.remove('active-month');
            }
        });

        // Pass the active month to sidebar if in single view

    }


    function identifyLongWeekends() {
        longWeekendHolidays.clear();
        const holidays = Object.keys(holidaysData);

        const isOffDay = (d) => {
            const dayOfWeek = d.getDay();
            // Create local date string YYYY-MM-DD
            const year = d.getFullYear();
            const month = String(d.getMonth() + 1).padStart(2, '0');
            const day = String(d.getDate()).padStart(2, '0');
            const dStr = `${year}-${month}-${day}`;
            return dayOfWeek === 0 || dayOfWeek === 6 || holidaysData[dStr];
        };

        holidays.forEach(dateStr => {
            // Check cluster size
            let clusterSize = 1; // Start with the holiday itself
            const seedDate = new Date(dateStr);

            // Check backwards
            let curr = new Date(seedDate);
            curr.setDate(curr.getDate() - 1);
            while (isOffDay(curr)) {
                clusterSize++;
                curr.setDate(curr.getDate() - 1);
            }

            // Check forwards
            curr = new Date(seedDate);
            curr.setDate(curr.getDate() + 1);
            while (isOffDay(curr)) {
                clusterSize++;
                curr.setDate(curr.getDate() + 1);
            }

            if (clusterSize >= 3) {
                longWeekendHolidays.add(dateStr);
            }
        });
    }

    function renderMonth(month) {
        const monthDiv = document.createElement('div');
        monthDiv.className = 'month';

        const today = new Date();
        const isCurrentMonth = today.getFullYear() === currentYear && today.getMonth() === month;
        if (isCurrentMonth) {
            monthDiv.classList.add('active-month');
        }

        const monthTitle = document.createElement('div');
        monthTitle.className = 'month-name';
        monthTitle.textContent = monthNames[month];
        monthDiv.appendChild(monthTitle);

        const daysHeader = document.createElement('div');
        daysHeader.className = 'days-header';
        dayNames.forEach(head => {
            const dayHead = document.createElement('div');
            dayHead.textContent = head;
            daysHeader.appendChild(dayHead);
        });
        monthDiv.appendChild(daysHeader);

        const daysGrid = document.createElement('div');
        daysGrid.className = 'days-grid';

        const firstDay = new Date(currentYear, month, 1).getDay();
        const daysInMonth = new Date(currentYear, month + 1, 0).getDate();

        // Empty cells for alignment
        for (let i = 0; i < firstDay; i++) {
            const emptyDay = document.createElement('div');
            emptyDay.className = 'day empty';
            daysGrid.appendChild(emptyDay);
        }

        // Days of the month
        for (let day = 1; day <= daysInMonth; day++) {
            const dayDiv = document.createElement('div');
            dayDiv.className = 'day';
            dayDiv.textContent = day;

            const dateStr = `${currentYear}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            const dateObj = new Date(currentYear, month, day);

            // Set text: Holiday Title or Date Number
            const isSunday = dateObj.getDay() === 0;
            const holidayTitle = holidaysData[dateStr];

            if (holidayTitle && !isSunday) {
                dayDiv.textContent = holidayTitle;
                dayDiv.classList.add('holiday-label');
            } else {
                dayDiv.textContent = day;
            }

            if (holidaysData[dateStr]) {
                if (longWeekendHolidays.has(dateStr)) {
                    dayDiv.classList.add('long-weekend');
                }
            }

            // Check if today
            const now = new Date();
            const isToday = now.getFullYear() === currentYear &&
                now.getMonth() === month &&
                now.getDate() === day;
            if (isToday) {
                dayDiv.classList.add('today');
            }

            if (dateObj.getDay() === 0) {
                dayDiv.classList.add('sunday');
            }

            if (holidaysData[dateStr]) {
                dayDiv.classList.add('holiday');
                dayDiv.title = holidaysData[dateStr];
                dayDiv.addEventListener('click', (e) => {
                    e.stopPropagation();
                    showHolidayInfo(dateStr, holidaysData[dateStr]);
                });
            }

            if (notes[dateStr]) {
                dayDiv.classList.add('has-note');
                const iconSpan = document.createElement('span');
                iconSpan.className = 'day-icon';
                iconSpan.textContent = getIconForNote(notes[dateStr]);
                dayDiv.appendChild(iconSpan);
            }

            dayDiv.addEventListener('click', () => {
                openNoteModal(dateStr);
            });

            daysGrid.appendChild(dayDiv);
        }

        monthDiv.appendChild(daysGrid);
        calendarGrid.appendChild(monthDiv);
    }

    function showHolidayInfo(dateStr, name) {
        const dateObj = new Date(dateStr);
        const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        modalDate.textContent = dateObj.toLocaleDateString(undefined, options);
        modalHolidayName.textContent = name;
        modal.style.display = "block";
    }

    function loadTheme() {
        const savedTheme = localStorage.getItem('theme');
        if (savedTheme === 'dark') {
            body.classList.remove('light-mode');
            body.classList.add('dark-mode');
            themeToggle.querySelector('.icon').textContent = '☀️';
        } else {
            body.classList.remove('dark-mode');
            body.classList.add('light-mode');
            themeToggle.querySelector('.icon').textContent = '🌙';
        }
    }

    function openNoteModal(dateStr) {
        activeNoteDate = dateStr;
        const dateObj = new Date(dateStr);
        const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        noteModalDate.textContent = dateObj.toLocaleDateString(undefined, options);
        noteText.value = notes[dateStr] || '';
        noteModal.style.display = "block";
    }

    function showToast(message, duration = 3000) {
        const toast = document.createElement('div');
        toast.className = 'toast';
        toast.textContent = message;
        toastContainer.appendChild(toast);
        setTimeout(() => {
            toast.remove();
        }, duration + 400); // Account for fadeout
    }

    function getIconForNote(text) {
        const lower = text.toLowerCase();
        if (lower.includes('birthday') || lower.includes('bday')) return '🎂';
        if (lower.includes('party') || lower.includes('celebration')) return '🎉';
        if (lower.includes('meeting') || lower.includes('work') || lower.includes('call')) return '💼';
        if (lower.includes('gym') || lower.includes('workout') || lower.includes('exercise')) return '🏋️';
        if (lower.includes('travel') || lower.includes('flight') || lower.includes('trip')) return '✈️';
        if (lower.includes('love') || lower.includes('anniversary') || lower.includes('heart')) return '❤️';
        if (lower.includes('doctor') || lower.includes('hospital') || lower.includes('med')) return '🏥';
        if (lower.includes('shopping') || lower.includes('buy')) return '🛒';
        return '📌';
    }

});
