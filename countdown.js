(() => {
    'use strict';

    const section = document.getElementById('countdown');
    const daysElement = document.getElementById('countdown-days');
    const hoursElement = document.getElementById('countdown-hours');
    const minutesElement = document.getElementById('countdown-minutes');
    const secondsElement = document.getElementById('countdown-seconds');
    const deadlineLabel = document.getElementById('countdown-deadline-label');
    const reportDeadlineLabel = document.getElementById('progress-report-deadline');
    const statusElement = document.getElementById('countdown-status');
    const messageElement = document.getElementById('countdown-message');

    if (
        !section ||
        !daysElement ||
        !hoursElement ||
        !minutesElement ||
        !secondsElement ||
        !deadlineLabel ||
        !reportDeadlineLabel ||
        !statusElement ||
        !messageElement
    ) {
        console.error('[countdown.js] Thiếu một hoặc nhiều phần tử đếm ngược trong HTML.');
        return;
    }

    const instanceKey = '__projectMilestoneCountdown';
    if (window[instanceKey]) {
        return;
    }

    let timerId = null;
    const deadlineValue = section.dataset.deadline;
    const deadline = deadlineValue ? new Date(deadlineValue) : null;

    function setCountdownValues(days, hours, minutes, seconds) {
        daysElement.textContent = days;
        hoursElement.textContent = hours;
        minutesElement.textContent = minutes;
        secondsElement.textContent = seconds;
    }

    function pad(value) {
        return String(value).padStart(2, '0');
    }

    function showInvalidDeadline() {
        setCountdownValues('--', '--', '--', '--');
        statusElement.textContent = 'Chưa thiết lập hạn nộp';
        statusElement.classList.remove('is-urgent', 'is-expired');
        messageElement.textContent = 'Không thể đọc hạn nộp. Vui lòng kiểm tra data-deadline trong HTML.';
    }

    if (!deadline || Number.isNaN(deadline.getTime())) {
        showInvalidDeadline();
        return;
    }

    const formattedDeadline = new Intl.DateTimeFormat('vi-VN', {
        timeZone: 'Asia/Ho_Chi_Minh',
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hourCycle: 'h23',
    }).format(deadline);
    deadlineLabel.dateTime = deadline.toISOString();
    deadlineLabel.textContent = `${formattedDeadline} (giờ Việt Nam)`;
    reportDeadlineLabel.dateTime = deadline.toISOString();
    reportDeadlineLabel.textContent = formattedDeadline;

    function updateCountdown() {
        const remainingMilliseconds = deadline.getTime() - Date.now();

        if (remainingMilliseconds <= 0) {
            setCountdownValues('00', '00', '00', '00');
            statusElement.textContent = 'Đã quá hạn';
            statusElement.classList.remove('is-urgent');
            statusElement.classList.add('is-expired');
            messageElement.textContent = 'Đã đến hạn nộp báo cáo Progress Report.';

            if (timerId !== null) {
                window.clearInterval(timerId);
                timerId = null;
            }
            return;
        }

        const totalSeconds = Math.floor(remainingMilliseconds / 1000);
        const days = Math.floor(totalSeconds / 86400);
        const hours = Math.floor((totalSeconds % 86400) / 3600);
        const minutes = Math.floor((totalSeconds % 3600) / 60);
        const seconds = totalSeconds % 60;

        setCountdownValues(pad(days), pad(hours), pad(minutes), pad(seconds));
        statusElement.textContent = 'Đang đếm ngược';
        statusElement.classList.remove('is-expired');
        statusElement.classList.toggle('is-urgent', remainingMilliseconds <= 3 * 86400000);
        messageElement.textContent = '';
    }

    window[instanceKey] = true;
    updateCountdown();

    if (deadline.getTime() > Date.now()) {
        timerId = window.setInterval(updateCountdown, 1000);
    }
})();
