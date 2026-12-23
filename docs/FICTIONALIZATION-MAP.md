# Fictionalization Map (D2 legal packet — ROADMAP P4.8)

The commercial roster and script catalog use fictional, era-authentic personas and titles. Real people and events remain only as public-record references in historical event text (news of the era), never as hireable characters or player-ownable productions.

**Scope applied:** all 174 talent-roster entries renamed (stats, availability windows, and archetypes preserved); ~170 real-surname references scrubbed from roster biographies; 91 verbatim real film titles renamed to pastiche; the four rival studios renamed to pastiche (Meridian Grand / Whitmore Brothers / Regency Radio / Pinnacle) with internal ids unchanged; rival talent pool and the production-system placeholder cast fictionalized.

The roster's keys are the invented ids, and the notes on real careers that sat beside them are in the third column below. `tests/sim/naming.test.js` reads both tables and fails if a real name reaches the roster or a script a player can buy, or if somebody on the roster is missing here. It bars King Kong and Zorro as well.

**For counsel review:** (1) roster biographies still describe career shapes inspired by real figures — archetypes, not biographies, but flag any entry reading as identifiable; (2) historical event text intentionally names real public figures in a news-reporting frame; every line, with its source or the lack of one, is in [NEWS-SOURCES.md](NEWS-SOURCES.md), which starts with the ones to read first; (3) the Academy Awards HISTORICAL_WINNERS table displays real historical facts as almanac content; (4) every script in `js/data/scripts.js` carries a `historicalNotes` line about the kind of picture behind it, and some name real people. The game never shows them, but they ship in the file; (5) Orson Wexler, the contract director in the Studio Boss start, shares a first name with a real one.

## Talent renames

