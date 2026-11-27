(() => {
    'use strict';

    const STORAGE_KEY = 'project-milestone-submission';
    const elements = {
        form: document.getElementById('submission-form'),
        studentName: document.getElementById('student-name'),
        projectName: document.getElementById('project-name'),
        projectUrl: document.getElementById('project-url'),
        submitButton: document.getElementById('submit-button'),
        editButton: document.getElementById('edit-submission-button'),
        message: document.getElementById('form-message'),
        badge: document.getElementById('submission-badge'),
        result: document.getElementById('submission-result'),
        submittedStudent: document.getElementById('submitted-student'),
        submittedProject: document.getElementById('submitted-project'),
        submittedLink: document.getElementById('submitted-link'),
        submittedTime: document.getElementById('submitted-time'),
        urlFeedback: document.getElementById('project-url-feedback'),
        studentFeedback: document.getElementById('student-name-feedback'),
        projectFeedback: document.getElementById('project-name-feedback'),
        progressItem: document.getElementById('progress-report-item'),
        progressBadge: document.getElementById('progress-report-badge'),
        progressPending: document.getElementById('progress-report-pending'),
        progressSubmission: document.getElementById('progress-report-submission'),
        progressLink: document.getElementById('progress-report-link'),
        progressTime: document.getElementById('progress-report-time'),
        statTotal: document.getElementById('stat-total'),
        statSubmitted: document.getElementById('stat-submitted'),
        statPending: document.getElementById('stat-pending'),
        statOverdue: document.getElementById('stat-overdue'),
    };

    const missingElements = Object.entries(elements)
        .filter(([, element]) => !element)
        .map(([name]) => name);

    if (missingElements.length > 0) {
        console.error(`[submission.js] Thiếu phần tử HTML: ${missingElements.join(', ')}.`);
        return;
    }

    let isSubmitting = false;
    let hasSubmission = false;

    function showMessage(message, type) {
        elements.message.textContent = message;
        elements.message.className = `submission-alert is-${type}`;
        elements.message.hidden = !message;
    }

    function validateProjectUrl(value) {
        if (!value) {
            return { valid: false, message: 'Vui lòng nhập URL dự án.' };
        }

        if (/\s/.test(value)) {
            return { valid: false, message: 'URL không được chứa khoảng trắng.' };
        }

        if (!/^https?:\/\//i.test(value)) {
            return { valid: false, message: 'URL phải bắt đầu bằng http:// hoặc https://.' };
        }

        try {
            const parsedUrl = new URL(value);
            if (
                (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') ||
                !parsedUrl.hostname
            ) {
                return { valid: false, message: 'URL không đúng định dạng. Ví dụ: https://example.com.' };
            }
            return { valid: true, url: parsedUrl.href, message: 'URL hợp lệ.' };
        } catch {
            return { valid: false, message: 'URL không đúng định dạng. Ví dụ: https://example.com.' };
        }
    }

    function setFieldValidity(input, feedback, isValid, message) {
        input.classList.toggle('is-valid', isValid);
        input.classList.toggle('is-invalid', !isValid);
        input.setAttribute('aria-invalid', String(!isValid));
        feedback.textContent = message;
        feedback.classList.toggle('form-error', !isValid);
        feedback.classList.toggle('form-success', isValid && Boolean(message));
    }

    function setBadge(badge, status, label) {
        badge.classList.remove('badge--submitted', 'badge--pending', 'badge--overdue', 'badge--urgent');
        badge.classList.add(status === 'submitted' ? 'badge--submitted' : 'badge--pending');
        badge.textContent = label;
    }

    function formatSubmissionTime(value) {
        const date = new Date(value);
        if (Number.isNaN(date.getTime())) {
            return 'Không xác định';
        }
        return new Intl.DateTimeFormat('vi-VN', {
            timeZone: 'Asia/Ho_Chi_Minh',
            dateStyle: 'medium',
            timeStyle: 'short',
        }).format(date);
    }

    function updateOverview() {
        const milestones = Array.from(document.querySelectorAll('.timeline-item'));
        const counts = milestones.reduce((result, milestone) => {
            const status = milestone.dataset.status;
            if (status in result) {
                result[status] += 1;
            }
            return result;
        }, { submitted: 0, pending: 0, overdue: 0 });

        elements.statTotal.textContent = String(milestones.length);
        elements.statSubmitted.textContent = String(counts.submitted);
        elements.statPending.textContent = String(counts.pending);
        elements.statOverdue.textContent = String(counts.overdue);
    }

    function renderProgressReport(submission) {
        elements.progressItem.dataset.status = 'submitted';
        elements.progressItem.classList.remove('timeline-item--pending', 'timeline-item--overdue');
        elements.progressItem.classList.add('timeline-item--submitted');
        setBadge(elements.progressBadge, 'submitted', 'Đã nộp');

        elements.progressPending.hidden = true;
        elements.progressSubmission.hidden = false;
        elements.progressLink.href = submission.projectLink;
        elements.progressLink.textContent = submission.projectLink;
        elements.progressTime.textContent = `Nộp lúc ${formatSubmissionTime(submission.submittedAt)}`;
        updateOverview();
    }

    function renderSubmission(submission) {
        hasSubmission = true;
        elements.studentName.value = submission.studentName;
        elements.projectName.value = submission.projectName;
        elements.projectUrl.value = submission.projectLink;
        elements.submittedStudent.textContent = submission.studentName;
        elements.submittedProject.textContent = submission.projectName;
        elements.submittedLink.href = submission.projectLink;
        elements.submittedLink.textContent = submission.projectLink;
        elements.submittedTime.dateTime = submission.submittedAt;
        elements.submittedTime.textContent = formatSubmissionTime(submission.submittedAt);
        elements.result.hidden = false;
        elements.editButton.hidden = false;
        elements.submitButton.textContent = 'Lưu cập nhật';
        [elements.studentName, elements.projectName, elements.projectUrl].forEach((input) => {
            input.readOnly = true;
        });
        setBadge(elements.badge, 'submitted', 'Đã nộp');
        renderProgressReport(submission);
    }

    function saveSubmission(submission) {
        try {
            window.localStorage.setItem(STORAGE_KEY, JSON.stringify(submission));
        } catch (error) {
            console.error('[submission.js] Không thể lưu thông tin trong localStorage.', error);
            throw new Error('Không thể lưu dữ liệu trên trình duyệt này. Vui lòng kiểm tra cài đặt lưu trữ.');
        }
    }

    function restoreSubmission() {
        let storedValue;
        try {
            storedValue = window.localStorage.getItem(STORAGE_KEY);
        } catch (error) {
            console.error('[submission.js] Không thể đọc localStorage.', error);
            showMessage('Không thể truy cập dữ liệu đã lưu trên trình duyệt này.', 'error');
            return;
        }

        if (!storedValue) {
            return;
        }

        try {
            const submission = JSON.parse(storedValue);
            const isValid =
                submission &&
                typeof submission.studentName === 'string' &&
                submission.studentName.trim() &&
                typeof submission.projectName === 'string' &&
                submission.projectName.trim() &&
                typeof submission.projectLink === 'string' &&
                validateProjectUrl(submission.projectLink).valid &&
                !Number.isNaN(new Date(submission.submittedAt).getTime());

            if (!isValid) {
                throw new Error('Dữ liệu đã lưu không đúng định dạng.');
            }

            renderSubmission(submission);
        } catch (error) {
            console.error('[submission.js] Không thể khôi phục thông tin nộp bài.', error);
            showMessage('Không thể khôi phục dữ liệu nộp bài đã lưu. Bạn có thể gửi lại biểu mẫu.', 'error');
        }
    }

    function setLoading(isLoading) {
        isSubmitting = isLoading;
        elements.form.classList.toggle('is-submitting', isLoading);
        elements.form.setAttribute('aria-busy', String(isLoading));
        elements.submitButton.disabled = isLoading;
        elements.submitButton.textContent = isLoading
            ? 'Đang lưu...'
            : hasSubmission
                ? 'Lưu cập nhật'
                : 'Nộp dự án';
        [elements.studentName, elements.projectName, elements.projectUrl].forEach((input) => {
            input.readOnly = isLoading || (hasSubmission && !elements.editButton.hidden);
        });
        setBadge(elements.badge, hasSubmission ? 'submitted' : 'pending', isLoading ? 'Đang lưu...' : hasSubmission ? 'Đã nộp' : 'Chưa nộp');
    }

    async function submitMockSubmission(submission) {
        await new Promise((resolve) => window.setTimeout(resolve, 700));
        return {
            ...submission,
            submittedAt: new Date().toISOString(),
        };
    }

    elements.projectUrl.addEventListener('input', () => {
        const result = validateProjectUrl(elements.projectUrl.value);
        const isEmpty = elements.projectUrl.value.length === 0;
        if (isEmpty) {
            elements.projectUrl.classList.remove('is-valid', 'is-invalid');
            elements.projectUrl.removeAttribute('aria-invalid');
            elements.urlFeedback.textContent = '';
            elements.urlFeedback.classList.remove('form-error', 'form-success');
            return;
        }
        setFieldValidity(elements.projectUrl, elements.urlFeedback, result.valid, result.message);
    });

    elements.form.addEventListener('submit', async (event) => {
        event.preventDefault();
        if (isSubmitting) {
            return;
        }

        const studentName = elements.studentName.value.trim();
        const projectName = elements.projectName.value.trim();
        const projectUrl = elements.projectUrl.value;
        const urlResult = validateProjectUrl(projectUrl);
        const studentValid = Boolean(studentName);
        const projectValid = Boolean(projectName);

        setFieldValidity(
            elements.studentName,
            elements.studentFeedback,
            studentValid,
            studentValid ? '' : 'Vui lòng nhập tên sinh viên.'
        );
        setFieldValidity(
            elements.projectName,
            elements.projectFeedback,
            projectValid,
            projectValid ? '' : 'Vui lòng nhập tên dự án.'
        );
        setFieldValidity(elements.projectUrl, elements.urlFeedback, urlResult.valid, urlResult.message);
        showMessage('', '');

        if (!studentValid || !projectValid || !urlResult.valid) {
            showMessage('Vui lòng kiểm tra và sửa các thông tin chưa hợp lệ.', 'error');
            const firstInvalid = [elements.studentName, elements.projectName, elements.projectUrl]
                .find((input) => input.getAttribute('aria-invalid') === 'true');
            firstInvalid.focus();
            return;
        }

        const submission = {
            studentName,
            projectName,
            projectLink: urlResult.url,
        };

        setLoading(true);
        try {
            const result = await submitMockSubmission(submission);
            saveSubmission(result);
            renderSubmission(result);
            showMessage('Đã lưu thông tin nộp bài trên trình duyệt này.', 'success');
        } catch (error) {
            console.error('[submission.js] Gửi mô phỏng thất bại.', error);
            showMessage(error.message || 'Không thể lưu bài nộp. Vui lòng thử lại.', 'error');
            if (hasSubmission) {
                setBadge(elements.badge, 'submitted', 'Đã nộp');
                elements.editButton.hidden = false;
            }
        } finally {
            setLoading(false);
            if (hasSubmission) {
                [elements.studentName, elements.projectName, elements.projectUrl].forEach((input) => {
                    input.readOnly = true;
                });
            }
        }
    });

    elements.editButton.addEventListener('click', () => {
        [elements.studentName, elements.projectName, elements.projectUrl].forEach((input) => {
            input.readOnly = false;
        });
        elements.editButton.hidden = true;
        elements.submitButton.textContent = 'Lưu cập nhật';
        elements.projectUrl.focus();
        showMessage('Chỉnh sửa thông tin rồi chọn “Lưu cập nhật” để lưu thay đổi.', 'info');
    });

    updateOverview();
    restoreSubmission();
})();
