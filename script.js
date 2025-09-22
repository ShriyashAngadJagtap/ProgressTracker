// Student Progress Dashboard JavaScript
class StudentDashboard {
    constructor() {
        this.subjects = JSON.parse(localStorage.getItem('subjects')) || [];
        this.students = JSON.parse(localStorage.getItem('students')) || [];
        this.chart = null;
        this.currentEditingSubject = null;
        this.currentEditingStudent = null;
        
        this.initializeElements();
        this.bindEvents();
        this.loadData();
        this.renderAll();
    }

    initializeElements() {
        // Modal elements
        this.addSubjectModal = document.getElementById('addSubjectModal');
        this.addStudentModal = document.getElementById('addStudentModal');
        this.editProgressModal = document.getElementById('editProgressModal');
        this.editStudentProgressModal = document.getElementById('editStudentProgressModal');
        
        // Buttons
        this.addSubjectBtn = document.getElementById('addSubjectBtn');
        this.addStudentBtn = document.getElementById('addStudentBtn');
        
        // Close buttons
        this.closeModal = document.getElementById('closeModal');
        this.closeStudentModal = document.getElementById('closeStudentModal');
        this.closeEditModal = document.getElementById('closeEditModal');
        this.closeStudentProgressModal = document.getElementById('closeStudentProgressModal');
        
        // Cancel buttons
        this.cancelBtn = document.getElementById('cancelBtn');
        this.cancelStudentBtn = document.getElementById('cancelStudentBtn');
        this.cancelEditBtn = document.getElementById('cancelEditBtn');
        this.cancelStudentEditBtn = document.getElementById('cancelStudentEditBtn');
        
        // Form elements
        this.addSubjectForm = document.getElementById('addSubjectForm');
        this.addStudentForm = document.getElementById('addStudentForm');
        this.editProgressForm = document.getElementById('editProgressForm');
        this.editStudentProgressForm = document.getElementById('editStudentProgressForm');
        this.progressSlider = document.getElementById('progressSlider');
        this.progressValue = document.getElementById('progressValue');
        
        // Display elements
        this.subjectsGrid = document.getElementById('subjectsGrid');
        this.studentsGrid = document.getElementById('studentsGrid');
        this.overallPercentage = document.getElementById('overallPercentage');
        this.overallProgressFill = document.getElementById('overallProgressFill');
        this.totalSubjects = document.getElementById('totalSubjects');
        this.completedSubjects = document.getElementById('completedSubjects');
        this.totalStudents = document.getElementById('totalStudents');
        this.editingStudentName = document.getElementById('editingStudentName');
        this.subjectsProgressGrid = document.getElementById('subjectsProgressGrid');
    }

    bindEvents() {
        // Modal events
        this.addSubjectBtn.addEventListener('click', () => this.openAddModal());
        this.addStudentBtn.addEventListener('click', () => this.openAddStudentModal());
        this.closeModal.addEventListener('click', () => this.closeAddModal());
        this.closeStudentModal.addEventListener('click', () => this.closeAddStudentModal());
        this.closeEditModal.addEventListener('click', () => this.closeEditModal());
        this.closeStudentProgressModal.addEventListener('click', () => this.closeStudentProgressModal());
        this.cancelBtn.addEventListener('click', () => this.closeAddModal());
        this.cancelStudentBtn.addEventListener('click', () => this.closeAddStudentModal());
        this.cancelEditBtn.addEventListener('click', () => this.closeEditModal());
        this.cancelStudentEditBtn.addEventListener('click', () => this.closeStudentProgressModal());
        
        // Form events
        this.addSubjectForm.addEventListener('submit', (e) => this.handleAddSubject(e));
        this.addStudentForm.addEventListener('submit', (e) => this.handleAddStudent(e));
        this.editProgressForm.addEventListener('submit', (e) => this.handleEditProgress(e));
        this.editStudentProgressForm.addEventListener('submit', (e) => this.handleEditStudentProgress(e));
        
        // Progress input sync
        this.progressSlider.addEventListener('input', (e) => {
            this.progressValue.value = e.target.value;
        });
        
        this.progressValue.addEventListener('input', (e) => {
            this.progressSlider.value = e.target.value;
        });
        
        // Close modal on backdrop click
        this.addSubjectModal.addEventListener('click', (e) => {
            if (e.target === this.addSubjectModal) this.closeAddModal();
        });
        
        this.addStudentModal.addEventListener('click', (e) => {
            if (e.target === this.addStudentModal) this.closeAddStudentModal();
        });
        
        this.editProgressModal.addEventListener('click', (e) => {
            if (e.target === this.editProgressModal) this.closeEditModal();
        });
        
        this.editStudentProgressModal.addEventListener('click', (e) => {
            if (e.target === this.editStudentProgressModal) this.closeStudentProgressModal();
        });
    }

