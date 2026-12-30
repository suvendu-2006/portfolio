export interface NetflixEpisode {
  id: string;
  season: number;
  episode: number;
  title: string;
  runtime: number;
  rating: number;
  suggestionScore: number;
  airdate: string;
  summary: string;
  image: string;
}

export interface NetflixSeriesData {
  id: string;
  slug: string;
  title: string;
  heroImage: string;
  logline: string;
  matchPct: number;
  creators: string[];
  cast: string[];
  moods: string[];
  audioSpecs: string[];
  totalEpisodes: number;
  totalSeasons: number;
  maturity: string;
  years: string;
  genres: string[];
  episodes: NetflixEpisode[];
}

export const NETFLIX_SERIES_BY_ID: Record<string, NetflixSeriesData> = {
  "more:dark": {
    "id": "more:dark",
    "slug": "dark",
    "title": "Dark",
    "heroImage": "/images/more/episodes/dark-hero.jpg",
    "logline": "A missing child sets four families on a frantic hunt for answers as they unearth a mind-bending mystery that spans three generations.",
    "matchPct": 98,
    "creators": ["Baran bo Odar", "Jantje Friese"],
    "cast": ["Louis Hofmann", "Lisa Vicari", "Andreas Pietschmann", "Karoline Eichhorn"],
    "moods": ["Mind-Bending", "Ominous", "Sci-Fi Thriller"],
    "audioSpecs": ["Ultra HD 4K", "Dolby Vision", "5.1"],
    "totalEpisodes": 26,
    "totalSeasons": 3,
    "maturity": "TV-MA",
    "years": "2017–2020",
    "genres": [
      "Sci-Fi Thriller",
      "Mystery",
      "German"
    ],
    "episodes": [
      {
        "id": "s01e01",
        "season": 1,
        "episode": 1,
        "title": "Geheimnisse",
        "runtime": 52,
        "rating": 8.1,
        "suggestionScore": 81,
        "airdate": "2017-12-01",
        "summary": "In 2019, a local boy's disappearance stokes fear in the residents of Winden, a small German town with a strange and tragic history.",
        "image": "/images/more/episodes/dark/s01e01.jpg"
      },
      {
        "id": "s01e02",
        "season": 1,
        "episode": 2,
        "title": "Lügen",
        "runtime": 45,
        "rating": 7.9,
        "suggestionScore": 79,
        "airdate": "2017-12-01",
        "summary": "When a grim discovery leaves the police baffled, Ulrich seeks a search warrant for the power plant. A mysterious stranger checks into the hotel.",
        "image": "/images/more/episodes/dark/s01e02.jpg"
      },
      {
        "id": "s01e03",
        "season": 1,
        "episode": 3,
        "title": "Gestern und Heute",
        "runtime": 46,
        "rating": 8,
        "suggestionScore": 80,
        "airdate": "2017-12-01",
        "summary": "It's 1986, and Ulrich's brother, Mads, has been missing for a month. Confusion reigns as past and present intertwine.",
        "image": "/images/more/episodes/dark/s01e03.jpg"
      },
      {
        "id": "s01e04",
        "season": 1,
        "episode": 4,
        "title": "Doppelleben",
        "runtime": 48,
        "rating": 8,
        "suggestionScore": 80,
        "airdate": "2017-12-01",
        "summary": "Bizarre occurrences give Charlotte a sense of déjà vu, and she suspects Peter is hiding something. Franziska snaps when Magnus confronts her.",
        "image": "/images/more/episodes/dark/s01e04.jpg"
      },
      {
        "id": "s01e05",
        "season": 1,
        "episode": 5,
        "title": "Wahrheiten",
        "runtime": 46,
        "rating": 8.3,
        "suggestionScore": 97,
        "airdate": "2017-12-01",
        "summary": "Hannah takes her obsession with Ulrich too far. The stranger asks Regina to deliver an important package. Martha is torn between Jonas and Bartosz.",
        "image": "/images/more/episodes/dark/s01e05.jpg"
      },
      {
        "id": "s01e06",
        "season": 1,
        "episode": 6,
        "title": "Sic Mundus Creatus Est",
        "runtime": 51,
        "rating": 8.4,
        "suggestionScore": 84,
        "airdate": "2017-12-01",
        "summary": "Ulrich looks to the past for answers and dredges up disturbing family secrets. Armed with new tools, Jonas probes the cave's murky depths.",
        "image": "/images/more/episodes/dark/s01e06.jpg"
      },
      {
        "id": "s01e07",
        "season": 1,
        "episode": 7,
        "title": "Kreuzwege",
        "runtime": 52,
        "rating": 8.5,
        "suggestionScore": 85,
        "airdate": "2017-12-01",
        "summary": "Ulrich questions a frail and frightened Helge in the nursing home. Jonas searches for Mikkel, but the stranger warns him about meddling with the past.",
        "image": "/images/more/episodes/dark/s01e07.jpg"
      },
      {
        "id": "s01e08",
        "season": 1,
        "episode": 8,
        "title": "Was man sät, das wird man ernten",
        "runtime": 50,
        "rating": 8.7,
        "suggestionScore": 91,
        "airdate": "2017-12-01",
        "summary": "In 1953, the disfigured bodies of two boys are exhumed at a construction site, the future location of Winden's nuclear power plant.",
        "image": "/images/more/episodes/dark/s01e08.jpg"
      },
      {
        "id": "s01e09",
        "season": 1,
        "episode": 9,
        "title": "Alles ist jetzt",
        "runtime": 55,
        "rating": 8.6,
        "suggestionScore": 86,
        "airdate": "2017-12-01",
        "summary": "Ulrich runs afoul of the law, Helge tries to dodge Egon Tiedemann, Claudia harnesses the cave's powers, and Katharina lashes out at Hannah.",
        "image": "/images/more/episodes/dark/s01e09.jpg"
      },
      {
        "id": "s01e10",
        "season": 1,
        "episode": 10,
        "title": "Alpha und Omega",
        "runtime": 57,
        "rating": 8.6,
        "suggestionScore": 94,
        "airdate": "2017-12-01",
        "summary": "Peter gets a shock. Jonas learns the truth about his family, but there are more surprises still to come. Helge makes a sacrifice.",
        "image": "/images/more/episodes/dark/s01e10.jpg"
      },
      {
        "id": "s02e01",
        "season": 2,
        "episode": 1,
        "title": "Anfänge und Enden",
        "runtime": 54,
        "rating": 8,
        "suggestionScore": 80,
        "airdate": "2019-06-21",
        "summary": "Six months after the disappearances, the police form a task force. In 2052, Jonas learns that most of Winden perished in an apocalyptic event.",
        "image": "/images/more/episodes/dark/s02e01.jpg"
      },
      {
        "id": "s02e02",
        "season": 2,
        "episode": 2,
        "title": "Dunkle Materie",
        "runtime": 55,
        "rating": 8.5,
        "suggestionScore": 85,
        "airdate": "2019-06-21",
        "summary": "Clausen and Charlotte interview Regina. The Stranger takes Hannah to 1987, where Claudia has an unnerving encounter and Egon visits an old nemesis.",
        "image": "/images/more/episodes/dark/s02e02.jpg"
      },
      {
        "id": "s02e03",
        "season": 2,
        "episode": 3,
        "title": "Gespenster",
        "runtime": 56,
        "rating": 8.5,
        "suggestionScore": 85,
        "airdate": "2019-06-21",
        "summary": "In 1954, a missing Helge returns, but he'll only speak to Noah. In 1987, Claudia brings the time machine to Tannhaus, and Egon questions Ulrich again.",
        "image": "/images/more/episodes/dark/s02e03.jpg"
      },
      {
        "id": "s02e04",
        "season": 2,
        "episode": 4,
        "title": "Die Reisenden",
        "runtime": 61,
        "rating": 8.6,
        "suggestionScore": 86,
        "airdate": "2019-06-21",
        "summary": "Jonas meets an ominous figure. While the kids comb the cave for answers, the adults gather in the bunker to share what they know about the travelers.",
        "image": "/images/more/episodes/dark/s02e04.jpg"
      },
      {
        "id": "s02e05",
        "season": 2,
        "episode": 5,
        "title": "Vom Suchen und Finden",
        "runtime": 56,
        "rating": 8.4,
        "suggestionScore": 84,
        "airdate": "2019-06-21",
        "summary": "In 1987, Ulrich seizes an opportunity. The kids return to the cave with the time machine, and Jonas learns of a loophole that could change the future.",
        "image": "/images/more/episodes/dark/s02e05.jpg"
      },
      {
        "id": "s02e06",
        "season": 2,
        "episode": 6,
        "title": "Ein unendlicher Kreis",
        "runtime": 55,
        "rating": 8.6,
        "suggestionScore": 99,
        "airdate": "2019-06-21",
        "summary": "Armed with a plan to prevent the apocalypse, Jonas travels to 2019. During the Nielsens' anniversary party, Ulrich sneaks off with Hannah.",
        "image": "/images/more/episodes/dark/s02e06.jpg"
      },
      {
        "id": "s02e07",
        "season": 2,
        "episode": 7,
        "title": "Der weiße Teufel",
        "runtime": 58,
        "rating": 8.6,
        "suggestionScore": 96,
        "airdate": "2019-06-21",
        "summary": "Martha meets the Stranger and learns his true identity. Claudia tries to prevent Egon's death in 1987. Hannah travels to 1954 to see Ulrich.",
        "image": "/images/more/episodes/dark/s02e07.jpg"
      },
      {
        "id": "s02e08",
        "season": 2,
        "episode": 8,
        "title": "Enden und Anfänge",
        "runtime": 58,
        "rating": 8.5,
        "suggestionScore": 93,
        "airdate": "2019-06-21",
        "summary": "On the day of the apocalypse, Clausen executes a search warrant at the power plant as Jonas and Claudia use the time machine to connect past and future.",
        "image": "/images/more/episodes/dark/s02e08.jpg"
      },
      {
        "id": "s03e01",
        "season": 3,
        "episode": 1,
        "title": "Déjà-vu",
        "runtime": 62,
        "rating": 8.1,
        "suggestionScore": 81,
        "airdate": "2020-06-27",
        "summary": "In 2019, Jonas emerges from the cave into a strange but familiar world: the town of Winden, reeling from the recent disappearance of a young boy.",
        "image": "/images/more/episodes/dark/s03e01.jpg"
      },
      {
        "id": "s03e02",
        "season": 3,
        "episode": 2,
        "title": "Die Überlebende",
        "runtime": 60,
        "rating": 7.9,
        "suggestionScore": 79,
        "airdate": "2020-06-27",
        "summary": "Martha travels to 1888 to warn her friends about the 2020 disaster. Winden residents past and present search for their missing loved ones.",
        "image": "/images/more/episodes/dark/s03e02.jpg"
      },
      {
        "id": "s03e03",
        "season": 3,
        "episode": 3,
        "title": "Adam und Eva",
        "runtime": 57,
        "rating": 8.3,
        "suggestionScore": 83,
        "airdate": "2020-06-27",
        "summary": "Charlotte and Ulrich try to piece together what happened in the bunker. In different times and worlds, Jonas and Martha work to gain each other's trust.",
        "image": "/images/more/episodes/dark/s03e03.jpg"
      },
      {
        "id": "s03e04",
        "season": 3,
        "episode": 4,
        "title": "Der Ursprung",
        "runtime": 64,
        "rating": 8,
        "suggestionScore": 80,
        "airdate": "2020-06-27",
        "summary": "Martha and Jonas travel to 2052 and get a glimpse of a grim future. In 1954, two residents of Winden go missing, and Hannah receives surprising news.",
        "image": "/images/more/episodes/dark/s03e04.jpg"
      },
      {
        "id": "s03e05",
        "season": 3,
        "episode": 5,
        "title": "Leben und Tod",
        "runtime": 64,
        "rating": 8.2,
        "suggestionScore": 92,
        "airdate": "2020-06-27",
        "summary": "In 2020, a visitor delivers a warning to Claudia. The day before the apocalypse, Jonas begins to question Eva's motives.",
        "image": "/images/more/episodes/dark/s03e05.jpg"
      },
      {
        "id": "s03e06",
        "season": 3,
        "episode": 6,
        "title": "Licht und Schatten",
        "runtime": 59,
        "rating": 8.1,
        "suggestionScore": 81,
        "airdate": "2020-06-27",
        "summary": "Adam holds Martha captive in 2020. On the day of the apocalypse, an increasingly frantic Martha begs Bartosz for his help.",
        "image": "/images/more/episodes/dark/s03e06.jpg"
      },
      {
        "id": "s03e07",
        "season": 3,
        "episode": 7,
        "title": "Zwischen der Zeit",
        "runtime": 69,
        "rating": 8.2,
        "suggestionScore": 95,
        "airdate": "2020-06-27",
        "summary": "Across three centuries, Winden's residents continue their desperate quest to alter their fate and save their loved ones.",
        "image": "/images/more/episodes/dark/s03e07.jpg"
      },
      {
        "id": "s03e08",
        "season": 3,
        "episode": 8,
        "title": "Das Paradies",
        "runtime": 73,
        "rating": 8.3,
        "suggestionScore": 98,
        "airdate": "2020-06-27",
        "summary": "Claudia reveals to Adam how everything is connected — and how he can destroy the knot.",
        "image": "/images/more/episodes/dark/s03e08.jpg"
      }
    ]
  },
  "more:sex-education": {
    "id": "more:sex-education",
    "slug": "sex-education",
    "title": "Sex Education",
    "heroImage": "/images/more/episodes/sex-education-hero.jpg",
    "logline": "Insecure Otis has all the answers when it comes to sex advice, thanks to his therapist mom. So rebel Maeve proposes a school sex-therapy clinic.",
    "matchPct": 96,
    "creators": ["Laurie Nunn"],
    "cast": ["Asa Butterfield", "Gillian Anderson", "Ncuti Gatwa", "Emma Mackey"],
    "moods": ["Witty", "Heartfelt", "Quirky"],
    "audioSpecs": ["Ultra HD 4K", "Dolby Atmos", "5.1"],
    "totalEpisodes": 32,
    "totalSeasons": 4,
    "maturity": "TV-MA",
    "years": "2019–2023",
    "genres": [
      "Comedy Drama",
      "Teen",
      "British"
    ],
    "episodes": [
      {
        "id": "s01e01",
        "season": 1,
        "episode": 1,
        "title": "Episode 1",
        "runtime": 52,
        "rating": 7.9,
        "suggestionScore": 91,
        "airdate": "2019-01-11",
        "summary": "Despite the ministrations of sex therapist mom Jean and encouragement from pal Eric, Otis worries that he can't get it on. He's not the only one.",
        "image": "/images/more/episodes/sex-education/s01e01.jpg"
      },
      {
        "id": "s01e02",
        "season": 1,
        "episode": 2,
        "title": "Episode 2",
        "runtime": 50,
        "rating": 8.5,
        "suggestionScore": 85,
        "airdate": "2019-01-11",
        "summary": "Egged on by Maeve -- and finding that dispensing sex tips is tougher than he thought -- Otis tries offering free advice at a classmate's house party.",
        "image": "/images/more/episodes/sex-education/s01e02.jpg"
      },
      {
        "id": "s01e03",
        "season": 1,
        "episode": 3,
        "title": "Episode 3",
        "runtime": 51,
        "rating": 8.5,
        "suggestionScore": 85,
        "airdate": "2019-01-11",
        "summary": "Otis' clinic achieves liftoff, as does his attraction to Maeve, who unexpectedly asks him for help. Eric swings off on his own and fields a come-on.",
        "image": "/images/more/episodes/sex-education/s01e03.jpg"
      },
      {
        "id": "s01e04",
        "season": 1,
        "episode": 4,
        "title": "Episode 4",
        "runtime": 47,
        "rating": 8.3,
        "suggestionScore": 83,
        "airdate": "2019-01-11",
        "summary": "Eric realizes Otis has fallen for Maeve. But the young sex therapist finds himself torn when hot guy Jackson seeks help with his secret crush.",
        "image": "/images/more/episodes/sex-education/s01e04.jpg"
      },
      {
        "id": "s01e05",
        "season": 1,
        "episode": 5,
        "title": "Episode 5",
        "runtime": 47,
        "rating": 8,
        "suggestionScore": 98,
        "airdate": "2019-01-11",
        "summary": "An explicit pic puts a mean girl on the spot. Maeve wants to track down the shaming culprit, forcing Otis to make a tough choice on an important day.",
        "image": "/images/more/episodes/sex-education/s01e05.jpg"
      },
      {
        "id": "s01e06",
        "season": 1,
        "episode": 6,
        "title": "Episode 6",
        "runtime": 50,
        "rating": 8.2,
        "suggestionScore": 82,
        "airdate": "2019-01-11",
        "summary": "Eric's trauma isolates him, and Maeve's essay wins a prize. Otis tries to hook up with Lily, but his deep-seated issues get in the way.",
        "image": "/images/more/episodes/sex-education/s01e06.jpg"
      },
      {
        "id": "s01e07",
        "season": 1,
        "episode": 7,
        "title": "Episode 7",
        "runtime": 52,
        "rating": 8.5,
        "suggestionScore": 94,
        "airdate": "2019-01-11",
        "summary": "The big dance brings out the best, and the drama, in Moordale's student body. Otis finds a date, Maeve gets her dress, and Eric returns with style.",
        "image": "/images/more/episodes/sex-education/s01e07.jpg"
      },
      {
        "id": "s01e08",
        "season": 1,
        "episode": 8,
        "title": "Episode 8",
        "runtime": 53,
        "rating": 8.5,
        "suggestionScore": 97,
        "airdate": "2019-01-11",
        "summary": "Otis feels violated by Jean's new book, and Maeve takes the fall for her brother. Eric serves detention with an old foe, while Lily's body betrays her.",
        "image": "/images/more/episodes/sex-education/s01e08.jpg"
      },
      {
        "id": "s02e01",
        "season": 2,
        "episode": 1,
        "title": "Episode 1",
        "runtime": 51,
        "rating": 8.1,
        "suggestionScore": 92,
        "airdate": "2020-01-17",
        "summary": "Masturbation turns out to be Otis's secret talent, but can he master his unruly desires for Ola? A chlamydia outbreak distracts the student body.",
        "image": "/images/more/episodes/sex-education/s02e01.jpg"
      },
      {
        "id": "s02e02",
        "season": 2,
        "episode": 2,
        "title": "Episode 2",
        "runtime": 51,
        "rating": 8,
        "suggestionScore": 80,
        "airdate": "2020-01-17",
        "summary": "After Jean makes a cringey appearance at school, Otis tries his hand at pleasing Ola -- and advising a hapless teacher. Fearless Maeve buckles.",
        "image": "/images/more/episodes/sex-education/s02e02.jpg"
      },
      {
        "id": "s02e03",
        "season": 2,
        "episode": 3,
        "title": "Episode 3",
        "runtime": 49,
        "rating": 7.9,
        "suggestionScore": 79,
        "airdate": "2020-01-17",
        "summary": "On her way to surprise Maeve, Aimee gets a horrible shock on the bus. Rahim connects with Eric as a Milburn family dinner gets seriously awkward.",
        "image": "/images/more/episodes/sex-education/s02e03.jpg"
      },
      {
        "id": "s02e04",
        "season": 2,
        "episode": 4,
        "title": "Episode 4",
        "runtime": 51,
        "rating": 7.7,
        "suggestionScore": 77,
        "airdate": "2020-01-17",
        "summary": "Ola wants to go all the way, but Otis is on edge. Jean and Maeve need their space. Jackson has performance worries, and star-crossed lovers reconnect.",
        "image": "/images/more/episodes/sex-education/s02e04.jpg"
      },
      {
        "id": "s02e05",
        "season": 2,
        "episode": 5,
        "title": "Episode 5",
        "runtime": 53,
        "rating": 7.4,
        "suggestionScore": 74,
        "airdate": "2020-01-17",
        "summary": "Otis and Eric get away from romance and retreat to the woods with Remi. But parents aren't perfect, as Maeve knows. Later, Ola follows her heart.",
        "image": "/images/more/episodes/sex-education/s02e05.jpg"
      },
      {
        "id": "s02e06",
        "season": 2,
        "episode": 6,
        "title": "Episode 6",
        "runtime": 55,
        "rating": 7.4,
        "suggestionScore": 74,
        "airdate": "2020-01-17",
        "summary": "Bouncing back is the only option, so Otis throws a small gathering that turns rowdy, and Jackson deals with the healing. Who can handle the truth?",
        "image": "/images/more/episodes/sex-education/s02e06.jpg"
      },
      {
        "id": "s02e07",
        "season": 2,
        "episode": 7,
        "title": "Episode 7",
        "runtime": 50,
        "rating": 8,
        "suggestionScore": 99,
        "airdate": "2020-01-17",
        "summary": "Welcome to the morning after. \"Sex kid\" has made a huge mess -- and just can't stop barfing. Chaos comes to class, and in detention, the girls bond.",
        "image": "/images/more/episodes/sex-education/s02e07.jpg"
      },
      {
        "id": "s02e08",
        "season": 2,
        "episode": 8,
        "title": "Episode 8",
        "runtime": 60,
        "rating": 7.6,
        "suggestionScore": 95,
        "airdate": "2020-01-17",
        "summary": "The talking cure may be failing Otis and Jean as they sort out their issues. A wary Maeve makes the finals. Sexy Shakespeare never goes out of style.",
        "image": "/images/more/episodes/sex-education/s02e08.jpg"
      },
      {
        "id": "s03e01",
        "season": 3,
        "episode": 1,
        "title": "Episode 1",
        "runtime": 54,
        "rating": 7.1,
        "suggestionScore": 71,
        "airdate": "2021-09-17",
        "summary": "Moordale's friskiest come together again — in more ways than one. Otis sports a 'stache but hides a secret. Jean comes clean. A head teacher arrives.",
        "image": "/images/more/episodes/sex-education/s03e01.jpg"
      },
      {
        "id": "s03e02",
        "season": 3,
        "episode": 2,
        "title": "Episode 2",
        "runtime": 61,
        "rating": 7.3,
        "suggestionScore": 73,
        "airdate": "2021-09-17",
        "summary": "Makeovers take over when Ruby gives Otis a magnetic revamp and Hope tones the school down. Way down. Elsewhere, Eric and Adam look to level up.",
        "image": "/images/more/episodes/sex-education/s03e02.jpg"
      },
      {
        "id": "s03e03",
        "season": 3,
        "episode": 3,
        "title": "Episode 3",
        "runtime": 53,
        "rating": 7.2,
        "suggestionScore": 72,
        "airdate": "2021-09-17",
        "summary": "Self-expression is out as uniforms sweep the student body. Aimee opens up about the assault while Jackson bonds with cool nonbinary student Cal.",
        "image": "/images/more/episodes/sex-education/s03e03.jpg"
      },
      {
        "id": "s03e04",
        "season": 3,
        "episode": 4,
        "title": "Episode 4",
        "runtime": 54,
        "rating": 7.3,
        "suggestionScore": 73,
        "airdate": "2021-09-17",
        "summary": "In the cold light of day, can sex turn into intimacy, and vice versa? Ruby recoils from Otis. Maeve connects with Isaac. Abstinence roils Moordale.",
        "image": "/images/more/episodes/sex-education/s03e04.jpg"
      },
      {
        "id": "s03e05",
        "season": 3,
        "episode": 5,
        "title": "Episode 5",
        "runtime": 54,
        "rating": 7.3,
        "suggestionScore": 96,
        "airdate": "2021-09-17",
        "summary": "Vivid history collides with real awkwardness in France as the poo hits a windshield and friends slam on the brakes. A spark reignites. Jean explodes.",
        "image": "/images/more/episodes/sex-education/s03e05.jpg"
      },
      {
        "id": "s03e06",
        "season": 3,
        "episode": 6,
        "title": "Episode 6",
        "runtime": 59,
        "rating": 7.6,
        "suggestionScore": 76,
        "airdate": "2021-09-17",
        "summary": "The truth is out there: Maeve gets the news, Aimee reveals her vulva cupcakes and more, and Eric navigates Nigerian life. Hope goes to new extremes.",
        "image": "/images/more/episodes/sex-education/s03e06.jpg"
      },
      {
        "id": "s03e07",
        "season": 3,
        "episode": 7,
        "title": "Episode 7",
        "runtime": 58,
        "rating": 7.7,
        "suggestionScore": 93,
        "airdate": "2021-09-17",
        "summary": "Home is where the heat is. Jean contends with a hot mess and a cold shoulder. Maeve deals with a mum on the run. The \"sex school\" finally goes public.",
        "image": "/images/more/episodes/sex-education/s03e07.jpg"
      },
      {
        "id": "s03e08",
        "season": 3,
        "episode": 8,
        "title": "Episode 8",
        "runtime": 60,
        "rating": 7.8,
        "suggestionScore": 78,
        "airdate": "2021-09-17",
        "summary": "As a new day dawns, Moordale's fate hangs in the balance. Aimee spills. Eric confesses. Otis haunts the hospital. Honesty matters now, more than ever.",
        "image": "/images/more/episodes/sex-education/s03e08.jpg"
      },
      {
        "id": "s04e01",
        "season": 4,
        "episode": 1,
        "title": "Episode 1",
        "runtime": 55,
        "rating": 5.8,
        "suggestionScore": 58,
        "airdate": "2023-09-21",
        "summary": "Maeve butts heads with a prickly professor. Oceans apart, will her connection with Otis sizzle or fizzle? An attempted nude leads to a hairy situation.",
        "image": "/images/more/episodes/sex-education/s04e01.jpg"
      },
      {
        "id": "s04e02",
        "season": 4,
        "episode": 2,
        "title": "Episode 2",
        "runtime": 52,
        "rating": 5.8,
        "suggestionScore": 58,
        "airdate": "2023-09-21",
        "summary": "When a popular couple is on the rocks, Otis eyes an opportunity. Eric finds community. Surprises in the bedroom leave Jackson questioning his sexuality.",
        "image": "/images/more/episodes/sex-education/s04e02.jpg"
      },
      {
        "id": "s04e03",
        "season": 4,
        "episode": 3,
        "title": "Episode 3",
        "runtime": 56,
        "rating": 6,
        "suggestionScore": 60,
        "airdate": "2023-09-21",
        "summary": "A scathing review rattles Maeve's resolve. Adam and Michael bond over life as a bachelor. Ruby helps Otis with his campaign — and his loneliness.",
        "image": "/images/more/episodes/sex-education/s04e03.jpg"
      },
      {
        "id": "s04e04",
        "season": 4,
        "episode": 4,
        "title": "Episode 4",
        "runtime": 56,
        "rating": 5.8,
        "suggestionScore": 58,
        "airdate": "2023-09-21",
        "summary": "Tragedy brings a familiar face back to Moordale. Jean's saving grace is Otis' worst nightmare. Ruby does recon. Aisha asks out Cal — but there's a twist.",
        "image": "/images/more/episodes/sex-education/s04e04.jpg"
      },
      {
        "id": "s04e05",
        "season": 4,
        "episode": 5,
        "title": "Episode 5",
        "runtime": 55,
        "rating": 5.9,
        "suggestionScore": 59,
        "airdate": "2023-09-21",
        "summary": "Jean struggles to find joy in motherhood. Between heated debates and a hot date with a grieving Maeve, can Otis perform? Jackson has an identity crisis.",
        "image": "/images/more/episodes/sex-education/s04e05.jpg"
      },
      {
        "id": "s04e06",
        "season": 4,
        "episode": 6,
        "title": "Episode 6",
        "runtime": 66,
        "rating": 6,
        "suggestionScore": 60,
        "airdate": "2023-09-21",
        "summary": "Goodbyes are never easy, but this one's a mess. With emotions firing on all cylinders, Maeve finds the right words. Aimee gets inspired; Eric gets real.",
        "image": "/images/more/episodes/sex-education/s04e06.jpg"
      },
      {
        "id": "s04e07",
        "season": 4,
        "episode": 7,
        "title": "Episode 7",
        "runtime": 60,
        "rating": 6,
        "suggestionScore": 60,
        "airdate": "2023-09-21",
        "summary": "Elevator inaction sparks collective action. A sisterly argument years in the making finally boils over. Maeve makes things right — and makes a choice.",
        "image": "/images/more/episodes/sex-education/s04e07.jpg"
      },
      {
        "id": "s04e08",
        "season": 4,
        "episode": 8,
        "title": "Episode 8",
        "runtime": 85,
        "rating": 6.3,
        "suggestionScore": 63,
        "airdate": "2023-09-21",
        "summary": "Cavendish rallies to search for Cal. As Eric finds his calling, Jackson discovers his roots. Much like love, truth takes many forms — and it will out.",
        "image": "/images/more/episodes/sex-education/s04e08.jpg"
      }
    ]
  }
};
