using System.ComponentModel.DataAnnotations;

namespace TaskFlow.Api.DTOs;

// ── Auth DTOs ──
public record RegisterRequest
{
    [Required, MaxLength(50)]
    public string Username { get; init; } = string.Empty;

    [Required, EmailAddress, MaxLength(100)]
    public string Email { get; init; } = string.Empty;

    [Required, MinLength(6)]
    public string Password { get; init; } = string.Empty;
}

public record LoginRequest
{
    [Required, EmailAddress]
    public string Email { get; init; } = string.Empty;

    [Required]
    public string Password { get; init; } = string.Empty;
}

public record AuthResponse(string Token, string Username, string Email);

public record UserProfileResponse(int Id, string Username, string Email, DateTime CreatedAt);

public record UpdateProfileRequest
{
    [Required, MaxLength(50)]
    public string Username { get; init; } = string.Empty;

    [Required, EmailAddress, MaxLength(100)]
    public string Email { get; init; } = string.Empty;

    public string? CurrentPassword { get; init; }

    [MinLength(6)]
    public string? NewPassword { get; init; }
}

// ── Board DTOs ──
public record CreateBoardRequest
{
    [Required, MaxLength(100)]
    public string Title { get; init; } = string.Empty;

    [MaxLength(500)]
    public string Description { get; init; } = string.Empty;
}

public record UpdateBoardRequest
{
    [Required, MaxLength(100)]
    public string Title { get; init; } = string.Empty;

    [MaxLength(500)]
    public string Description { get; init; } = string.Empty;
}

public record BoardSummaryResponse(int Id, string Title, string Description, DateTime CreatedAt, int ColumnCount, int TaskCount);

public record BoardDetailResponse(int Id, string Title, string Description, DateTime CreatedAt, List<ColumnResponse> Columns);

// ── Column DTOs ──
public record CreateColumnRequest
{
    [Required, MaxLength(100)]
    public string Title { get; init; } = string.Empty;
}

public record UpdateColumnRequest
{
    [Required, MaxLength(100)]
    public string Title { get; init; } = string.Empty;

    public int Position { get; init; }
}

public record ColumnResponse(int Id, string Title, int Position, List<TaskCardResponse> TaskCards);

// ── TaskCard DTOs ──
public record CreateTaskRequest
{
    [Required, MaxLength(200)]
    public string Title { get; init; } = string.Empty;

    [MaxLength(1000)]
    public string Description { get; init; } = string.Empty;

    [MaxLength(20)]
    public string Priority { get; init; } = "Medium";

    public DateTime? DueDate { get; init; }
}

public record UpdateTaskRequest
{
    [Required, MaxLength(200)]
    public string Title { get; init; } = string.Empty;

    [MaxLength(1000)]
    public string Description { get; init; } = string.Empty;

    [MaxLength(20)]
    public string Priority { get; init; } = "Medium";

    public DateTime? DueDate { get; init; }
}

public record MoveTaskRequest
{
    public int TargetColumnId { get; init; }
    public int NewPosition { get; init; }
}

public record TaskCardResponse(int Id, string Title, string Description, string Priority, int Position, DateTime CreatedAt, DateTime? DueDate);