    loadData() {
        // Initialize with default subjects if none exist
        if (this.subjects.length === 0) {
            this.subjects = [
                {
                    id: this.generateId(),
                    name: 'HTML/CSS',
                    icon: 'fab fa-html5',
                    color: 'orange',
                    progress: 0
                },
                {
                    id: this.generateId(),
                    name: 'JavaScript',
                    icon: 'fab fa-js-square',
                    color: 'orange',
                    progress: 0
                },
                {
                    id: this.generateId(),
                    name: 'React.js',
                    icon: 'fab fa-react',
                    color: 'blue',
                    progress: 0
                },
                {
                    id: this.generateId(),
                    name: 'Node.js',
                    icon: 'fab fa-node-js',
                    color: 'green',
                    progress: 0
                }
            ];
            this.saveData();
        }
    }

    saveData() {
        localStorage.setItem('subjects', JSON.stringify(this.subjects));
        localStorage.setItem('students', JSON.stringify(this.students));
    }

    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    sanitizeText(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    sanitizeIconClass(iconClass) {
        // Strict whitelist of allowed Font Awesome classes
        const allowedIcons = [
            'fas fa-code', 'fas fa-database', 'fas fa-server', 'fas fa-cog',
            'fab fa-html5', 'fab fa-css3', 'fab fa-js-square', 'fab fa-react',
            'fab fa-node-js', 'fab fa-python', 'fab fa-java', 'fab fa-php',
            'fas fa-mobile-alt', 'fas fa-desktop', 'fas fa-globe', 'fas fa-chart-bar',
            'fas fa-book', 'fas fa-graduation-cap', 'fas fa-tools', 'fas fa-puzzle-piece'
        ];
        const cleaned = iconClass.trim().replace(/[^a-zA-Z0-9\s\-]/g, '');
        return allowedIcons.includes(cleaned) ? cleaned : 'fas fa-code';
    }

    sanitizeColor(color) {
        const allowedColors = ['blue', 'green', 'purple', 'orange', 'red', 'teal', 'yellow'];
        return allowedColors.includes(color) ? color : 'blue';
    }

    renderAll() {
        this.renderSubjects();
        this.renderStudents();
        this.renderStats();
        this.renderChart();
    }

    renderSubjects() {
        if (this.subjects.length === 0) {
            this.subjectsGrid.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-book-open"></i>
                    <h3>No Subjects Added Yet</h3>
                    <p>Start by adding your first subject to track progress</p>
                    <button class="btn btn-primary" onclick="dashboard.openAddModal()">
                        <i class="fas fa-plus"></i> Add Your First Subject
                    </button>
                </div>
            `;
            return;
        }

        this.subjectsGrid.innerHTML = this.subjects.map(subject => {
            const sanitizedName = this.sanitizeText(subject.name);
            const sanitizedIcon = this.sanitizeIconClass(subject.icon);
            const sanitizedColor = this.sanitizeColor(subject.color);
            
            // Calculate average progress for this subject across all students
            const avgProgress = this.students.length > 0 ? 
                Math.round(this.students.reduce((acc, student) => acc + (student.progress[subject.id] || 0), 0) / this.students.length) : 0;
            
            return `
            <div class="subject-card ${sanitizedColor} fade-in">
                <div class="subject-header">
                    <div class="subject-info">
                        <i class="subject-icon ${sanitizedIcon}"></i>
                        <span class="subject-name">${sanitizedName}</span>
                    </div>
                    <div class="subject-actions">
                        <button class="action-btn" onclick="dashboard.deleteSubject('${subject.id}')" title="Delete Subject">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
                <div class="subject-progress">
                    <div class="progress-info">
                        <span class="progress-percentage">${avgProgress}%</span>
                        <span class="progress-status ${this.getProgressStatus(avgProgress)}">Class Average</span>
                    </div>
                    <div class="progress-bar-container">
                        <div class="progress-bar">
                            <div class="progress-fill" style="width: ${avgProgress}%"></div>
                        </div>
                    </div>
                </div>
            </div>
        `;
        }).join('');
    }

    renderStudents() {
        if (this.students.length === 0) {
            this.studentsGrid.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-users"></i>
                    <h3>No Students Added Yet</h3>
                    <p>Start by adding your first student to track their progress</p>
                    <button class="btn btn-primary" onclick="dashboard.openAddStudentModal()">
                        <i class="fas fa-user-plus"></i> Add Your First Student
                    </button>
                </div>
            `;
            return;
        }

        this.studentsGrid.innerHTML = this.students.map(student => {
            const sanitizedName = this.sanitizeText(student.name);
            const sanitizedEmail = this.sanitizeText(student.email || '');
            
            // Calculate overall progress for this student
            let totalProgress = 0;
            let subjectCount = 0;
            
            const miniSubjects = this.subjects.map(subject => {
                const progress = student.progress[subject.id] || 0;
                totalProgress += progress;
                subjectCount++;
                
                return {
                    name: subject.name.substring(0, 8),
                    progress: progress,
                    icon: subject.icon
                };
            });

            const overallProgress = subjectCount > 0 ? Math.round(totalProgress / subjectCount) : 0;

            return `
            <div class="student-card fade-in">
                <div class="student-header">
                    <div class="student-info">
                        <div class="student-name">${sanitizedName}</div>
                        ${sanitizedEmail ? `<div class="student-email">${sanitizedEmail}</div>` : ''}
                    </div>
                    <div class="student-actions">
                        <button class="action-btn" onclick="dashboard.editStudentProgress('${student.id}')" title="Edit Progress">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="action-btn" onclick="dashboard.deleteStudent('${student.id}')" title="Delete Student">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
                <div class="student-progress-summary">
                    <div class="student-overall-progress">
                        <span class="student-percentage">${overallProgress}%</span>
                        <span class="progress-status ${this.getProgressStatus(overallProgress)}">${this.getProgressLabel(overallProgress)}</span>
                    </div>
                    <div class="progress-bar-container">
                        <div class="progress-bar">
                            <div class="progress-fill" style="width: ${overallProgress}%"></div>
                        </div>
                    </div>
                    <div class="subjects-mini-grid">
                        ${miniSubjects.map(subject => `
                            <div class="mini-subject">
                                <div class="mini-subject-name">${this.sanitizeText(subject.name)}</div>
                                <div class="mini-subject-progress">${subject.progress}%</div>
                            </div>
                        `).join('')}
                    </div>
                </div>
            </div>
            `;
        }).join('');
    }

    renderStats() {
        const totalSubjects = this.subjects.length;
        const totalStudents = this.students.length;
        
        // Calculate overall progress across all students
        let totalProgress = 0;
        let totalEntries = 0;
        
        this.students.forEach(student => {
            this.subjects.forEach(subject => {
                const progress = student.progress[subject.id] || 0;
                totalProgress += progress;
                totalEntries++;
            });
        });
        
        const overallProgress = totalEntries > 0 ? Math.round(totalProgress / totalEntries) : 0;
        
        // Count completed subjects (average progress >= 100)
        let completedCount = 0;
        this.subjects.forEach(subject => {
            const subjectProgress = this.students.length > 0 ? 
                this.students.reduce((acc, student) => acc + (student.progress[subject.id] || 0), 0) / this.students.length : 0;
            if (subjectProgress >= 100) completedCount++;
        });

        this.totalSubjects.textContent = totalSubjects;
        this.totalStudents.textContent = totalStudents;
        this.completedSubjects.textContent = completedCount;
        this.overallPercentage.textContent = `${overallProgress}%`;
        this.overallProgressFill.style.width = `${overallProgress}%`;
    }

    renderChart() {
        const ctx = document.getElementById('progressChart').getContext('2d');
        
        // Check if Chart.js is loaded
        if (typeof Chart === 'undefined') {
            console.warn('Chart.js library not loaded yet, skipping chart render');
            return;
        }
        
        if (this.chart) {
            this.chart.destroy();
        }

        if (this.subjects.length === 0) {
            ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
            return;
        }

        const colors = {
            blue: '#3b82f6',
            green: '#10b981',
            purple: '#8b5cf6',
            orange: '#f59e0b',
            red: '#ef4444',
            teal: '#14b8a6',
            yellow: '#eab308'
        };

        // Calculate average progress for each subject across all students
        const chartData = this.subjects.map(subject => {
            if (this.students.length === 0) return 0;
            const totalProgress = this.students.reduce((acc, student) => 
                acc + (student.progress[subject.id] || 0), 0);
            return Math.round(totalProgress / this.students.length);
        });

        this.chart = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: this.subjects.map(s => s.name),
                datasets: [{
                    data: chartData,
                    backgroundColor: this.subjects.map(s => colors[s.color] || colors.blue),
                    borderWidth: 2,
                    borderColor: '#ffffff'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            padding: 20,
                            usePointStyle: true,
                            font: {
                                family: 'Inter',
                                size: 12
                            }
                        }
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                return `${context.label}: ${context.parsed}%`;
                            }
                        }
                    }
                },
                cutout: '60%',
                animation: {
                    animateRotate: true,
                    duration: 1000
                }
            }
        });
    }

    getProgressStatus(progress) {
        if (progress >= 100) return 'status-completed';
        if (progress > 0) return 'status-in-progress';
        return 'status-not-started';
    }

    getProgressLabel(progress) {
        if (progress >= 100) return 'Completed';
        if (progress > 0) return 'In Progress';
        return 'Not Started';
    }

    openAddModal() {
        this.addSubjectModal.classList.add('active');
        document.getElementById('subjectName').focus();
    }

    closeAddModal() {
        this.addSubjectModal.classList.remove('active');
        this.addSubjectForm.reset();
    }

    openAddStudentModal() {
        this.addStudentModal.classList.add('active');
        document.getElementById('studentName').focus();
    }

    closeAddStudentModal() {
        this.addStudentModal.classList.remove('active');
        this.addStudentForm.reset();
    }

    closeEditModal() {
        this.editProgressModal.classList.remove('active');
        this.currentEditingSubject = null;
        this.editProgressForm.reset();
    }

    closeStudentProgressModal() {
        this.editStudentProgressModal.classList.remove('active');
        this.currentEditingStudent = null;
        this.editStudentProgressForm.reset();
    }

    handleAddSubject(e) {
        e.preventDefault();
        
        const formData = new FormData(e.target);
        const subjectData = {
            id: this.generateId(),
            name: (formData.get('subjectName') || document.getElementById('subjectName').value).trim(),
            icon: this.sanitizeIconClass(formData.get('subjectIcon') || document.getElementById('subjectIcon').value),
            color: this.sanitizeColor(formData.get('subjectColor') || document.getElementById('subjectColor').value),
            progress: 0
        };

        // Validate input
        if (!subjectData.name.trim()) {
            this.showNotification('Please enter a subject name', 'error');
            return;
        }

        // Check for duplicate names
        if (this.subjects.some(s => s.name.toLowerCase() === subjectData.name.toLowerCase())) {
            this.showNotification('Subject with this name already exists', 'error');
            return;
        }

        this.subjects.push(subjectData);
        
        // Add this subject to all existing students with 0 progress
        this.students.forEach(student => {
            if (!student.progress[subjectData.id]) {
                student.progress[subjectData.id] = 0;
            }
        });
        
        this.saveData();
        this.renderAll();
        this.closeAddModal();
        this.showNotification(`${subjectData.name} added successfully!`, 'success');
    }

    editProgress(subjectId) {
        const subject = this.subjects.find(s => s.id === subjectId);
        if (!subject) return;

        this.currentEditingSubject = subjectId;
        this.progressSlider.value = subject.progress;
        this.progressValue.value = subject.progress;
        this.editProgressModal.classList.add('active');
        this.progressValue.focus();
    }

    handleEditProgress(e) {
        e.preventDefault();
        
        if (!this.currentEditingSubject) return;

        let newProgress = parseInt(this.progressValue.value) || 0;
        newProgress = Math.min(100, Math.max(0, newProgress));
        const subject = this.subjects.find(s => s.id === this.currentEditingSubject);
        
        if (subject) {
            const oldProgress = subject.progress;
            subject.progress = newProgress;
            this.saveData();
            this.renderAll();
            this.closeEditModal();
            
            this.showNotification(
                `${subject.name} progress updated from ${oldProgress}% to ${newProgress}%`, 
                'success'
            );
        }
    }

    handleAddStudent(e) {
        e.preventDefault();
        
        const formData = new FormData(e.target);
        const studentData = {
            id: this.generateId(),
            name: (formData.get('studentName') || document.getElementById('studentName').value).trim(),
            email: (formData.get('studentEmail') || document.getElementById('studentEmail').value).trim(),
            progress: {}
        };

        // Validate input
        if (!studentData.name.trim()) {
            this.showNotification('Please enter a student name', 'error');
            return;
        }

        // Check for duplicate names
        if (this.students.some(s => s.name.toLowerCase() === studentData.name.toLowerCase())) {
            this.showNotification('Student with this name already exists', 'error');
            return;
        }

        // Initialize progress for all subjects
        this.subjects.forEach(subject => {
            studentData.progress[subject.id] = 0;
        });

        this.students.push(studentData);
        this.saveData();
        this.renderAll();
        this.closeAddStudentModal();
        this.showNotification(`${studentData.name} added successfully!`, 'success');
    }

    editStudentProgress(studentId) {
        const student = this.students.find(s => s.id === studentId);
        if (!student) return;

        this.currentEditingStudent = studentId;
        this.editingStudentName.textContent = student.name;
        
        // Generate progress inputs for all subjects
        this.subjectsProgressGrid.innerHTML = this.subjects.map(subject => {
            const progress = student.progress[subject.id] || 0;
            const sanitizedName = this.sanitizeText(subject.name);
            const sanitizedIcon = this.sanitizeIconClass(subject.icon);
            
            return `
                <div class="subject-progress-item">
                    <div class="subject-progress-header">
                        <i class="subject-progress-icon ${sanitizedIcon}"></i>
                        <span class="subject-progress-name">${sanitizedName}</span>
                    </div>
                    <div class="subject-progress-input">
                        <input type="range" min="0" max="100" value="${progress}" 
                               id="progress-${subject.id}" 
                               oninput="document.getElementById('progress-num-${subject.id}').value = this.value">
                        <input type="number" min="0" max="100" value="${progress}" 
                               id="progress-num-${subject.id}"
                               oninput="document.getElementById('progress-${subject.id}').value = this.value">
                        <span>%</span>
                    </div>
                </div>
            `;
        }).join('');
        
        this.editStudentProgressModal.classList.add('active');
    }

    handleEditStudentProgress(e) {
        e.preventDefault();
        
        if (!this.currentEditingStudent) return;

        const student = this.students.find(s => s.id === this.currentEditingStudent);
        if (!student) return;

        // Update progress for all subjects
        this.subjects.forEach(subject => {
            const progressInput = document.getElementById(`progress-num-${subject.id}`);
            if (progressInput) {
                const newProgress = Math.min(100, Math.max(0, parseInt(progressInput.value) || 0));
                student.progress[subject.id] = newProgress;
            }
        });

        this.saveData();
        this.renderAll();
        this.closeStudentProgressModal();
        this.showNotification(`${student.name}'s progress updated successfully!`, 'success');
    }

    deleteStudent(studentId) {
        const student = this.students.find(s => s.id === studentId);
        if (!student) return;

        if (confirm(`Are you sure you want to delete "${student.name}"? This action cannot be undone.`)) {
            this.students = this.students.filter(s => s.id !== studentId);
            this.saveData();
            this.renderAll();
            this.showNotification(`${student.name} deleted successfully`, 'success');
        }
    }

    deleteSubject(subjectId) {
        const subject = this.subjects.find(s => s.id === subjectId);
        if (!subject) return;

        if (confirm(`Are you sure you want to delete "${subject.name}"? This action cannot be undone.`)) {
            this.subjects = this.subjects.filter(s => s.id !== subjectId);
            
            // Remove this subject from all students' progress
            this.students.forEach(student => {
                delete student.progress[subjectId];
            });
            
            this.saveData();
            this.renderAll();
            this.showNotification(`${subject.name} deleted successfully`, 'success');
        }
    }

    showNotification(message, type = 'info') {
        // Create notification element safely
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        
        const content = document.createElement('div');
        content.className = 'notification-content';
        
        const icon = document.createElement('i');
        const iconClass = type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle';
        icon.className = `fas fa-${iconClass}`;
        
        const span = document.createElement('span');
        span.textContent = message; // Safe text content, no HTML injection
        
        content.appendChild(icon);
        content.appendChild(span);
        notification.appendChild(content);

        // Add styles for notification
        const style = `
            .notification {
                position: fixed;
                top: 20px;
                right: 20px;
                padding: 1rem 1.5rem;
                border-radius: 0.5rem;
                box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1);
                z-index: 1001;
                animation: slideInRight 0.3s ease, slideOutRight 0.3s ease 2.7s forwards;
                max-width: 400px;
            }
            
            .notification-success {
                background: #10b981;
                color: white;
            }
            
            .notification-error {
                background: #ef4444;
                color: white;
            }
            
            .notification-info {
                background: #3b82f6;
                color: white;
            }
            
            .notification-content {
                display: flex;
                align-items: center;
                gap: 0.5rem;
            }
            
            @keyframes slideInRight {
                from {
                    transform: translateX(100%);
                    opacity: 0;
                }
                to {
                    transform: translateX(0);
                    opacity: 1;
                }
            }
            
            @keyframes slideOutRight {
                from {
                    transform: translateX(0);
                    opacity: 1;
                }
                to {
                    transform: translateX(100%);
                    opacity: 0;
                }
            }
        `;

        // Add styles to head if not already added
        if (!document.getElementById('notification-styles')) {
            const styleSheet = document.createElement('style');
            styleSheet.id = 'notification-styles';
            styleSheet.textContent = style;
            document.head.appendChild(styleSheet);
        }

        document.body.appendChild(notification);

        // Remove notification after animation
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 3000);
    }

    // Export data function
    exportData() {
        const data = {
            subjects: this.subjects,
            exportDate: new Date().toISOString(),
            version: '1.0'
        };
        
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `student-progress-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        this.showNotification('Data exported successfully!', 'success');
    }

    // Import data function
    importData(event) {
        const file = event.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const data = JSON.parse(e.target.result);
                if (data.subjects && Array.isArray(data.subjects)) {
                    // Validate and sanitize imported subjects
                    const validSubjects = data.subjects
                        .filter(s => s && typeof s.name === 'string' && s.name.trim())
                        .map(s => ({
                            id: this.generateId(),
                            name: this.sanitizeText(s.name.trim().substring(0, 50)), // Limit length
                            icon: this.sanitizeIconClass(s.icon || 'fas fa-code'),
                            color: this.sanitizeColor(s.color || 'blue'),
                            progress: Math.min(100, Math.max(0, parseInt(s.progress) || 0))
                        }));
                    
                    if (validSubjects.length > 0 && confirm('This will replace all current data. Continue?')) {
                        this.subjects = validSubjects;
                        this.saveData();
                        this.renderAll();
                        this.showNotification('Data imported successfully!', 'success');
                    } else {
                        this.showNotification('No valid subjects found in file', 'error');
                    }
                } else {
                    this.showNotification('Invalid file format', 'error');
                }
            } catch (error) {
                this.showNotification('Error reading file', 'error');
            }
        };
        reader.readAsText(file);
    }
}

// Initialize dashboard when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Wait for Chart.js to load if it's not ready yet
    const initDashboard = () => {
        if (typeof Chart !== 'undefined') {
            window.dashboard = new StudentDashboard();
        } else {
            // Retry after a short delay
            setTimeout(initDashboard, 100);
        }
    };
    
    initDashboard();
});

// Add keyboard shortcuts
document.addEventListener('keydown', (e) => {
    // Escape key to close modals
    if (e.key === 'Escape') {
        if (dashboard.addSubjectModal.classList.contains('active')) {
            dashboard.closeAddModal();
        }
        if (dashboard.editProgressModal.classList.contains('active')) {
            dashboard.closeEditModal();
        }
    }
    
    // Ctrl/Cmd + N to add new subject
    if ((e.ctrlKey || e.metaKey) && e.key === 'n') {
        e.preventDefault();
        dashboard.openAddModal();
    }
});