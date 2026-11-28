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
    /// and full description for existing games that have none. Never overwrites admin edits.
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
                if (string.IsNullOrWhiteSpace(current.FullDescription))
                    current.FullDescription = game.FullDescription;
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
        new() { Title = "Catan", Genre = "Strategy", MinPlayers = 3, MaxPlayers = 4, DifficultyLevel = "Medium", PlayTimeMinutes = 90, Condition = "Excellent", PricePerHour = 3.50, FullDescription = "Catan is a classic resource management and trading game set on a modular hex-tile island. Players collect wood, brick, wheat, sheep, and ore to build roads, settlements, and cities. Trading with other players is key — diplomacy and negotiation are just as important as strategy. No two games are ever the same thanks to the randomised board setup. A must-play for anyone new to modern board gaming.",
                ImageUrl = "/games/catan.jpg",
                Description = "Trade, build and settle. Gather resources, build roads and towns, and race to 10 victory points on the island of Catan." },
        new() { Title = "Ticket to Ride", Genre = "Family", MinPlayers = 2, MaxPlayers = 5, DifficultyLevel = "Easy", PlayTimeMinutes = 60, Condition = "Good", PricePerHour = 2.50, FullDescription = "Ticket to Ride is a cross-country train adventure where players collect sets of coloured train cards and use them to claim railway routes across a sprawling map. Secret destination tickets give each player hidden goals, and completing long routes scores big bonus points. Easy to learn in minutes but with surprising strategic depth, it is one of the best gateways into the hobby for families and new players.",
                ImageUrl = "/games/ticket-to-ride.jpg",
                Description = "Collect train cards and claim railway routes across the map to connect cities before your rivals." },
        new() { Title = "Pandemic", Genre = "Cooperative", MinPlayers = 2, MaxPlayers = 4, DifficultyLevel = "Hard", PlayTimeMinutes = 45, Condition = "Good", PricePerHour = 3.00, FullDescription = "Pandemic is a fully cooperative game where players take on specialist roles — Medic, Scientist, Dispatcher, and more — and work together to contain four deadly diseases spreading across the globe. Every turn the infection intensifies, and outbreaks can cascade out of control if the team does not plan carefully. Communication and coordination are essential. Win or lose together, every game tells a tense story of humanity fighting back.",
                ImageUrl = "/games/pandemic.jpg",
                Description = "Work together as a team of specialists to stop four diseases from spreading across the world." },
        new() { Title = "Codenames", Genre = "Party", MinPlayers = 2, MaxPlayers = 8, DifficultyLevel = "Easy", PlayTimeMinutes = 15, Condition = "Excellent", PricePerHour = 2.00, FullDescription = "Codenames is a clever word-association party game for two rival teams. A grid of 25 codename cards lies on the table, and each team's spymaster knows which words belong to their agents. Spymasters give one-word clues to lead their teammates to the right cards — but one wrong guess and you might hand victory to the other side, or worse, uncover the assassin. Fast, funny, and perfect for large groups of any experience level.",
                ImageUrl = "/games/codenames.jpg",
                Description = "Two rival spymasters give one-word clues to help their team find their secret agents on the grid." },
        new() { Title = "Azul", Genre = "Abstract", MinPlayers = 2, MaxPlayers = 4, DifficultyLevel = "Medium", PlayTimeMinutes = 45, Condition = "Excellent", PricePerHour = 3.00, FullDescription = "Azul is an elegant tile-drafting game inspired by the decorative azulejo tiles of Portuguese palaces. Players take turns selecting colourful tiles from shared factory displays and placing them on their personal player boards to complete rows and patterns. Points are scored for completed lines and bonus patterns, but unplaced tiles incur penalties. With gorgeous components and satisfying tactical choices, Azul appeals equally to casual players and strategic thinkers.",
                ImageUrl = "/games/azul.jpg",
                Description = "Draft colourful tiles and decorate the walls of the Royal Palace of Evora in this beautiful tile-laying game." },
        new() { Title = "Carcassonne", Genre = "Family", MinPlayers = 2, MaxPlayers = 5, DifficultyLevel = "Easy", PlayTimeMinutes = 35, Condition = "Good", PricePerHour = 2.50, FullDescription = "Carcassonne is a tile-laying classic set in the south of France. Each turn you draw a landscape tile and add it to the growing map, extending cities, roads, monasteries and fields. Then you may place one of your meeples on the tile to claim a feature and score it once it is complete. Deciding when to commit your limited meeples — and when to sneak into an opponent's city — is the heart of the game. Quick to teach and endlessly replayable.",
                ImageUrl = "/games/carcassonne.jpg",
                Description = "Build a medieval landscape tile by tile and place your meeples to claim cities, roads, monasteries and fields." },
        new() { Title = "Dixit", Genre = "Party", MinPlayers = 3, MaxPlayers = 6, DifficultyLevel = "Easy", PlayTimeMinutes = 30, Condition = "Excellent", PricePerHour = 2.50, FullDescription = "Dixit is a storytelling game of beautifully illustrated, dreamlike cards. Each round the storyteller picks a card from their hand and gives a clue: a word, a sentence, a sound or even a song. Everyone else secretly chooses a card from their own hand that fits the clue, the cards are shuffled, and players vote for the storyteller's card. Be too obvious or too obscure and nobody scores, so the best clues are somewhere in between. Wonderful for creative groups and families.",
                ImageUrl = "/games/dixit.jpg",
                Description = "Tell a story about one of your dreamlike picture cards; the others must guess which card is yours." },
        new() { Title = "7 Wonders", Genre = "Strategy", MinPlayers = 3, MaxPlayers = 7, DifficultyLevel = "Medium", PlayTimeMinutes = 30, Condition = "Good", PricePerHour = 3.00, FullDescription = "7 Wonders takes you through three ages of an ancient civilisation in about half an hour, no matter how many players. Every round you pick one card from your hand and pass the rest along, building resources, trading with your neighbours, raising armies, advancing science and constructing your wonder. Everyone plays at the same time, so the game stays fast even with seven players. Many different paths lead to victory.",
                ImageUrl = "/games/7-wonders.jpg",
                Description = "Draft cards over three ages to grow an ancient civilisation, develop science and military, and build your wonder." },
        new() { Title = "Wingspan", Genre = "Strategy", MinPlayers = 1, MaxPlayers = 5, DifficultyLevel = "Medium", PlayTimeMinutes = 70, Condition = "Excellent", PricePerHour = 3.50, FullDescription = "Wingspan is a relaxing yet competitive engine-building game about birds. Players are bird enthusiasts attracting species to their forest, grassland and wetland habitats. Each bird card has real facts and a unique power, and as your preserve grows those powers chain together to gather food, lay eggs and draw more cards. Lovely artwork, a birdfeeder dice tower and pastel eggs make it as beautiful as it is clever. Winner of the Kennerspiel des Jahres in 2019.",
                ImageUrl = "/games/wingspan.jpg",
                Description = "Attract birds to your wildlife preserves and chain their powers together in this award-winning engine-builder." },
        new() { Title = "Terraforming Mars", Genre = "Strategy", MinPlayers = 1, MaxPlayers = 5, DifficultyLevel = "Hard", PlayTimeMinutes = 120, Condition = "Good", PricePerHour = 4.00, FullDescription = "In Terraforming Mars, players run competing corporations working to make the red planet habitable. Raise the temperature, increase the oxygen level and place ocean tiles while building cities, forests and an economy from over two hundred unique project cards. Every corporation plays differently and every game tells a new story of the colonisation of Mars. A deep, rewarding strategy game for players who enjoy long-term planning.",
                ImageUrl = "/games/terraforming-mars.jpg",
                Description = "Lead a corporation making Mars habitable: raise the temperature and oxygen, place oceans and build cities." },
        new() { Title = "Dominion", Genre = "Card Game", MinPlayers = 2, MaxPlayers = 4, DifficultyLevel = "Medium", PlayTimeMinutes = 30, Condition = "Good", PricePerHour = 2.50, FullDescription = "Dominion is the game that invented deck-building. Everyone starts with the same small deck of copper coins and estates. Each turn you play actions, spend your treasure and buy new cards from a shared supply to make your deck stronger, while also collecting victory points that clog it up. With ten kingdom cards chosen from a larger pool, the strategy changes every game. Fast, tactical and very replayable.",
                ImageUrl = "/games/dominion.jpg",
                Description = "The original deck-building game: start small and buy cards to grow your kingdom and gather victory points." },
        new() { Title = "Splendor", Genre = "Strategy", MinPlayers = 2, MaxPlayers = 4, DifficultyLevel = "Easy", PlayTimeMinutes = 30, Condition = "Excellent", PricePerHour = 2.50, FullDescription = "In Splendor you are a Renaissance gem merchant. Take gem tokens, then spend them to buy development cards: mines, transport and shops that give you permanent gem discounts and prestige points. As your engine grows, the most valuable cards and the visiting nobles come within reach. The rules fit on a single page, but the race for the best cards keeps every turn tense. A perfect quick game for two to four players.",
                ImageUrl = "/games/splendor.jpg",
                Description = "Collect gem tokens as a Renaissance merchant, buy mines and shops, and win the favour of nobles." },
        new() { Title = "Agricola", Genre = "Strategy", MinPlayers = 1, MaxPlayers = 4, DifficultyLevel = "Expert", PlayTimeMinutes = 120, Condition = "Good", PricePerHour = 4.00, FullDescription = "Agricola is a celebrated worker-placement game about farming in 17th-century Europe. Starting with a small hut and two family members, you plough fields, sow grain and vegetables, fence pastures, raise sheep, boar and cattle, and renovate your home. Every few rounds a harvest arrives and your family must be fed. With hundreds of occupation and improvement cards, no two farms are ever the same. A heavy, satisfying challenge for experienced players.",
                ImageUrl = "/games/agricola.jpg",
                Description = "Grow a 17th-century farm: plough fields, raise animals, expand your house and feed your family every harvest." },
        new() { Title = "Hanabi", Genre = "Cooperative", MinPlayers = 2, MaxPlayers = 5, DifficultyLevel = "Easy", PlayTimeMinutes = 25, Condition = "Good", PricePerHour = 1.50, FullDescription = "Hanabi is a cooperative card game where the team tries to put on the perfect fireworks show. The twist: you hold your cards facing away from you, so you can see everyone's hand except your own. On your turn you give a limited hint, play a card or discard one, and the group must build each colour of firework in order from one to five. Clear communication and good memory are everything. Winner of the Spiel des Jahres in 2013.",
                ImageUrl = "/games/hanabi.jpg",
                Description = "Put on a fireworks show together while holding your cards backwards: you can see everyone's hand but your own." },
        new() { Title = "Patchwork", Genre = "Abstract", MinPlayers = 2, MaxPlayers = 2, DifficultyLevel = "Easy", PlayTimeMinutes = 30, Condition = "Excellent", PricePerHour = 2.00, FullDescription = "Patchwork is a two-player puzzle game about sewing the most beautiful quilt. Players buy fabric patches of different shapes using buttons and time, then fit them onto their 9×9 quilt board. Some patches earn button income during the game, and empty squares cost points at the end. Since time is a resource, whoever is behind on the time track takes the next turn. Short, clever and very satisfying.",
                ImageUrl = "/games/patchwork.jpg",
                Description = "A two-player puzzle of buying fabric patches with buttons and time to sew the best quilt." },
        new() { Title = "Scrabble", Genre = "Word", MinPlayers = 2, MaxPlayers = 4, DifficultyLevel = "Easy", PlayTimeMinutes = 60, Condition = "Good", PricePerHour = 1.50, FullDescription = "Scrabble is the classic crossword board game. Players draw letter tiles and take turns forming words on the 15×15 board, connecting to words already played. Each letter has a point value, and premium squares double or triple letters and words. Use all seven tiles in one turn for a big bonus. A timeless game for word lovers, played in over a hundred countries.",
                ImageUrl = "/games/scrabble.jpg",
                Description = "The classic crossword game: build words from letter tiles and hunt for double and triple word scores." },
        new() { Title = "Chess", Genre = "Abstract", MinPlayers = 2, MaxPlayers = 2, DifficultyLevel = "Hard", PlayTimeMinutes = 45, Condition = "Excellent", PricePerHour = 1.50, FullDescription = "Chess is the timeless two-player strategy game played on an 8×8 board. Each side commands sixteen pieces — king, queen, rooks, bishops, knights and pawns — and the goal is to checkmate the opponent's king. Easy to learn the moves, a lifetime to master. Our tournament-size Staunton set and board are ready for a friendly match or a serious game.",
                ImageUrl = "/games/chess.jpg",
                Description = "The timeless game of strategy. Our tournament-size Staunton set is ready for a friendly match." },
    };
}
