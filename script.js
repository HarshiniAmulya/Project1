// Function to handle Registration (uses backend)
async function registerUser(email, password, role) {
    try {
        const res = await fetch('/api/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password, role })
        });
        const data = await res.json();
        if (res.ok) {
            alert('Registration Successful! Please Login.');
        } else {
            alert('Registration failed: ' + (data.error || JSON.stringify(data)));
        }
    } catch (err) {
        alert('Error: ' + err.message);
    }
}

// Selected role for registration / UI
let selectedRole = 'Student';

// Called from index.html role buttons
function setRole(role) {
    selectedRole = role;
    const title = document.getElementById('form-title');
    if (title) title.innerText = role + ' Login';
}

// Simple toggle to register a new user (uses prompt for minimal UI)
function toggleForm() {
    // show registration modal
    const modal = document.getElementById('registerModal');
    if (modal) modal.style.display = 'flex';
}

function hideRegisterModal() {
    const modal = document.getElementById('registerModal');
    if (modal) modal.style.display = 'none';
}

function submitRegistration() {
    const email = document.getElementById('regEmail').value;
    const password = document.getElementById('regPassword').value;
    const role = document.getElementById('regRole').value || selectedRole;
    if (!email || !password) return alert('Please enter email and password');
    registerUser(email, password, role).then(() => hideRegisterModal()).catch(()=>{});
}

// Function to handle Login
document.getElementById('loginForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('identifier').value;
    const pass = document.getElementById('password') ? document.getElementById('password').value : document.querySelector('input[type="password"]').value;

    try {
        const res = await fetch('/api/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password: pass })
        });
        const data = await res.json();
        if (!res.ok) return alert('Login failed: ' + (data.error || JSON.stringify(data)));

        const user = data.user;
        // save token for subsequent calls
        if (data.token) localStorage.setItem('authToken', data.token);
        localStorage.setItem('currentUser', JSON.stringify(user));
        if (user.role === 'Student') window.location.href = 'student_dashboard.html';
        else if (user.role === 'Teacher') window.location.href = 'teacher_dashboard.html';
        else if (user.role === 'Parent') window.location.href = 'parent_dashboard.html';
    } catch (err) {
        alert('Error: ' + err.message);
    }
});

//AI COPILOT//
async function startAISummary() {
    const fileInput = document.getElementById('fileInput');
    const output = document.getElementById('ai-output');

    if (fileInput.files.length === 0) {
        alert("Please upload a file first!");
        return;
    }

    // 1. Show a loading state
    output.innerHTML = "<p><em>AI is analyzing your VTU notes... please wait...</em></p>";

    // 2. Simulate File Reading
    const fileName = fileInput.files[0].name;

    // 3. Simulated AI Logic (In a real app, you'd send text to Gemini/GPT here)
    setTimeout(() => {
        output.innerHTML = `
            <h4>Analysis Complete for: ${fileName}</h4>
            <p><strong>Summary:</strong> This document covers Module 3 of the VTU Syllabus, focusing on Database Management Systems.</p>
            <p><strong>🔥 High-Priority Topics (Based on VTU PYQs):</strong></p>
            <ul>
                <li>Normalization (1NF, 2NF, 3NF) - 10 Marks</li>
                <li>ER-Diagram to Table Conversion - 8 Marks</li>
                <li>SQL Join Queries - 6 Marks</li>
            </ul>
            <p><strong>Study Tip:</strong> Focus on the 2022 Scheme repeated questions found in this file.</p>
        `;
    }, 2000); // 2-second delay to simulate "thinking"
}

//UPDATE AI LOGIC//
// Initialize PDF.js
const pdfjsLib = window['pdfjs-dist/build/pdf'];
pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/2.16.105/pdf.worker.min.js';

async function startAISummary() {
    const fileInput = document.getElementById('fileInput');
    const output = document.getElementById('ai-output');
    const file = fileInput.files[0];

    if (!file) {
        alert("Please upload a VTU notes PDF!");
        return;
    }
    output.innerHTML = "<p><em>Reading PDF and extracting text...</em></p>";

    const reader = new FileReader();
    reader.onload = async function() {
        const typedarray = new Uint8Array(this.result);
        const pdf = await pdfjsLib.getDocument(typedarray).promise;
        let fullText = "";

        // Loop through every page to get text
        for (let i = 1; i <= pdf.numPages; i++) {
            const page = await pdf.getPage(i);
            const textContent = await page.getTextContent();
            fullText += textContent.items.map(item => item.str).join(" ");
        }

        // Now we have the text! Let's simulate sending it to an AI
        generateAISummary(fullText);
    };
    reader.readAsArrayBuffer(file);
}

