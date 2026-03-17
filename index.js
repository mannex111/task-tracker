// Task Tracker - Main Entry Point
// Smart task tracking and auto-recovery system

const fs = require('fs');
const path = require('path');

// Configuration
const WORKSPACE = process.env.OPENCLAW_WORKSPACE || path.join(process.env.USERPROFILE, '.openclaw', 'workspace');
const SESSION_STATE = path.join(WORKSPACE, 'SESSION-STATE.md');
const MEMORY_DIR = path.join(WORKSPACE, 'memory');

// Ensure directories exist
if (!fs.existsSync(MEMORY_DIR)) {
    fs.mkdirSync(MEMORY_DIR, { recursive: true });
}

/**
 * Record a new task
 * @param {Object} task - Task information
 * @param {string} task.description - Task description
 * @param {string} task.session - Session ID
 * @param {string} task.action - Action type (auto-summarized)
 * @param {Object} task.context - Execution parameters
 */
function record(task) {
    const now = new Date();
    const taskId = `TASK-${now.toISOString().slice(0,10).replace(/-/g,'')}-${now.toTimeString().slice(0,5).replace(':','')}-${task.description.slice(0,20).replace(/\s+/g, '')}`;
    
    const taskRecord = {
        taskId,
        description: task.description,
        session: task.session,
        action: task.action,
        context: task.context,
        start: now.toISOString().slice(0, 16).replace('T', ' '),
        lastUpdate: now.toISOString().slice(0, 16).replace('T', ' '),
        status: '🟡',
        retry: 0
    };
    
    // Add to SESSION-STATE.md
    addToSessionState(taskRecord);
    
    console.log(`Task recorded: ${taskId}`);
    return taskId;
}

/**
 * Add task to SESSION-STATE.md
 */
function addToSessionState(task) {
    let content = '';
    if (fs.existsSync(SESSION_STATE)) {
        content = fs.readFileSync(SESSION_STATE, 'utf8');
    }
    
    // Find Active Tasks section
    const lines = content.split('\n');
    const newLines = [];
    let inActiveSection = false;
    let headerFound = false;
    let taskAdded = false;
    
    for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        
        if (line.includes('## Active Tasks')) {
            inActiveSection = true;
        }
        
        if (inActiveSection && line.startsWith('## ') && !line.includes('Active Tasks')) {
            inActiveSection = false;
        }
        
        if (inActiveSection && line.match(/^\|[-\| ]+\|$/)) {
            headerFound = true;
        }
        
        if (inActiveSection && headerFound && line.match(/^\|.*\|$/) && !taskAdded) {
            // Add task before first empty row or after header
            if (line.includes('|--------|')) {
                newLines.push(line);
                newLines.push(formatTaskRow(task));
                taskAdded = true;
                continue;
            }
        }
        
        newLines.push(line);
    }
    
    // If task not added, append to Active Tasks section
    if (!taskAdded) {
        const activeIndex = newLines.findIndex(l => l.includes('## Active Tasks'));
        if (activeIndex !== -1) {
            newLines.splice(activeIndex + 4, 0, formatTaskRow(task));
        }
    }
    
    fs.writeFileSync(SESSION_STATE, newLines.join('\n'), 'utf8');
}

/**
 * Format task as markdown row
 */
function formatTaskRow(task) {
    const contextStr = JSON.stringify(task.context);
    return `| ${task.taskId} | ${task.description} | ${task.session} | ${task.action} | ${contextStr} | ${task.start} | ${task.lastUpdate} | ${task.status} | ${task.retry} |`;
}

/**
 * Check for stuck tasks
 * @returns {Array} Array of stuck tasks
 */
function checkStuckTasks() {
    if (!fs.existsSync(SESSION_STATE)) {
        return [];
    }
    
    const content = fs.readFileSync(SESSION_STATE, 'utf8');
    const lines = content.split('\n');
    const stuckTasks = [];
    const now = new Date();
    const timeoutMinutes = 20;
    
    let inActiveSection = false;
    let headerFound = false;
    
    for (const line of lines) {
        if (line.includes('## Active Tasks')) {
            inActiveSection = true;
            continue;
        }
        
        if (inActiveSection && line.startsWith('## ')) {
            inActiveSection = false;
            continue;
        }
        
        if (inActiveSection && line.match(/^\|[-\| ]+\|$/)) {
            headerFound = true;
            continue;
        }
        
        if (inActiveSection && headerFound && line.match(/^\|.*\|$/)) {
            const columns = line.split('|').map(c => c.trim()).filter(c => c);
            
            if (columns.length >= 9) {
                const task = {
                    taskId: columns[0],
                    description: columns[1],
                    session: columns[2],
                    action: columns[3],
                    context: JSON.parse(columns[4]),
                    start: columns[5],
                    lastUpdate: columns[6],
                    status: columns[7],
                    retry: parseInt(columns[8])
                };
                
                const lastUpdateTime = new Date(task.lastUpdate.replace(' ', 'T'));
                const timeDiff = (now - lastUpdateTime) / 1000 / 60; // minutes
                
                if (timeDiff > timeoutMinutes) {
                    stuckTasks.push({ ...task, stuckMinutes: Math.round(timeDiff * 10) / 10 });
                }
            }
        }
    }
    
    return stuckTasks;
}

/**
 * Recover a stuck task
 * @param {Object} task - Task to recover
 */
async function recover(task) {
    console.log(`Recovering task: ${task.taskId}`);
    console.log(`Action: ${task.action}`);
    console.log(`Context: ${JSON.stringify(task.context)}`);
    
    // Re-execute based on action
    // This would call the appropriate tools based on action type
    // For now, just update the status
    
    updateTaskStatus(task.taskId, '🟢', task.retry + 1);
    
    return true;
}

/**
 * Update task status
 */
function updateTaskStatus(taskId, status, retry) {
    const now = new Date();
    const lastUpdate = now.toISOString().slice(0, 16).replace('T', ' ');
    
    const content = fs.readFileSync(SESSION_STATE, 'utf8');
    const lines = content.split('\n');
    const newLines = [];
    
    for (const line of lines) {
        if (line.includes(taskId)) {
            const columns = line.split('|').map(c => c.trim()).filter(c => c);
            if (columns.length >= 9) {
                columns[6] = lastUpdate;
                columns[7] = status;
                columns[8] = retry.toString();
                newLines.push('| ' + columns.join(' | ') + ' |');
                continue;
            }
        }
        newLines.push(line);
    }
    
    fs.writeFileSync(SESSION_STATE, newLines.join('\n'), 'utf8');
}

module.exports = {
    record,
    checkStuckTasks,
    recover,
    updateTaskStatus
};
