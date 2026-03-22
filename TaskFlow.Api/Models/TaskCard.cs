using System.ComponentModel.DataAnnotations;

namespace TaskFlow.Api.Models;

public class TaskCard
{
    public int Id { get; set; }

    [Required, MaxLength(200)]
    public string Title { get; set; } = string.Empty;

    [MaxLength(1000)]
    public string Description { get; set; } = string.Empty;

    [MaxLength(20)]
    public string Priority { get; set; } = "Medium"; // Low, Medium, High

    public int Position { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public DateTime? DueDate { get; set; }

    public int ColumnId { get; set; }
    public Column Column { get; set; } = null!;
}