function generateAISummary(extractedText) {
    const output = document.getElementById('ai-output');
    output.innerHTML = "<p><em>Analyzing content for VTU exam patterns...</em></p>";

    // Simulate AI Processing
    setTimeout(() => {
        output.innerHTML = `
            <h4>AI Insights for your Notes</h4>
            <div style="background: #e8f4fd; padding: 10px; border-radius: 5px;">
                <strong>Word Count:</strong> ${extractedText.split(' ').length} words analyzed.
            </div>
            <p><strong>Exam Predictions:</strong> Based on the frequency of terms in your notes, focus on the 5-mark theory questions regarding this module.</p>
        `;
    }, 1500);
}

//EARLY ALERT//

function checkAttendanceAlert(percentage) {
    const threshold = 85; // VTU standard
    if (percentage < threshold) {
        return `<span style="color: red; font-weight: bold;">⚠️ Low Attendance: ${percentage}%</span>`;
    }
    return `<span style="color: green;">${percentage}%</span>`;
}


//calculates how much time to spend on each subject and generates a 7-day //

function generateStudyPlan() {
    const subjectsInput = document.getElementById('subjects').value;
    const days = document.getElementById('daysLeft').value;
    const output = document.getElementById('plan-output');

    if (!subjectsInput || !days) {
        alert("Please enter both subjects and days remaining.");
        return;
    }

    const subjectList = subjectsInput.split(',');
    let tableHTML = `
        <h4>Your AI-Generated Schedule (${days} Days)</h4>
        <table border="1" style="width:100%; border-collapse: collapse; margin-top:10px;">
            <tr style="background:#2980b9; color:white;">
                <th>Day</th>
                <th>Morning (3 hrs)</th>
                <th>Afternoon (3 hrs)</th>
                <th>Evening (2 hrs)</th>
            </tr>
    `;

    // Simple logic to distribute subjects across days
    for (let i = 1; i <= days; i++) {
        const sub1 = subjectList[i % subjectList.length];
        const sub2 = subjectList[(i + 1) % subjectList.length];
        
        tableHTML += `
            <tr>
                <td>Day ${i}</td>
                <td>${sub1} - Module ${Math.ceil(i/2)}</td>
                <td>${sub2} - Practice PYQs</td>
                <td>Revision & Quiz</td>
            </tr>
        `;
    }

    tableHTML += `</table>`;
    output.innerHTML = tableHTML;
}


// This function should run when the dashboard loads
window.onload = function() {
    const ctx = document.getElementById('performanceChart').getContext('2d');
    
    // Sample Data: Internals 1, Internals 2, Assignment, Quiz
    const performanceData = [65, 72, 85, 78]; 

    const myChart = new Chart(ctx, {
        type: 'line', 
        data: {
            labels: ['Internal 1', 'Internal 2', 'Assignment', 'Quiz'],
            datasets: [{
                label: 'Score %',
                data: performanceData,
                borderColor: '#3498db',
                backgroundColor: 'rgba(52, 152, 219, 0.2)',
                borderWidth: 3,
                tension: 0.4 // Makes the line curvy
            }]
        },
        options: {
            scales: {
                y: { beginAtZero: true, max: 100 }
            }
        }
    });

    predictFinalScore(performanceData);
};

function predictFinalScore(data) {
    // Simple Prediction Logic: Average of current marks + a small boost for "improvement"
    const average = data.reduce((a, b) => a + b) / data.length;
    const predicted = Math.min(100, Math.round(average + 5)); 
    
    document.getElementById('prediction-text').innerText = 
        `AI Prediction: Based on current trends, your final VTU exam score is estimated at ${predicted}%.`;
}

//DAILY REMINDERS//

function setupReminders() {
    if (Notification.permission === "granted") {
        setTimeout(() => {
            new Notification("Study Reminder", {
                body: "Time to check your AI Study Plan for the upcoming VTU exams!",
                icon: "https://cdn-icons-png.flaticon.com/512/3135/3135715.png"
            });
        }, 5000); // Sends a reminder 5 seconds after login
    } else {
        Notification.requestPermission();
    }
}

// Call this when the student logs in
setupReminders();


//Synchronizing Data //
// TEACHER ACTION: Save Attendance
function updateAttendance(studentUSN, newPercentage) {
    let attendanceData = JSON.parse(localStorage.getItem('attendanceRecords')) || {};
    
    // Update the specific student's record
    attendanceData[studentUSN] = newPercentage;
    
    // Save back to storage
    localStorage.setItem('attendanceRecords', JSON.stringify(attendanceData));
    alert("Attendance updated! Student and Parent can now see the change.");
}

