
let projectData = [
    {
        name: "Weather forecast ",
        tasks: [

            { id: 1, title: "Tells us real time forecast", status: "completed" },
            { id: 2, title: "Nothing", status: "progress" },
            { id: 3, title: "Nothing", status: "todo" }

        ]
    },
    {
        name: "Data visualization",
        tasks: [
            
            { id: 1, title: "Tells us market transaction", status: "completed" },
            { id: 2, title: "Nothing", status: "progress" },
            { id: 3, title: "Nothing", status: "todo" }

        ]
    }
];

let activeProjectIndex = 0;
let dashboardChartInstance = null;


document.addEventListener("DOMContentLoaded", () => {
    refreshAppView();
});


function refreshAppView() {
    renderProjectSidebar();
    renderTaskPipeline();
    generateCalendarUI();
    renderAnalyticsChart();
}


function toggleTheme() {
    const rootElement = document.documentElement;
    const currentActiveTheme = rootElement.getAttribute('data-theme');
    const targetedTheme = currentActiveTheme === 'light' ? 'dark' : 'light';
    
    rootElement.setAttribute('data-theme', targetedTheme);
    renderAnalyticsChart(); 
}


function renderProjectSidebar() {
    const sidebarContainer = document.getElementById('projectList');
    sidebarContainer.innerHTML = '';

    projectData.forEach((project, index) => {
        const entry = document.createElement('li');
        entry.className = `project-item ${index === activeProjectIndex ? 'active' : ''}`;
        entry.textContent = project.name;
        entry.onclick = () => {
            activeProjectIndex = index;
            refreshAppView();
        };
        sidebarContainer.appendChild(entry);
    });

    document.getElementById('currentProjectTitle').textContent = projectData[activeProjectIndex].name;
}


function promptNewProject() {
    const newTitle = prompt("Enter a descriptive name for your new project portfolio:");
    if (newTitle && newTitle.trim() !== "") {
        projectData.push({
            name: newTitle.trim(),
            tasks: []
        });
        activeProjectIndex = projectData.length - 1;
        refreshAppView();
    }
}


function renderTaskPipeline() {
    // Clear list boxes
    document.getElementById('todo-col').innerHTML = '';
    document.getElementById('progress-col').innerHTML = '';
    document.getElementById('completed-col').innerHTML = '';

    const contextTasks = projectData[activeProjectIndex].tasks;

    contextTasks.forEach((task) => {
        const taskCard = document.createElement('div');
        taskCard.className = 'task-card';
        taskCard.innerHTML = `<p style="font-weight:500; font-size:14px;">${task.title}</p>
                              <span style="font-size:11px; display:block; margin-top:8px; color:var(--accent);">
                                🔄 Click to shift column
                              </span>`;
        
        
        taskCard.onclick = () => advanceTaskState(task.id);

        if (task.status === 'todo') document.getElementById('todo-col').appendChild(taskCard);
        if (task.status === 'progress') document.getElementById('progress-col').appendChild(taskCard);
        if (task.status === 'completed') document.getElementById('completed-col').appendChild(taskCard);
    });
}


function promptNewTask() {
    const taskDetails = prompt("Specify primary objectives for this task assignment:");
    if (taskDetails && taskDetails.trim() !== "") {
        projectData[activeProjectIndex].tasks.push({
            id: Date.now(), 
            title: taskDetails.trim(),
            status: 'todo'
        });
        renderTaskPipeline();
        renderAnalyticsChart();
    }
}


function advanceTaskState(taskId) {
    const currentTasks = projectData[activeProjectIndex].tasks;
    const taskIndex = currentTasks.findIndex(t => t.id === taskId);

    if (taskIndex !== -1) {
        const state = currentTasks[taskIndex].status;
        if (state === 'todo') currentTasks[taskIndex].status = 'progress';
        else if (state === 'progress') currentTasks[taskIndex].status = 'completed';
        else currentTasks[taskIndex].status = 'todo';

        renderTaskPipeline();
        renderAnalyticsChart();
    }
}


function generateCalendarUI() {
    const grid = document.getElementById('calendarGrid');
    grid.innerHTML = '';

    // Mock layout generating a fixed 28-day schedule matrix block
    for (let currentDay = 1; currentDay <= 28; currentDay++) {
        const dayCell = document.createElement('div');
        dayCell.className = 'calendar-day';
        dayCell.textContent = currentDay;

        // Custom stylized deadline flags for testing metrics
        if (currentDay === 3 || currentDay === 3) {
            dayCell.classList.add('has-deadline');
        }
        grid.appendChild(dayCell);
    }
}

// Computes, configures, and handles data visualization binding pipelines
function renderAnalyticsChart() {
    const activeTasks = projectData[activeProjectIndex].tasks;
    
    const countTodo = activeTasks.filter(t => t.status === 'todo').length;
    const countProgress = activeTasks.filter(t => t.status === 'progress').length;
    const countCompleted = activeTasks.filter(t => t.status === 'completed').length;

    // Destroys previous chart instance if found to prevent overlapping context bugs
    if (dashboardChartInstance) {
        dashboardChartInstance.destroy();
    }

    const currentThemeMode = document.documentElement.getAttribute('data-theme');
    const chartLabelColor = currentThemeMode === 'dark' ? '#f8fafc' : '#1a202c';

    const canvasCtx = document.getElementById('analyticsChart').getContext('2d');
    
    dashboardChartInstance = new Chart(canvasCtx, {
        type: 'doughnut',
        data: {
            labels: ['To Do', 'In Progress', 'Completed'],
            datasets: [{
                data: [countTodo, countProgress, countCompleted],
                backgroundColor: ['#ef4444', '#f59e0b', '#10b981'],
                hoverOffset: 4,
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'right',
                    labels: {
                        color: chartLabelColor,
                        font: { weight: '600' }
                    }
                }
            }
        }
    });
}