using System.ComponentModel.DataAnnotations;

namespace TaskFlow.Api.Models;

public class Column
{
    public int Id { get; set; }

    [Required, MaxLength(100)]
    public string Title { get; set; } = string.Empty;

    public int Position { get; set; }

    public int BoardId { get; set; }
    public Board Board { get; set; } = null!;

    public ICollection<TaskCard> TaskCards { get; set; } = new List<TaskCard>();
}
