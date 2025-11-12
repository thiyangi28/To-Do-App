package edu.icet;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDate; // Import LocalDate

@Data
@AllArgsConstructor
@NoArgsConstructor
public class ToDoModel {

    private int id;
    private String task;
    private boolean completed; // New field: to track if the task is done
    private LocalDate dueDate; // New field: to track due date
}