| Real person | In-game persona | Taken from the record |
|---|---|---|
| Agnes Moorehead | Clara Trelawney | |
| Akira Kurosawa | Silas Montrose | |
| Al Pacino | Newton Barrington | Oscar: Scent of a Woman (1992) |
| Alan Ladd | Barnaby Fairmont | |
| Alfred Hitchcock | Horace Carmichael | Came to Hollywood in 1939; Family Plot (1976) was final film; Never won competitive Oscar |
| Andre De Toth | Cornelius Crowninshield | |
| Ang Lee | Mordecai Islington | Oscar: Brokeback Mountain (2005) |
| Angelina Jolie | Constance Vandermeer | Oscar: Girl, Interrupted (1999) |
| Ann Sheridan | Geraldine Merriweather | |
| Anthony Mann | Milton Youngblood | |
| Audrey Hepburn | Verna Newhall | Oscar: Roman Holiday (1953) |
| Ava Gardner | Henrietta Montrose | |
| Barbara Stanwyck | Evelyn Galloway | |
| Barry Fitzgerald | Silas Hollingsworth | Oscar: Going My Way (1944) |
| Bette Davis | Vivian Barrington | Career extended through Baby Jane era; Oscar: Dangerous (1935), Jezebel (1938) |
| Billy Wilder | Ignatius Draper | Directorial debut; Fedora (1978) was last notable film; Oscar: The Lost Weekend (1945) |
| Brad Pitt | Virgil Ogilvie | |
| Burt Lancaster | Rudolph Loxley | |
| Carole Lombard | Queenie Dellamore | Died in plane crash 1942 |
| Cary Grant | Raymond Ellsworth | |
| Cate Blanchett | Evelyn Underhill | Oscar: The Aviator (2004) |
| Cesar Romero | Edmund Eastgate | |
| Christopher Nolan | Kermit Fairmont | |
| Clarence Brown | Martin Quill | |
| Clark Gable | Vincent Ashcroft | Served 1942-1944 (Air Force); Oscar: It Happened One Night (1934) |
| Claude Rains | Preston Sterling | |
| Cornel Wilde | Casper Umberside | |
| Dana Andrews | Everett Jennings | |
| Darryl F. Zanuck | Dominic F. Zeller | |
| David Fincher | Jasper Eversleigh | |
| David Lean | Amos Nightingale | Oscar: Bridge on the River Kwai (1957), Lawrence of Arabia (1962) |
| David O. Selznick | Daniel O. Silverton | |
| Deborah Kerr | Leonora Silverton | |
| Denzel Washington | Ulysses Marlowe | Oscar: Glory (1989), Training Day (2001) |
| Diane Keaton | Eloise Fairweather | Oscar: Annie Hall (1977) |
| Dustin Hoffman | Phineas Devereaux | Oscar: Kramer vs. Kramer (1979), Rain Man (1988) |
| Eddie Murphy | Sylvan Kingsford | |
| Edgar G. Ulmer | Everett Westbrook | |
| Edward Dmytryk | Stanley Upshaw | One of the Hollywood Ten - blacklisted |
| Edward G. Robinson | Emmett Upshaw | HUAC: targeted but cleared |
| Elia Kazan | Clyde Ormsby | Oscar: Gentleman's Agreement (1947), On the Waterfront (1954) |
| Elisha Cook Jr. | Amos Ironwood | |
| Elizabeth Taylor | Wilhelmina Orpington | Oscar: BUtterfield 8 (1960), Who's Afraid of Virginia Woolf? (1966) |
| Ernst Lubitsch | Eugene Lindqvist | Died 1947 |
| Errol Flynn | Howard Lockridge | 4F due to health issues; Highest scandal risk on the roster |
| Eve Arden | Delphine Bellweather | |
| Faye Dunaway | Daphne Ellsworth | Oscar: Network (1976) |
| Francis Ford Coppola | Casper Tanwood | Oscar: The Godfather (1972), The Godfather Part II (1974) |
| Frank Capra | Ezra Yardley | Made war documentaries 1942-1945; Oscar: It Happened One Night (1934), Mr. Deeds (1936), You Can't Take It With You (1938) |
| Fred Astaire | Martin Thornbury | |
| Gary Cooper | Eugene Hartline | Oscar: Sergeant York (1941) |
| Gene Kelly | Ellis Goldenberg | |
| Gene Tierney | Pauline Blackwood | |
| George Clooney | Cyrus Thornbury | Oscar: Syriana (2005) |
| George Cukor | Kingsley Fontelle | |
| George Lucas | Barnaby Wexford | |
| George Stevens | Birchall Rutledge | War photographer 1943-1945 |
| Ginger Rogers | Rosalind Sinclair | Oscar: Kitty Foyle (1940) |
| Glenn Ford | Lawrence Lindqvist | Served 1942-1945 (Marine) |
| Grace Kelly | Ursula Mayfield | Retired to become Princess of Monaco; Oscar: The Country Girl (1954) |
| Gregory Peck | Birchall Whitfield | |
| Greta Garbo | Katrine Lindqvist | |
| Harrison Ford | Quincy Galloway | |
| Hedy Lamarr | Maxine Halloway | |
| Henry Fonda | Leonard Redmond | Served 1942-1945 (Navy) |
| Henry Hathaway | Emmett Eastgate | |
| Howard Hawks | Gideon Blackwood | Rio Lobo (1970) was final film |
| Humphrey Bogart | Harold Caldwell | Died January 1957 |
| Ida Lupino | Ramona Northgate | |
| Ingrid Bergman | Sylvia Underhill | Oscar: Gaslight (1944); Scandal comes in 1950 |
| Irving Thalberg | Isaac Thornbury | |
| Jack Nicholson | Orville Caldwell | Oscar: One Flew Over the Cuckoo's Nest (1975), Terms of Endearment (1983), As Good as It Gets (1997) |
| Jacques Tourneur | Bernard Trelawney | |
| James Cagney | Gilbert Valentine | Oscar: Yankee Doodle Dandy (1942) |
| James Cameron | Grover Applewhite | Oscar: Titanic (1997) |
| James Dean | Grover Kentworth | Died September 1955 |
| James Stewart | Walter Fairweather | Last major films in late 1960s; Served 1941-1945 (bomber pilot); Oscar: The Philadelphia Story (1940) |
| Jane Greer | Mabel Vance | |
| Jane Russell | Lucille Ives | |
| Janet Leigh | Iris Nightingale | |
| Jean Arthur | Opal Applewhite | |
| Jean Harlow | Rosetta Eversleigh | Died at 26 in 1937 |
| Joan Crawford | Constance Ingersoll | Oscar: Mildred Pierce (1945) |
| Joan Fontaine | Beatrice Quimby | Oscar: Suspicion (1941) |
| Jodie Foster | Dorothea Quimby | Oscar: The Accused (1988), Silence of the Lambs (1991) |
| Joel and Ethan Coen | The Calloway Brothers | Oscar: Fargo (1996), No Country for Old Men (2007) |
| John Ford | Fletcher Ashford | 7 Women (1966) was final film; Made war documentaries 1941-1945; Oscar: The Informer (1935), Grapes of Wrath (1940), How Green Was My Valley (1941) |
| John Huston | Raymond Jennings | Made war documentaries 1942-1945; Oscar: The Treasure of the Sierra Madre (1948) |
| John Wayne | Bernard Draper | Last pictures: True Grit (1969), The Shootist (1976); Deferred, did not serve (later controversial) |
| Johnny Depp | Dexter Whitfield | |
| Joseph H. Lewis | Hugh Bellweather | |
| Judith Anderson | Genevieve Jasperson | |
| Judy Garland | Selma Harrington | Died 1969, A Star Is Born (1954) |
| Jules Dassin | Lawrence Abernathy | Would be blacklisted in 1950 |
| Julia Roberts | Vivian Norwood | Oscar: Erin Brockovich (2000) |
| Julie Andrews | Bettina Villiers | Oscar: Mary Poppins (1964) |
| Katharine Hepburn | Dorothea Devereaux | On Golden Pond (1981) was final great role; Oscar: Morning Glory (1933) |
| Kathryn Bigelow | Marjorie Harrington | Oscar: The Hurt Locker (2009) |
| Kim Novak | Arlene Quintrell | |
| King Vidor | Chester Merriweather | |
| Kirk Douglas | Roland Fontelle | |
| Lambert Hillyer | Wallace Jasperson | |
| Lana Turner | Cordelia Granger | |
| Lauren Bacall | Estelle Yardley | |
| Leo McCarey | Howard Northgate | Oscar: The Awful Truth (1937), Going My Way (1944) |
| Leonardo DiCaprio | Bertram Sinclair | |
| Lew Landers | Vernon Ironwood | |
| Linda Darnell | Adelaide Oakhurst | |
| Lizabeth Scott | Katrine Quarles | |
| Louis B. Mayer | Lionel B. Mayfield | |
| Marie Windsor | Nadine Yorke | |
| Marilyn Monroe | Theodora Larkspur | Died 1962 |
| Marjorie Main | Florence Dunmore | |
| Mark Stevens | Percival Zeller | |
| Marlene Dietrich | Marjorie Kingsford | |
| Marlon Brando | Foster Islington | Oscar: On the Waterfront (1954), The Godfather (1972) |
| Martin Scorsese | Ferdinand Umberside | Oscar: The Departed (2006) |
| Maureen O'Hara | Maeve Kildare | |
| Mervyn LeRoy | Theodore Sterling | |
| Meryl Streep | Fern Hartline | Oscar: Kramer vs. Kramer (1979), Sophie's Choice (1982) |
| Michael Curtiz | Walter Kessler | Oscar: Casablanca (1943) |
| Michael Douglas | Thaddeus Lockridge | Oscar: Wall Street (1987) |
| Montgomery Clift | Clyde Kirkwood | |
| Myrna Loy | Frances Prescott | |
| Olivia de Havilland | Gloria Marlowe | Oscar: To Each His Own (1946), The Heiress (1949) |
| Orson Welles | Vincent Halloway | Genius but difficult; First picture: Citizen Kane; Oscar: Citizen Kane, for the screenplay (1941); Often over budget and over schedule |
| Orson Welles | Orson Wexler | Contract director in the Studio Boss start only |
| Paul Newman | Ives Rosemont | Oscar: The Color of Money (1986) |
| Peter Jackson | Lyle Goldenberg | Oscar: The Lord of the Rings: The Return of the King (2003) |
| Peter Lorre | Hugh Quill | |
| Preston Sturges | Harold Ives | Oscar: The Great McGinty, for the screenplay (1940) |
| Quentin Tarantino | Ives Dellamore | Oscars for screenplays |
| Raoul Walsh | Franklin Oakhurst | |
| Richard Widmark | Emil Tanwood | |
| Ridley Scott | Percival Vance | |
| Rita Hayworth | Irene Vandermeer | |
| Robert De Niro | Mordecai Ashcroft | Oscar: The Godfather Part II (1974), Raging Bull (1980) |
| Robert Mitchum | Stanley Everhart | Marijuana arrest 1948 |
| Robert Ryan | Milton Kessler | |
| Robert Siodmak | Roland Valentine | |
| Robert Wise | Preston Dunmore | |
| Rock Hudson | Hollis Pallister | |
| Roman Polanski | Conrad Quarles | Oscar: The Pianist (2002) |
| Rosalind Russell | Portia Birchall | |
| Rouben Mamoulian | Leonard Pemberton | |
| Roy William Neill | Clifford Hollingsworth | Died 1946 |
| Sam Newfield | Reuben Loxley | |
| Samuel Goldwyn | Solomon Goldenberg | |
| Samuel L. Jackson | Wendell Prescott | |
| Sean Connery | Lyle Uxbridge | Oscar: The Untouchables (1987) |
| Sergio Leone | Emil Silverton | |
| Shelley Winters | Josephine Pinkerton | |
| Sidney Poitier | Kermit Thistlewood | Oscar: Lilies of the Field (1963) |
| Sigourney Weaver | Greta Jessup | |
| Sophia Loren | Celeste Winterbourne | Oscar: Two Women (1961), the first for a performance not in English |
| Spencer Tracy | Chester Jessup | Oscar: Captains Courageous (1937), Boys Town (1938) |
| Stanley Kubrick | Rudolph Pinkerton | Criminally under-awarded |
| Steve McQueen | Jasper Summerfield | Died 1980 |
| Steven Spielberg | Foster Zeller | Oscar: Schindler's List (1993), Saving Private Ryan (1998) |
| Susan Hayward | Blanche Pemberton | |
| Sydney Greenstreet | Cornelius Rutledge | |
| Thelma Ritter | Eugenia Crowninshield | |
| Thomas Mitchell | Vernon Youngblood | Oscar: Stagecoach (1939) |
| Tim Burton | Hollis Birchall | |
| Tom Hanks | Roscoe Ingersoll | Oscar: Philadelphia (1993), Forrest Gump (1994) |
| Tony Curtis | Conrad Ormsby | |
| Tyrone Power | Theodore Ashford | Served 1942-1945 (Marine pilot) |
| Van Heflin | Reuben Farnsworth | Oscar: Johnny Eager (1942) |
| Veronica Lake | Harriet Carmichael | |
| Victor Fleming | Lemuel Granger | Oscar: Gone with the Wind (1939) |
| Vivien Leigh | Lillian Norwood | Oscar: Gone with the Wind (1939) |
| Walter Brennan | Clifford Westbrook | First actor to win three Oscars |
| Ward Bond | Wallace Abernathy | |
| Wendell Corey | Ferdinand Wexford | |
| Will Smith | Alonzo Redmond | |
| William Beaudine | Edmund Kirkwood | |
| William Castle | Gilbert Farnsworth | |
| William Holden | August Ravenswood | |
| William Powell | Franklin Ogilvie | |
| William Wyler | Jules Everhart | Made war documentaries 1942-1945; Oscar: Mrs. Miniver (1942), The Best Years of Our Lives (1946) |
| Woody Allen | Ellis Yorke | Oscar: Annie Hall (1977), Hannah and Her Sisters (1986) |

