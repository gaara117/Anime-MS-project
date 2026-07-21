create database AnimeManagementSystem

use AnimeManagementSystem

CREATE TABLE Studios (
    StudioID INT IDENTITY(1,1) PRIMARY KEY,
    StudioName VARCHAR(100) NOT NULL,
    FoundedYear INT,
    Country VARCHAR(50) DEFAULT 'Japan'
);


CREATE TABLE Anime (
    AnimeID INT IDENTITY(1,1) PRIMARY KEY,
    Title VARCHAR(250) NOT NULL,
    Description TEXT,
    Episodes INT DEFAULT 0,
    ReleaseYear INT,
    Rating DECIMAL(3,1), -- Tusaale: 9.2
    StudioID INT,        -- Foreign Key link to Studios Table
    CONSTRAINT FK_Anime_Studios FOREIGN KEY (StudioID) REFERENCES Studios(StudioID) ON DELETE SET NULL
);

CREATE TABLE Genres (
    GenreID INT IDENTITY(1,1) PRIMARY KEY,
    GenreName VARCHAR(50) NOT NULL UNIQUE
);

CREATE TABLE AnimeGenres (
    AnimeID INT,
    GenreID INT,
    PRIMARY KEY (AnimeID, GenreID),
    CONSTRAINT FK_AnimeGenres_Anime FOREIGN KEY (AnimeID) REFERENCES Anime(AnimeID) ON DELETE CASCADE,
    CONSTRAINT FK_AnimeGenres_Genres FOREIGN KEY (GenreID) REFERENCES Genres(GenreID) ON DELETE CASCADE
);

CREATE TABLE Users (
    UserID INT IDENTITY(1,1) PRIMARY KEY,
    Username VARCHAR(50) NOT NULL UNIQUE,
    Email VARCHAR(100) NOT NULL UNIQUE,
    PasswordHash VARCHAR(255) NOT NULL, -- Waxaa lagu kaydin doonaa password-ka oo qarsoon (hashed)
    Role VARCHAR(20) DEFAULT 'User',    -- Admin ama User
    IsSuspended BIT NOT NULL DEFAULT 0  -- Admin ayaa Suspend/Unsuspend gareeya (fiiri UserController)
);

CREATE TABLE Favorites (
    FavoriteID INT IDENTITY(1,1) PRIMARY KEY,
    UserID INT NOT NULL,
    AnimeID INT NOT NULL,
    AddedDate DATETIME DEFAULT GETDATE(),
    CONSTRAINT FK_Favorites_Users FOREIGN KEY (UserID) REFERENCES Users(UserID) ON DELETE CASCADE,
    CONSTRAINT FK_Favorites_Anime FOREIGN KEY (AnimeID) REFERENCES Anime(AnimeID) ON DELETE CASCADE,
    -- Waxaan ku darnay UNIQUE si aanu user-ku hal anime laba jeer u keydsan
    CONSTRAINT UQ_User_Anime UNIQUE (UserID, AnimeID)
);

CREATE TABLE Reviews (
    ReviewID INT IDENTITY(1,1) PRIMARY KEY,
    UserID INT NOT NULL,
    AnimeID INT NOT NULL,
    Rating DECIMAL(2,1) CHECK (Rating BETWEEN 1.0 AND 10.0),
    Comment TEXT,
    ReviewDate DATETIME DEFAULT GETDATE(),
    CONSTRAINT FK_Reviews_Users FOREIGN KEY (UserID) REFERENCES Users(UserID) ON DELETE CASCADE,
    CONSTRAINT FK_Reviews_Anime FOREIGN KEY (AnimeID) REFERENCES Anime(AnimeID) ON DELETE CASCADE
);

-- ============================================================
-- CHARACTERS (cusub — loo baahan yahay Character.jsx + "You may like")
-- ============================================================
CREATE TABLE Characters (
    CharacterID INT IDENTITY(1,1) PRIMARY KEY,
    Name VARCHAR(100) NOT NULL,
    Description TEXT,
    Role VARCHAR(50),          -- Main, Supporting, Antagonist, iwm.
    ImageUrl VARCHAR(500),
    AnimeID INT NOT NULL,
    CONSTRAINT FK_Characters_Anime FOREIGN KEY (AnimeID) REFERENCES Anime(AnimeID) ON DELETE CASCADE
);

CREATE TABLE CharacterFavorites (
    CharacterFavoriteID INT IDENTITY(1,1) PRIMARY KEY,
    UserID INT NOT NULL,
    CharacterID INT NOT NULL,
    AddedDate DATETIME DEFAULT GETDATE(),
    CONSTRAINT FK_CharacterFavorites_Users FOREIGN KEY (UserID) REFERENCES Users(UserID) ON DELETE CASCADE,
    CONSTRAINT FK_CharacterFavorites_Characters FOREIGN KEY (CharacterID) REFERENCES Characters(CharacterID) ON DELETE CASCADE,
    CONSTRAINT UQ_User_Character UNIQUE (UserID, CharacterID)
);

