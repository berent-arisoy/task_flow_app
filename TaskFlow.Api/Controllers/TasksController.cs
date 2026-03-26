using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TaskFlow.Api.Data;
using TaskFlow.Api.DTOs;
using TaskFlow.Api.Models;

namespace TaskFlow.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class TasksController : ControllerBase
{
    private readonly AppDbContext _db;

    public TasksController(AppDbContext db)
    {
        _db = db;
    }

    private int GetUserId() =>
        int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

    [HttpPost("/api/columns/{columnId}/tasks")]
    public async Task<ActionResult<TaskCardResponse>> CreateTask(int columnId, [FromBody] CreateTaskRequest request)
    {
        var userId = GetUserId();
        var column = await _db.Columns
            .Include(c => c.Board)
            .Include(c => c.TaskCards)
            .FirstOrDefaultAsync(c => c.Id == columnId && c.Board.UserId == userId);

        if (column == null)
            return NotFound(new { error = "Column not found." });

        var maxPosition = column.TaskCards.Any() ? column.TaskCards.Max(t => t.Position) + 1 : 0;

        var task = new TaskCard
        {
            Title = request.Title,
            Description = request.Description,
            Priority = request.Priority,
            DueDate = request.DueDate,
            Position = maxPosition,
            ColumnId = columnId
        };

        _db.TaskCards.Add(task);
        await _db.SaveChangesAsync();

        var response = new TaskCardResponse(
            task.Id, task.Title, task.Description, task.Priority,
            task.Position, task.CreatedAt, task.DueDate);

        return CreatedAtAction(null, response);
    }

    [HttpPut("{id}")]
    public async Task<ActionResult> UpdateTask(int id, [FromBody] UpdateTaskRequest request)
    {
        var userId = GetUserId();
        var task = await _db.TaskCards
            .Include(t => t.Column).ThenInclude(c => c.Board)
            .FirstOrDefaultAsync(t => t.Id == id && t.Column.Board.UserId == userId);

        if (task == null)
            return NotFound(new { error = "Task not found." });

        task.Title = request.Title;
        task.Description = request.Description;
        task.Priority = request.Priority;
        task.DueDate = request.DueDate;
        await _db.SaveChangesAsync();

        return NoContent();
    }

    [HttpPut("{id}/move")]
    public async Task<ActionResult> MoveTask(int id, [FromBody] MoveTaskRequest request)
    {
        var userId = GetUserId();
        var task = await _db.TaskCards
            .Include(t => t.Column).ThenInclude(c => c.Board)
            .FirstOrDefaultAsync(t => t.Id == id && t.Column.Board.UserId == userId);

        if (task == null)
            return NotFound(new { error = "Task not found." });

        // Verify target column belongs to the same board
        var targetColumn = await _db.Columns
            .FirstOrDefaultAsync(c => c.Id == request.TargetColumnId && c.BoardId == task.Column.BoardId);

        if (targetColumn == null)
            return BadRequest(new { error = "Target column not found in this board." });

        if (task.ColumnId == request.TargetColumnId)
        {
            var oldPosition = task.Position;
            var newPosition = request.NewPosition;

            if (oldPosition < newPosition)
            {
                // Moving down: shift items up (decrement)
                var tasksToShift = await _db.TaskCards
                    .Where(t => t.ColumnId == request.TargetColumnId && t.Position > oldPosition && t.Position <= newPosition)
                    .ToListAsync();

                foreach (var t in tasksToShift)
                    t.Position--;
            }
            else if (oldPosition > newPosition)
            {
                // Moving up: shift items down (increment)
                var tasksToShift = await _db.TaskCards
                    .Where(t => t.ColumnId == request.TargetColumnId && t.Position >= newPosition && t.Position < oldPosition)
                    .ToListAsync();

                foreach (var t in tasksToShift)
                    t.Position++;
            }
            task.Position = newPosition;
        }
        else
        {
            // Moving to a different column
            var oldPosition = task.Position;

            // Shift up remaining tasks in the source column
            var tasksInSource = await _db.TaskCards
                .Where(t => t.ColumnId == task.ColumnId && t.Position > oldPosition)
                .ToListAsync();

            foreach (var t in tasksInSource)
                t.Position--;

            // Shift down tasks in the target column to make room
            var tasksInTarget = await _db.TaskCards
                .Where(t => t.ColumnId == request.TargetColumnId && t.Position >= request.NewPosition)
                .ToListAsync();

            foreach (var t in tasksInTarget)
                t.Position++;

            task.ColumnId = request.TargetColumnId;
            task.Position = request.NewPosition;
        }

        await _db.SaveChangesAsync();

        return NoContent();
    }

    [HttpDelete("{id}")]
    public async Task<ActionResult> DeleteTask(int id)
    {
        var userId = GetUserId();
        var task = await _db.TaskCards
            .Include(t => t.Column).ThenInclude(c => c.Board)
            .FirstOrDefaultAsync(t => t.Id == id && t.Column.Board.UserId == userId);

        if (task == null)
            return NotFound(new { error = "Task not found." });

        _db.TaskCards.Remove(task);
        await _db.SaveChangesAsync();

        return NoContent();
    }
}
