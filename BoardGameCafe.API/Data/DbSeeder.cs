using BoardGameCafe.API.Models;

namespace BoardGameCafe.API.Data;

public static class DbSeeder
{
    public static async Task SeedAsync(AppDbContext context)
    {
        if (!context.Users.Any())
        {
            var admin = new User
            {
                Username = "admin",
                Email = "admin@boardgamecafe.com",
                PasswordHash = BCrypt.Net.BCrypt.HashPassword("Admin123!"),
                Role = "Admin",
                CreatedAt = DateTime.UtcNow,
                IsActive = true
            };
            context.Users.Add(admin);

            var tables = new List<CafeTable>
            {
                new() { TableNumber = 1, Capacity = 4, IsVIP = false, HourlyRate = 5.00, Status = "Available", LocationZone = "Main Hall", Description = "Standard table near the window." },
                new() { TableNumber = 2, Capacity = 6, IsVIP = false, HourlyRate = 6.00, Status = "Available", LocationZone = "Main Hall", Description = "Large table for bigger groups." },
                new() { TableNumber = 3, Capacity = 2, IsVIP = true, HourlyRate = 10.00, Status = "Available", LocationZone = "VIP Lounge", Description = "Intimate VIP table with premium service." },
                new() { TableNumber = 4, Capacity = 8, IsVIP = false, HourlyRate = 8.00, Status = "Available", LocationZone = "Back Room", Description = "Private back room table." },
                new() { TableNumber = 5, Capacity = 4, IsVIP = true, HourlyRate = 12.00, Status = "Available", LocationZone = "VIP Lounge", Description = "VIP lounge table with complimentary snacks." }
            };
            context.CafeTables.AddRange(tables);

            await context.SaveChangesAsync();
        }

        await SyncGameCatalogAsync(context);
    }

    /// <summary>
    /// Keeps the café's real game library in the database. Runs on every startup:
    /// adds catalog games that are missing (matched by title) and fills in a photo
    /// for existing games that have none. Never overwrites admin edits.
    /// Photos live in the client at /games/*.jpg (see public/games/credits.json).
    /// </summary>
    private static async Task SyncGameCatalogAsync(AppDbContext context)
    {
        var existing = context.BoardGames.ToList()
            .ToDictionary(g => g.Title.Trim().ToLowerInvariant());

        foreach (var game in GameCatalog)
        {
            if (existing.TryGetValue(game.Title.ToLowerInvariant(), out var current))
            {
                if (string.IsNullOrWhiteSpace(current.ImageUrl))
                    current.ImageUrl = game.ImageUrl;
            }
            else
            {
                context.BoardGames.Add(game);
            }
        }

        await context.SaveChangesAsync();
    }