INSERT INTO Studios (StudioName, FoundedYear) VALUES ('MAPPA', 2011), ('Madhouse', 1972);

-- Insert Genres
INSERT INTO Genres (GenreName) VALUES ('Action'), ('Fantasy'), ('Thriller');

-- Insert Anime (Xiriir la leh StudioID 1 oo ah MAPPA)
INSERT INTO Anime (Title, Description, Episodes, ReleaseYear, Rating, StudioID) 
VALUES ('Attack on Titan', 'Humans fight against giant humanoid creatures.', 87, 2013, 9.1, 1);

-- Link Anime to Genres (Attack on Titan is Action and Fantasy)
-- AnimeID = 1, GenreID = 1 (Action) and GenreID = 2 (Fantasy)
INSERT INTO AnimeGenres (AnimeID, GenreID) VALUES (1, 1), (1, 2);

-- Anime dheeraad ah oo isku Genre wadaaga Attack on Titan (Action/Fantasy) —
-- si "You May Like" (recommendations-ka AnimeDetails.jsx) uu wax u soo bandhigo.
INSERT INTO Anime (Title, Description, Episodes, ReleaseYear, Rating, StudioID)
VALUES
    ('Jujutsu Kaisen', 'A boy swallows a cursed talisman and joins a secret organization of sorcerers.', 24, 2020, 8.8, 1),
    ('Demon Slayer', 'A young boy becomes a demon slayer to save his sister and avenge his family.', 26, 2019, 8.9, 2);

-- Jujutsu Kaisen = AnimeID 2 (Action, Fantasy) | Demon Slayer = AnimeID 3 (Action, Fantasy)
INSERT INTO AnimeGenres (AnimeID, GenreID) VALUES (2, 1), (2, 2), (3, 1), (3, 2);

-- Characters — saddexda anime ee horey loo geliyay
INSERT INTO Characters (Name, Description, Role, ImageUrl, AnimeID) VALUES
    ('Eren Yeager', 'A determined young man who vows to wipe out the Titans after they destroy his home.', 'Main', NULL, 1),
    ('Mikasa Ackerman', 'Eren''s adoptive sister and one of the most skilled fighters humanity has.', 'Main', NULL, 1),
    ('Levi Ackerman', 'Humanity''s strongest soldier, known for his brutal efficiency against Titans.', 'Supporting', NULL, 1),
    ('Yuji Itadori', 'A high schooler who becomes the host of a powerful curse to save his friends.', 'Main', NULL, 2),
    ('Satoru Gojo', 'The strongest jujutsu sorcerer alive, known for his overwhelming power and confidence.', 'Supporting', NULL, 2),
    ('Tanjiro Kamado', 'A kind-hearted boy who becomes a demon slayer to turn his sister back into a human.', 'Main', NULL, 3),
    ('Nezuko Kamado', 'Tanjiro''s younger sister, turned into a demon but still protective of humans.', 'Main', NULL, 3);

-- ============================================================
-- USERS — password-yada waa BCrypt hash (cost 11), MA AHA qoraal cad.
-- ============================================================

-- Admin-ka rasmiga ah ee nidaamka. Email: group7@gmail.com | Password: ca231
-- (AuthController wuxuu ku xakameeyaa in Role='Admin' uu had iyo jeer isku
-- xirnaado email-kan oo kaliya — fiiri Controllers/AuthController.cs)
INSERT INTO Users (Username, Email, PasswordHash, Role)
VALUES ('Group 7 Admin', 'group7@gmail.com', '$2b$11$3Wl8ZKrWd.Ji.ab/IMA7meIlQPB5GY9Nak0ucHDTNAW61UqGfqNj.', 'Admin');

-- User caadi ah (Role='User' — HA ka dhigin 'Admin' si kale, kaliya group7@gmail.com
-- ayaa markaa loo aqoonsan doonaa Admin, fiiri comment-ka kore).
-- Password: shaafaa7799
INSERT INTO Users (Username, Email, PasswordHash, Role)
VALUES ('Shafie ahmed', 'Shafie@gmail.com', '$2b$11$dYrpDcyL9tGAxW57FaTIOOprrzp6ndW8vBLV7oWSkxI/fur6Uj9ze', 'User');

INSERT INTO Reviews (UserID, AnimeID, Rating, Comment) 
VALUES (2, 1, 9.5, 'Anime aad u xiiso badan!');

INSERT INTO Favorites (UserID, AnimeID) 
VALUES (2, 1);

select * from Anime
select * from AnimeGenres
select PasswordHash,Email from Users
select * from Users
select * from Studios
select * from Genres
select * from Reviews
select * from Favorites
select * from Characters
select * from CharacterFavorites
