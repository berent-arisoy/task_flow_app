using System.ComponentModel.DataAnnotations;

namespace TaskFlow.Api.Models;

public class Board
{
    public int Id { get; set; }

    [Required, MaxLength(100)]
    public string Title { get; set; } = string.Empty;

    [MaxLength(500)]
    public string Description { get; set; } = string.Empty;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public int UserId { get; set; }
    public User User { get; set; } = null!;

    public ICollection<Column> Columns { get; set; } = new List<Column>();
}