    private static IEnumerable<BoardGame> GameCatalog => new List<BoardGame>
    {
        new() { Title = "Catan", Genre = "Strategy", MinPlayers = 3, MaxPlayers = 4, DifficultyLevel = "Medium", PlayTimeMinutes = 90, Condition = "Excellent", PricePerHour = 3.50, ImageUrl = "/games/catan.jpg",
                Description = "Trade, build and settle. Gather resources, build roads and towns, and race to 10 victory points on the island of Catan." },
        new() { Title = "Ticket to Ride", Genre = "Family", MinPlayers = 2, MaxPlayers = 5, DifficultyLevel = "Easy", PlayTimeMinutes = 60, Condition = "Good", PricePerHour = 2.50, ImageUrl = "/games/ticket-to-ride.jpg",
                Description = "Collect train cards and claim railway routes across the map to connect cities before your rivals." },
        new() { Title = "Pandemic", Genre = "Cooperative", MinPlayers = 2, MaxPlayers = 4, DifficultyLevel = "Hard", PlayTimeMinutes = 45, Condition = "Good", PricePerHour = 3.00, ImageUrl = "/games/pandemic.jpg",
                Description = "Work together as a team of specialists to stop four diseases from spreading across the world." },
        new() { Title = "Codenames", Genre = "Party", MinPlayers = 2, MaxPlayers = 8, DifficultyLevel = "Easy", PlayTimeMinutes = 15, Condition = "Excellent", PricePerHour = 2.00, ImageUrl = "/games/codenames.jpg",
                Description = "Two rival spymasters give one-word clues to help their team find their secret agents on the grid." },
        new() { Title = "Azul", Genre = "Abstract", MinPlayers = 2, MaxPlayers = 4, DifficultyLevel = "Medium", PlayTimeMinutes = 45, Condition = "Excellent", PricePerHour = 3.00, ImageUrl = "/games/azul.jpg",
                Description = "Draft colourful tiles and decorate the walls of the Royal Palace of Evora in this beautiful tile-laying game." },
        new() { Title = "Carcassonne", Genre = "Family", MinPlayers = 2, MaxPlayers = 5, DifficultyLevel = "Easy", PlayTimeMinutes = 35, Condition = "Good", PricePerHour = 2.50, ImageUrl = "/games/carcassonne.jpg",
                Description = "Build a medieval landscape tile by tile and place your meeples to claim cities, roads, monasteries and fields." },
        new() { Title = "Dixit", Genre = "Party", MinPlayers = 3, MaxPlayers = 6, DifficultyLevel = "Easy", PlayTimeMinutes = 30, Condition = "Excellent", PricePerHour = 2.50, ImageUrl = "/games/dixit.jpg",
                Description = "Tell a story about one of your dreamlike picture cards; the others must guess which card is yours." },
        new() { Title = "7 Wonders", Genre = "Strategy", MinPlayers = 3, MaxPlayers = 7, DifficultyLevel = "Medium", PlayTimeMinutes = 30, Condition = "Good", PricePerHour = 3.00, ImageUrl = "/games/7-wonders.jpg",
                Description = "Draft cards over three ages to grow an ancient civilisation, develop science and military, and build your wonder." },
        new() { Title = "Wingspan", Genre = "Strategy", MinPlayers = 1, MaxPlayers = 5, DifficultyLevel = "Medium", PlayTimeMinutes = 70, Condition = "Excellent", PricePerHour = 3.50, ImageUrl = "/games/wingspan.jpg",
                Description = "Attract birds to your wildlife preserves and chain their powers together in this award-winning engine-builder." },
        new() { Title = "Terraforming Mars", Genre = "Strategy", MinPlayers = 1, MaxPlayers = 5, DifficultyLevel = "Hard", PlayTimeMinutes = 120, Condition = "Good", PricePerHour = 4.00, ImageUrl = "/games/terraforming-mars.jpg",
                Description = "Lead a corporation making Mars habitable: raise the temperature and oxygen, place oceans and build cities." },
        new() { Title = "Dominion", Genre = "Card Game", MinPlayers = 2, MaxPlayers = 4, DifficultyLevel = "Medium", PlayTimeMinutes = 30, Condition = "Good", PricePerHour = 2.50, ImageUrl = "/games/dominion.jpg",
                Description = "The original deck-building game: start small and buy cards to grow your kingdom and gather victory points." },
        new() { Title = "Splendor", Genre = "Strategy", MinPlayers = 2, MaxPlayers = 4, DifficultyLevel = "Easy", PlayTimeMinutes = 30, Condition = "Excellent", PricePerHour = 2.50, ImageUrl = "/games/splendor.jpg",
                Description = "Collect gem tokens as a Renaissance merchant, buy mines and shops, and win the favour of nobles." },
        new() { Title = "Agricola", Genre = "Strategy", MinPlayers = 1, MaxPlayers = 4, DifficultyLevel = "Expert", PlayTimeMinutes = 120, Condition = "Good", PricePerHour = 4.00, ImageUrl = "/games/agricola.jpg",
                Description = "Grow a 17th-century farm: plough fields, raise animals, expand your house and feed your family every harvest." },
        new() { Title = "Hanabi", Genre = "Cooperative", MinPlayers = 2, MaxPlayers = 5, DifficultyLevel = "Easy", PlayTimeMinutes = 25, Condition = "Good", PricePerHour = 1.50, ImageUrl = "/games/hanabi.jpg",
                Description = "Put on a fireworks show together while holding your cards backwards: you can see everyone's hand but your own." },
        new() { Title = "Patchwork", Genre = "Abstract", MinPlayers = 2, MaxPlayers = 2, DifficultyLevel = "Easy", PlayTimeMinutes = 30, Condition = "Excellent", PricePerHour = 2.00, ImageUrl = "/games/patchwork.jpg",
                Description = "A two-player puzzle of buying fabric patches with buttons and time to sew the best quilt." },
        new() { Title = "Scrabble", Genre = "Word", MinPlayers = 2, MaxPlayers = 4, DifficultyLevel = "Easy", PlayTimeMinutes = 60, Condition = "Good", PricePerHour = 1.50, ImageUrl = "/games/scrabble.jpg",
                Description = "The classic crossword game: build words from letter tiles and hunt for double and triple word scores." },
        new() { Title = "Chess", Genre = "Abstract", MinPlayers = 2, MaxPlayers = 2, DifficultyLevel = "Hard", PlayTimeMinutes = 45, Condition = "Excellent", PricePerHour = 1.50, ImageUrl = "/games/chess.jpg",
                Description = "The timeless game of strategy. Our tournament-size Staunton set is ready for a friendly match." },
    };
}
