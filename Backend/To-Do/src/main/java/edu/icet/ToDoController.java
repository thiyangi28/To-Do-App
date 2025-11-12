package edu.icet;

import org.springframework.web.bind.annotation.*;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional; // Import Optional

@RestController
@CrossOrigin(origins = "http://localhost:5173")
@RequestMapping("/todos")
public class ToDoController {

    private List<ToDoModel> todos = new ArrayList<>();
    private int idCounter = 1;

    // Initialize with some dummy data including due dates and completed status
    public ToDoController() {
//        todos.add(new ToDoModel(idCounter++, "Buy groceries", false, LocalDate.now().plusDays(2)));
//        todos.add(new ToDoModel(idCounter++, "Finish project report", false, LocalDate.now().plusDays(1)));
//        todos.add(new ToDoModel(idCounter++, "Call mom", false, LocalDate.now().plusWeeks(1)));
//        todos.add(new ToDoModel(idCounter++, "Pay bills", true, LocalDate.now().minusDays(3))); // Completed task
    }

    @GetMapping
    public List<ToDoModel> getTodos() {
        return todos;
    }

    @PostMapping
    public ToDoModel addTodo(@RequestBody ToDoModel todo) {
        todo.setId(idCounter++);
        if (todo.getDueDate() == null) { // Set a default due date if not provided
            todo.setDueDate(LocalDate.now().plusDays(7)); // Default to 7 days from now
        }
        todo.setCompleted(false); // New tasks are not completed by default
        todos.add(todo);
        return todo;
    }

    // New Endpoint: To update the completion status of a task
    @PutMapping("/{id}/complete")
    public ToDoModel toggleComplete(@PathVariable int id) {
        Optional<ToDoModel> optionalTodo = todos.stream().filter(t -> t.getId() == id).findFirst();
        if (optionalTodo.isPresent()) {
            ToDoModel todo = optionalTodo.get();
            todo.setCompleted(!todo.isCompleted()); // Toggle the completed status
            return todo;
        }
        throw new RuntimeException("Todo with id " + id + " not found."); // Or return 404
    }

    @DeleteMapping("/{id}")
    public void deleteTodo(@PathVariable int id) {
        todos.removeIf(t -> t.getId() == id);
    }
}