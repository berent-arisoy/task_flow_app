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
public class ColumnsController : ControllerBase
{
    private readonly AppDbContext _db;

    public ColumnsController(AppDbContext db)
    {
        _db = db;
    }

    private int GetUserId() =>
        int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

    [HttpPost("/api/boards/{boardId}/columns")]
    public async Task<ActionResult<ColumnResponse>> CreateColumn(int boardId, [FromBody] CreateColumnRequest request)
    {
        var userId = GetUserId();
        var board = await _db.Boards
            .Include(b => b.Columns)
            .FirstOrDefaultAsync(b => b.Id == boardId && b.UserId == userId);

        if (board == null)
            return NotFound(new { error = "Board not found." });

        var maxPosition = board.Columns.Any() ? board.Columns.Max(c => c.Position) + 1 : 0;

        var column = new Column
        {
            Title = request.Title,
            Position = maxPosition,
            BoardId = boardId
        };

        _db.Columns.Add(column);
        await _db.SaveChangesAsync();

        return CreatedAtAction(null, new ColumnResponse(column.Id, column.Title, column.Position, new List<TaskCardResponse>()));
    }

    [HttpPut("{id}")]
    public async Task<ActionResult> UpdateColumn(int id, [FromBody] UpdateColumnRequest request)
    {
        var userId = GetUserId();
        var column = await _db.Columns
            .Include(c => c.Board)
            .FirstOrDefaultAsync(c => c.Id == id && c.Board.UserId == userId);

        if (column == null)
            return NotFound(new { error = "Column not found." });

        column.Title = request.Title;
        column.Position = request.Position;
        await _db.SaveChangesAsync();

        return NoContent();
    }

    [HttpDelete("{id}")]
    public async Task<ActionResult> DeleteColumn(int id)
    {
        var userId = GetUserId();
        var column = await _db.Columns
            .Include(c => c.Board)
            .FirstOrDefaultAsync(c => c.Id == id && c.Board.UserId == userId);

        if (column == null)
            return NotFound(new { error = "Column not found." });

        _db.Columns.Remove(column);
        await _db.SaveChangesAsync();

        return NoContent();
    }
}