// STUDENT/PARENT ACTION: Load Attendance
function loadAttendance(studentUSN) {
    const attendanceData = JSON.parse(localStorage.getItem('attendanceRecords')) || {};
    const percentage = attendanceData[studentUSN] || 75; // Default to 75 if new
    
    // Update the UI
    const bar = document.querySelector('.progress-bar');
    if(bar) {
        bar.style.width = percentage + "%";
        bar.innerText = percentage + "%";
    }
}

//rader or bar chart//
function loadComparisonChart() {
    const ctx = document.getElementById('comparisonChart').getContext('2d');
    
    const subjects = ['Maths', 'Java', 'OS', 'DBMS', 'CN'];
    const studentScores = [75, 88, 62, 90, 70]; // The student's data
    const classAverage = [70, 75, 78, 82, 75]; // Average from all students

    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: subjects,
            datasets: [
                {
                    label: 'Your Score',
                    data: studentScores,
                    backgroundColor: '#3498db'
                },
                {
                    label: 'Class Average',
                    data: classAverage,
                    backgroundColor: '#bdc3c7'
                }
            ]
        },
        options: {
            responsive: true,
            plugins: {
                legend: { position: 'top' }
            }
        }
    });

    // Provide an AI Insight
    const weakSubject = subjects[studentScores.indexOf(Math.min(...studentScores))];
    document.getElementById('analytics-insight').innerText = 
        `Insight: You are performing above average in Java, but your ${weakSubject} score is 16% below the class average. Priority: Focus on ${weakSubject} Module 2.`;
}

// Call this function when the student dashboard opens
if(window.location.href.includes('student_dashboard')) {
    loadComparisonChart();
}

// Function to submit student data to backend
function submitStudent() {
  const student = {
    name: document.getElementById("name").value,
    marks: document.getElementById("marks").value,
    attendance: document.getElementById("attendance").value
  };

        const headers = { 'Content-Type': 'application/json' };
        const token = localStorage.getItem('authToken');
        if (token) headers['Authorization'] = 'Bearer ' + token;

        fetch('/api/students', {
                method: 'POST',
                headers,
                body: JSON.stringify(student)
        })
    .then(res => res.json())
    .then(data => {
        if (data && data.success) alert('Student saved successfully');
        else alert('Response: ' + JSON.stringify(data));
    })
    .catch(err => alert('Error: ' + err.message));
}

// --- Teacher / Parent integrations ---
async function fetchStudentsForTeacher() {
    try {
        const headers = {};
        const token = localStorage.getItem('authToken');
        if (token) headers['Authorization'] = 'Bearer ' + token;
        const res = await fetch('/api/students', { headers });
        const students = await res.json();
        renderTeacherStudentList(students);
    } catch (err) {
        console.error('Failed loading students', err);
    }
}

function renderTeacherStudentList(students) {
    const tbody = document.getElementById('teacher-students-body');
    if (!tbody) return;
    tbody.innerHTML = students.map(s => {
        const att = s.attendance ?? 75;
        const bg = att < 75 ? 'style="background:#ffebed"' : '';
        const id = s.usn || s.email || s.name || '';
        return `
            <tr ${bg}>
                <td>${id}</td>
                <td>${s.name || ''}</td>
                <td>${att}%</td>
                <td>
                    <button class="ai-btn" onclick="markPresent('${id}', ${Math.min(100, (att+1))})" style="background:#27ae60">Mark Present</button>
                    ${att < 75 ? `<button class="ai-btn" onclick="sendEarlyAlert('${id}')" style="background:#e74c3c">Send Alert</button>` : ''}
                </td>
            </tr>
        `;
    }).join('');
}

async function markPresent(usn, newPercentage) {
    try {
        await updateAttendanceApi(usn, newPercentage);
        alert('Marked present: ' + usn);
        fetchStudentsForTeacher();
    } catch (err) { alert('Error: ' + err.message); }
}

async function sendEarlyAlert(usn) {
    try {
        const message = `Attendance below threshold for ${usn}`;
        await fetch('/api/alerts', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ usn, message })
        });
        alert('Early alert logged for: ' + usn);
    } catch (err) { alert('Error sending alert: ' + err.message); }
}

async function updateAttendanceApi(id, percentage) {
    const res = await fetch('/api/attendance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, percentage })
    });
    return res.json();
}

async function loadParentData(usn) {
    try {
        const res = await fetch('/api/attendance/' + encodeURIComponent(usn));
        const data = await res.json();
        const percentage = data.percentage ?? 75;
        const bar = document.querySelector('.progress-bar');
        if (bar) {
            bar.style.width = percentage + "%";
            bar.innerText = percentage + "%";
        }
    } catch (err) { console.error(err); }
}

// Auto-run teacher loader when on teacher page
if (window.location.href.includes('teacher_dashboard')) {
    fetchStudentsForTeacher();
}