## Title renames

| Real film | In-game script |
|---|---|
| Air Force | Bomber Command |
| All This and Heaven Too | All This and Paradise |
| All the King's Men | All the Governor's Men |
| Babes in Arms | Babes on Broadway Row |
| Baby Face | Angel Face |
| Bataan | The Last Stand at Corregidor |
| Braveheart | The Highland Rebel |
| Bringing Up Baby | Raising Rosie |
| Broadway Melody of 1940 | Broadway Rhapsody of 1940 |
| Camille | Camellia |
| Casablanca | Port of Tangier |
| Cat People | The Panther Woman |
| Citizen Kane | Citizen Crane |
| Criss Cross | Double Cross |
| Crossfire | Caught in the Crossfire |
| Dark Victory | Bitter Victory |
| Design for Living | Blueprint for Living |
| Destination Tokyo | Destination: Pacific |
| Destry Rides Again | Dalton Rides Again |
| Double Indemnity | Double Jeopardy Clause |
| Dracula | The Count of Carpathia |
| Enter the Dragon | Way of the Dragon's Fist |
| Footlight Parade | Footlight Frenzy |
| Frankenstein | The Reanimated Man |
| Gentleman's Agreement | A Gentleman's Bargain |
| Gilda | Griselda |
| Gladiator | The Arena |
| Gold Diggers of Broadway | Gold Diggers of the Great White Way |
| Guadalcanal Diary | South Pacific Diary |
| Gunga Din | Drums Over the Khyber |
| Hangmen Also Die | The Hangman's Reckoning |
| High Noon | Noon Reckoning |
| His Girl Friday | Her Front-Page Fella |
| How Green Was My Valley | How Green Was the Glen |
| Intermezzo | Interlude |
| It Happened One Night | It Happened One Evening |
| Jezebel | Delilah of the Delta |
| King Kong | The Great Ape |
| Kiss of Death | The Kiss Before Dying |
| Little Caesar | Little Kingpin |
| Lolita | Dolores |
| Love Affair | A Shipboard Affair |
| Meet Me in St. Louis | Meet Me at the Fair |
| Mildred Pierce | Mildred Pemberton |
| Mr. Smith Goes to Washington | Mr. Sutton Goes to Washington |
| Mrs. Miniver | Mrs. Whitcombe |
| My Man Godfrey | My Butler Bartholomew |
| Nightmare Alley | Midway of Nightmares |
| Ninotchka | Natasha Laughs |
| Of Mice and Men | Of Dust and Dreams |
| Out of the Past | Echoes of the Past |
| Platoon | The Rifle Company |
| Psycho | The Bates Motel Murders |
| Random Harvest | Scattered Harvest |
| Rebecca | The Second Mrs. Ashworth |
| Red River | Rio Bravo Trail |
| Red-Headed Woman | The Scarlet-Haired Woman |
| Sahara | Desert Column |
| Shadow of a Doubt | Shadow of Suspicion |
| Shaft | Hammer |
| Shall We Dance | May I Have This Dance |
| She Done Him Wrong | She Did Him Dirty |
| Since You Went Away | While You Were Gone |
| Singin' in the Rain | Dancin' in the Downpour |
| Stagecoach | Overland Stage |
| Stranger on the Third Floor | Stranger on the Fourth Floor |
| Sunset Boulevard | Twilight Boulevard |
| Suspicion | A Wife's Suspicion |
| Swing Time | Swing Fever |
| Taxi Driver | Night Cabbie |
| Tender Comrade | Faithful Comrade |
| The Adventures of Robin Hood | The Outlaw of Nottingham |
| The Awful Truth | The Dreadful Truth |
| The Best Years of Our Lives | The Long Road Home |
| The Big Sleep | The Long Slumber |
| The Divorcee | The Divorcée of Fifth Avenue |
| The Exorcist | The Rite |
| The Graduate | The Postgraduate |
| The Grapes of Wrath | The Harvest of Anger |
| The Great Dictator | The Little Tyrant |
| The Island of Lost Souls | The Island of Forgotten Souls |
| The Killers | The Hired Guns |
| The Lady Eve | The Lady Evangeline |
| The Lady from Shanghai | The Lady from Macao |
| The Life of Emile Zola | The Conscience of Monsieur Renard |
| The Maltese Falcon | The Cyprus Falcon |
| The Mark of Zorro | The Mark of the Fox |
| The More the Merrier | Three's Company in Washington |
| The Ox-Bow Incident | The Hanging at Dry Creek |
| The Philadelphia Story | The Newport Story |
| The Plainsman | The Prairie Marshal |
| The Postman Always Rings Twice | The Milkman Never Knocks |
| The Princess Bride | The Bandit and the Princess |
| The Private Life of Henry VIII | The Private Life of a King |
| The Public Enemy | Public Menace No. 1 |
| The Servant | The Manservant |
| The Shop Around the Corner | The Shop on Maple Street |
| The Snake Pit | The Asylum Walls |
| The Story of G.I. Joe | The Story of the Footslogger |
| The Thin Man | The Slender Gentleman |
| The Treasure of the Sierra Madre | The Gold of the Sierra Vieja |
| The Westerner | The Frontiersman |
| The Wizard of Oz | The Wizard of the Emerald City |
| Thirty Seconds Over Tokyo | Sixty Seconds Over the Pacific |
| To Be or Not to Be | The Ham of Warsaw |
| Top Hat | White Tie and Tails |
| Union Pacific | Transcontinental |
| Vertigo | Acrophobia |
| Wake Island | Coral Island |
| Waterloo Bridge | London Bridge at Midnight |
| Wuthering Heights | Storm on the Moors |
| Yankee Doodle Dandy | Yankee Doodle Showman |
