// Clases
class Task {

  constructor(nombre) {
    this.id = Date.now();
    this.name = nombre;
    this.status = TASK_STATUS.pending;
  }

  /**
   * Transforma el objeto Task a un list item
   * de HTML para agregarlo a la lista
   * 
   * @returns {string} list item
   */
  toListItem() {
    const isCompleted = this.status == TASK_STATUS.completed;
    return `
      <li class="tasks__task ${(isCompleted ? 'tasks__task--completed' : '')}">
        <input type="checkbox" ${(isCompleted ? 'checked' : '')} onchange="updateTask(${this.id})" />
        <span>${this.name}</span>
        <button onclick="deleteTask(${this.id})">X</button>
      </li>
    `;
  }

  /**
   * Genera un objeto Task a partir
   * de todos sus datos
   * 
   * @param {task id} id 
   * @param {task name} name 
   * @param {task status} status 
   */
  static build(id, name, status) {
    const newTask = new Task(name);
    newTask.id = id;
    newTask.status = status;
    return newTask;
  }

}

// Objetos y elementos del DOM
const formTasks = document.getElementById('form-add-task');
const tasksList = document.getElementById('tasks-list');
const taskInput = document.getElementById('tarea');
const tasksCount = document.getElementById('tasks-count');
const tasksClear= document.getElementById('btn-clear');

const KEY_STORAGE_TASKS = 'tasks';
const TASK_STATUS = { completed: 1, pending: 2 }

let tasks = (JSON.parse(localStorage.getItem(KEY_STORAGE_TASKS)) || [])
  .map(task => Task.build(task.id, task.name, task.status));

// Lógica del sistema
formTasks.addEventListener('submit', addTask);
tasksClear.addEventListener('click', clearCompletedTasks);

/**
 * Muestra las tareas en la lista
 */
function showTasks()
{
  tasksList.textContent = '';
  showPendingTasks();
  
  if (tasks.length === 0)
  {
    tasksList.innerHTML = `
      <li class="tasks__empty">
        <p>Parece que aún no hay tareas para mostrar...</p>
      </li>
    `;
    return;
  }

  tasksList.innerHTML = tasks.map(t => t.toListItem()).join('');
}

/**
 * Actualiza la cantidad de tareas pendientes en la vista
 */
function showPendingTasks() {
  tasksCount.textContent = tasks.filter(t => t.status === TASK_STATUS.pending).length || 0;
}

/**
 * Agrega una nueva tarea al sistema
 * 
 * @param {Event} event 
 */
function addTask(event)
{
  event.preventDefault();

  const formData = Object.fromEntries(new FormData(formTasks));
  if (!formData.tarea.trim())
  {
    alert('Debe ingresar el nombre de la tarea')
    return;
  }

  tasks.push(new Task(formData.tarea));
  localStorage.setItem(KEY_STORAGE_TASKS, JSON.stringify(tasks));

  showTasks();
  taskInput.value = '';
}

/**
 * Actualiza el estado de una tarea, si estaba completada, la
 * marca como pendiente y viceversa.
 * 
 * @param {int} taskId 
 * @param {Event} event 
 */
function updateTask(taskId) {
  const taskIndex = tasks.findIndex(t => t.id === taskId);
  if (taskIndex === -1)
  {
    alert(`Ocurrió un error encontrando la tarea de id: ${taskId}`);
    return;
  }

  tasks[taskIndex].status = (tasks[taskIndex].status === TASK_STATUS.completed)
    ? TASK_STATUS.pending
    : TASK_STATUS.completed;

  localStorage.setItem(KEY_STORAGE_TASKS, JSON.stringify(tasks));
  showTasks();
}

/**
 * Dado el ID de una tarea, la elimina de
 * la lista y actualiza el HTML
 * 
 * @param {int} taskId 
 */
function deleteTask(taskId) 
{
  const taskIndex = tasks.findIndex(t => t.id === taskId);
  if (taskIndex === -1)
  {
    alert(`Ocurrió un error encontrando la tarea de id: ${taskId}`);
    return;
  }

  tasks.splice(taskIndex, 1);
  localStorage.setItem(KEY_STORAGE_TASKS, JSON.stringify(tasks));
  showTasks();
}

/**
 * Limpia las tareas completadas de la lista
 * y del HTML
 */
function clearCompletedTasks()
{
  tasks = tasks.filter(task => task.status === TASK_STATUS.pending);
  localStorage.setItem(KEY_STORAGE_TASKS, JSON.stringify(tasks));
  showTasks();
}

/**** TEST DATA ****/
// tasks.push(new Task('Tarea de prueba 1'))
// tasks.push(new Task('Tarea de prueba 2'))
// tasks.push(new Task('Tarea de prueba 3'))
// tasks.push(Task.build(123, 'Tarea de prueba 4', TASK_STATUS.completed))
// localStorage.setItem(KEY_STORAGE_TASKS, JSON.stringify(tasks));
/**** END TEST DATA ****/

showTasks();