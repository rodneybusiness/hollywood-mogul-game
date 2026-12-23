# Fictionalization Map (D2 legal packet — ROADMAP P4.8)

The commercial roster and script catalog use fictional, era-authentic personas and titles. Real people and events remain only as public-record references in historical event text (news of the era), never as hireable characters or player-ownable productions.

**Scope applied:** all 173 talent-roster entries renamed (stats, availability windows, and archetypes preserved); ~170 real-surname references scrubbed from roster biographies; 91 verbatim real film titles renamed to pastiche; the four rival studios renamed to pastiche (Meridian Grand / Whitmore Brothers / Regency Radio / Pinnacle) with internal ids unchanged; rival talent pool and the production-system placeholder cast fictionalized.

The roster's keys are the invented ids. `tests/sim/naming.test.js` reads the two tables below and fails if a name from them reaches the roster or a script a player can buy. It bars King Kong and Zorro as well.

**For counsel review:** (1) roster biographies still describe career shapes inspired by real figures — archetypes, not biographies, but flag any entry reading as identifiable; (2) historical event text intentionally names real public figures in a news-reporting frame; (3) the Academy Awards HISTORICAL_WINNERS table displays real historical facts as almanac content.

## Talent renames

| Real person | In-game persona |
|---|---|
| Agnes Moorehead | Clara Trelawney |
| Akira Kurosawa | Silas Montrose |
| Al Pacino | Newton Barrington |
| Alan Ladd | Barnaby Fairmont |
| Alfred Hitchcock | Horace Carmichael |
| Andre De Toth | Cornelius Crowninshield |
| Ang Lee | Mordecai Islington |
| Angelina Jolie | Constance Vandermeer |
| Ann Sheridan | Geraldine Merriweather |
| Anthony Mann | Milton Youngblood |
| Audrey Hepburn | Verna Newhall |
| Ava Gardner | Henrietta Montrose |
| Barbara Stanwyck | Evelyn Galloway |
| Barry Fitzgerald | Silas Hollingsworth |
| Bette Davis | Vivian Barrington |
| Billy Wilder | Ignatius Draper |
| Brad Pitt | Virgil Ogilvie |
| Burt Lancaster | Rudolph Loxley |
| Carole Lombard | Queenie Dellamore |
| Cary Grant | Raymond Ellsworth |
| Cate Blanchett | Evelyn Underhill |
| Cesar Romero | Edmund Eastgate |
| Christopher Nolan | Kermit Fairmont |
| Clarence Brown | Martin Quill |
| Clark Gable | Vincent Ashcroft |
| Claude Rains | Preston Sterling |
| Cornel Wilde | Casper Umberside |
| Dana Andrews | Everett Jennings |
| Darryl F. Zanuck | Dominic F. Zeller |
| David Fincher | Jasper Eversleigh |
| David Lean | Amos Nightingale |
| David O. Selznick | Daniel O. Silverton |
| Deborah Kerr | Leonora Silverton |
| Denzel Washington | Ulysses Marlowe |
| Diane Keaton | Eloise Fairweather |
| Dustin Hoffman | Phineas Devereaux |
| Eddie Murphy | Sylvan Kingsford |
| Edgar G. Ulmer | Everett Westbrook |
| Edward Dmytryk | Stanley Upshaw |
| Edward G. Robinson | Emmett Upshaw |
| Elia Kazan | Clyde Ormsby |
| Elisha Cook Jr. | Amos Ironwood |
| Elizabeth Taylor | Wilhelmina Orpington |
| Ernst Lubitsch | Eugene Lindqvist |
| Errol Flynn | Howard Lockridge |
| Eve Arden | Delphine Bellweather |
| Faye Dunaway | Daphne Ellsworth |
| Francis Ford Coppola | Casper Tanwood |
| Frank Capra | Ezra Yardley |
| Fred Astaire | Martin Thornbury |
| Gary Cooper | Eugene Hartline |
| Gene Kelly | Ellis Goldenberg |
| Gene Tierney | Pauline Blackwood |
| George Clooney | Cyrus Thornbury |
| George Cukor | Kingsley Fontelle |
| George Lucas | Barnaby Wexford |
| George Stevens | Russell Rutledge |
| Ginger Rogers | Rosalind Sinclair |
| Glenn Ford | Lawrence Lindqvist |
| Grace Kelly | Ursula Mayfield |
| Gregory Peck | Russell Whitfield |
| Greta Garbo | Katrine Lindqvist |
| Harrison Ford | Quincy Galloway |
| Hedy Lamarr | Maxine Halloway |
| Henry Fonda | Leonard Redmond |
| Henry Hathaway | Emmett Eastgate |
| Howard Hawks | Gideon Blackwood |
| Humphrey Bogart | Harold Caldwell |
| Ida Lupino | Ramona Northgate |
| Ingrid Bergman | Sylvia Underhill |
| Irving Thalberg | Isaac Thornbury |
| Jack Nicholson | Orville Caldwell |
| Jacques Tourneur | Bernard Trelawney |
| James Cagney | Gilbert Valentine |
| James Cameron | Grover Applewhite |
| James Dean | Grover Kentworth |
| James Stewart | Walter Fairweather |
| Jane Greer | Mabel Vance |
| Jane Russell | Lucille Ives |
| Janet Leigh | Iris Nightingale |
| Jean Arthur | Opal Applewhite |
| Jean Harlow | Rosetta Eversleigh |
| Joan Crawford | Constance Ingersoll |
| Joan Fontaine | Beatrice Quimby |
| Jodie Foster | Dorothea Quimby |
| Joel and Ethan Coen | The Calloway Brothers |
| John Ford | Fletcher Ashford |
| John Huston | Raymond Jennings |
| John Wayne | Bernard Draper |
| Johnny Depp | Dexter Whitfield |
| Joseph H. Lewis | Hugh Bellweather |
| Judith Anderson | Genevieve Jasperson |
| Judy Garland | Selma Harrington |
| Jules Dassin | Lawrence Abernathy |
| Julia Roberts | Vivian Norwood |
| Julie Andrews | Bettina Villiers |
| Katharine Hepburn | Dorothea Devereaux |
| Kathryn Bigelow | Marjorie Harrington |
| Kim Novak | Arlene Quintrell |
| King Vidor | Chester Merriweather |
| Kirk Douglas | Roland Fontelle |
| Lambert Hillyer | Wallace Jasperson |
| Lana Turner | Cordelia Granger |
| Lauren Bacall | Estelle Yardley |
| Leo McCarey | Howard Northgate |
| Leonardo DiCaprio | Bertram Sinclair |
| Lew Landers | Vernon Ironwood |
| Linda Darnell | Adelaide Oakhurst |
| Lizabeth Scott | Katrine Quarles |
| Louis B. Mayer | Lionel B. Mayfield |
| Marie Windsor | Nadine Yorke |
| Marilyn Monroe | Theodora Larkspur |
| Marjorie Main | Florence Dunmore |
| Mark Stevens | Percival Zeller |
| Marlene Dietrich | Marjorie Kingsford |
| Marlon Brando | Foster Islington |
| Martin Scorsese | Ferdinand Umberside |
| Mervyn LeRoy | Theodore Sterling |
| Meryl Streep | Fern Hartline |
| Michael Curtiz | Walter Kessler |
| Michael Douglas | Thaddeus Lockridge |
| Montgomery Clift | Clyde Kirkwood |
| Myrna Loy | Frances Prescott |
| Olivia de Havilland | Gloria Marlowe |
| Orson Welles | Vincent Halloway |
| Paul Newman | Ives Rosemont |
| Peter Jackson | Lyle Goldenberg |
| Peter Lorre | Hugh Quill |
| Preston Sturges | Harold Ives |
| Quentin Tarantino | Ives Dellamore |
| Raoul Walsh | Franklin Oakhurst |
| Richard Widmark | Emil Tanwood |
| Ridley Scott | Percival Vance |
| Rita Hayworth | Irene Vandermeer |
| Robert De Niro | Mordecai Ashcroft |
| Robert Mitchum | Stanley Everhart |
| Robert Ryan | Milton Kessler |
| Robert Siodmak | Roland Valentine |
| Robert Wise | Preston Dunmore |
| Rock Hudson | Hollis Pallister |
| Roman Polanski | Conrad Quarles |
| Rosalind Russell | Portia Birchall |
| Rouben Mamoulian | Leonard Pemberton |
| Roy William Neill | Clifford Hollingsworth |
| Sam Newfield | Reuben Loxley |
| Samuel Goldwyn | Solomon Goldenberg |
| Samuel L. Jackson | Wendell Prescott |
| Sean Connery | Lyle Uxbridge |
| Sergio Leone | Emil Silverton |
| Shelley Winters | Josephine Pinkerton |
| Sidney Poitier | Kermit Thistlewood |
| Sigourney Weaver | Greta Jessup |
| Sophia Loren | Celeste Winterbourne |
| Spencer Tracy | Chester Jessup |
| Stanley Kubrick | Rudolph Pinkerton |
| Steve McQueen | Jasper Summerfield |
| Steven Spielberg | Foster Zeller |
| Susan Hayward | Blanche Pemberton |
| Sydney Greenstreet | Cornelius Rutledge |
| Thelma Ritter | Eugenia Crowninshield |
| Thomas Mitchell | Vernon Youngblood |
| Tim Burton | Hollis Birchall |
| Tom Hanks | Roscoe Ingersoll |
| Tony Curtis | Conrad Ormsby |
| Tyrone Power | Theodore Ashford |
| Van Heflin | Reuben Farnsworth |
| Veronica Lake | Harriet Carmichael |
| Victor Fleming | Lemuel Granger |
| Vivien Leigh | Lillian Norwood |
| Walter Brennan | Clifford Westbrook |
| Ward Bond | Wallace Abernathy |
| Wendell Corey | Ferdinand Wexford |
| Will Smith | Alonzo Redmond |
| William Beaudine | Edmund Kirkwood |
| William Castle | Gilbert Farnsworth |
| William Holden | August Ravenswood |
| William Powell | Franklin Ogilvie |
| William Wyler | Jules Everhart |
| Woody Allen | Ellis Yorke |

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
