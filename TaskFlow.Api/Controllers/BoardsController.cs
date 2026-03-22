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
public class BoardsController : ControllerBase
{
    private readonly AppDbContext _db;

    public BoardsController(AppDbContext db)
    {
        _db = db;
    }

    private int GetUserId() =>
        int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

    [HttpGet]
    public async Task<ActionResult<List<BoardSummaryResponse>>> GetBoards()
    {
        var userId = GetUserId();
        var boards = await _db.Boards
            .Where(b => b.UserId == userId)
            .Include(b => b.Columns)
                .ThenInclude(c => c.TaskCards)
            .OrderByDescending(b => b.CreatedAt)
            .Select(b => new BoardSummaryResponse(
                b.Id,
                b.Title,
                b.Description,
                b.CreatedAt,
                b.Columns.Count,
                b.Columns.SelectMany(c => c.TaskCards).Count()))
            .ToListAsync();

        return Ok(boards);
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<BoardDetailResponse>> GetBoard(int id)
    {
        var userId = GetUserId();
        var board = await _db.Boards
            .Where(b => b.Id == id && b.UserId == userId)
            .Include(b => b.Columns.OrderBy(c => c.Position))
                .ThenInclude(c => c.TaskCards.OrderBy(t => t.Position))
            .FirstOrDefaultAsync();

        if (board == null)
            return NotFound(new { error = "Board not found." });

        var response = new BoardDetailResponse(
            board.Id,
            board.Title,
            board.Description,
            board.CreatedAt,
            board.Columns.Select(c => new ColumnResponse(
                c.Id,
                c.Title,
                c.Position,
                c.TaskCards.Select(t => new TaskCardResponse(
                    t.Id, t.Title, t.Description, t.Priority,
                    t.Position, t.CreatedAt, t.DueDate)).ToList()
            )).ToList());

        return Ok(response);
    }

    [HttpPost]
    public async Task<ActionResult<BoardDetailResponse>> CreateBoard([FromBody] CreateBoardRequest request)
    {
        var userId = GetUserId();
        var board = new Board
        {
            Title = request.Title,
            Description = request.Description,
            UserId = userId
        };

        // Create default columns
        board.Columns = new List<Column>
        {
            new() { Title = "To Do", Position = 0 },
            new() { Title = "In Progress", Position = 1 },
            new() { Title = "Done", Position = 2 }
        };

        _db.Boards.Add(board);
        await _db.SaveChangesAsync();

        var response = new BoardDetailResponse(
            board.Id, board.Title, board.Description, board.CreatedAt,
            board.Columns.OrderBy(c => c.Position).Select(c => new ColumnResponse(
                c.Id, c.Title, c.Position, new List<TaskCardResponse>()
            )).ToList());

        return CreatedAtAction(nameof(GetBoard), new { id = board.Id }, response);
    }

    [HttpPut("{id}")]
    public async Task<ActionResult> UpdateBoard(int id, [FromBody] UpdateBoardRequest request)
    {
        var userId = GetUserId();
        var board = await _db.Boards.FirstOrDefaultAsync(b => b.Id == id && b.UserId == userId);

        if (board == null)
            return NotFound(new { error = "Board not found." });

        board.Title = request.Title;
        board.Description = request.Description;
        await _db.SaveChangesAsync();

        return NoContent();
    }

    [HttpDelete("{id}")]
    public async Task<ActionResult> DeleteBoard(int id)
    {
        var userId = GetUserId();
        var board = await _db.Boards.FirstOrDefaultAsync(b => b.Id == id && b.UserId == userId);

        if (board == null)
            return NotFound(new { error = "Board not found." });

        _db.Boards.Remove(board);
        await _db.SaveChangesAsync();

        return NoContent();
    }
}
