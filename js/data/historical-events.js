/**
 * What the wire carried, 1933 to 1949. Dates are the real ones. The copy is
 * written as if on the day, so nobody in it knows how anything turns out.
 *
 * place  dateline
 * title  headline, 34 characters or fewer (the newsreel sets it in type)
 * text   what the newsreel's man says over the pictures
 * shot   the footage it runs under
 * grave  the band plays it straight and the newsreel drops the jokes
 * then   what the newsreel says next, for the grave ones. No shot of its own means the same one, closer
 * big    leads the reel, and shows in years the studio has not reached
 */
window.HistoricalEvents = (function () {
    'use strict';

    const HISTORICAL_EVENTS = [
        // ---- 1933 ----
        { id: 'game_start', year: 1933, month: 1, big: true, place: 'Hollywood', shot: 'aerial',
          title: 'Two Studios Go Into Receivership',
          text: 'Too many theaters, bought on credit. Somebody has picked this month to open a studio.' },
        { id: 'march_bank_holiday', year: 1933, month: 3, place: 'Washington', shot: 'capitol',
          title: 'Bank Holiday Closes Every Till',
          text: 'The President shuts every bank in the country for a week. Box offices are taking I.O.U.s.',
          effects: { box_office_modifier: -.03, production_costs: .97 } },
        { id: 'king_kong_premiere', year: 1933, month: 3, place: 'New York', shot: 'queue',
          title: 'Giant Ape Fills Radio City',
          text: 'A fifty-foot ape climbs the Empire State Building ten times a day, and every seat is gone.',
          effects: { genre_boost: { drama: .1 } } },
        { id: 'nra_studios', year: 1933, month: 6, place: 'Washington', shot: 'capitol',
          title: 'Washington Sets the Working Week',
          text: 'The Recovery Act puts hours and wages in writing. Every carpenter on the lot has read it.',
          effects: { production_costs: 1.05 } },
        { id: 'production_code_written', year: 1933, month: 8, place: 'Hollywood', shot: 'stage',
          title: 'The Purity Code Is Three Years Old',
          text: 'Every studio signed it in 1930. It is consulted about as often as the fire stairs.' },
        { id: 'prohibition_ends', year: 1933, month: 12, big: true, place: 'Salt Lake City', shot: 'repeal',
          title: 'Prohibition Ends After 13 Years',
          text: 'Utah makes it official in time for dinner. The country was already seated.' },

        // ---- 1934 ----
        { id: 'shirley_temple_star', year: 1934, month: 5, place: 'Hollywood', shot: 'queue',
          title: 'A Small Girl Steals the Picture',
          text: 'Shirley Temple sings one number and the grown-ups vanish. Every studio is auditioning dimples.',
          effects: { genre_boost: { comedy: .08 } } },
        { id: 'legion_of_decency', year: 1934, month: 5, place: 'Philadelphia', shot: 'radio',
          title: 'Cardinal Bars 800,000 From Movies',
          text: 'Every Catholic in Philadelphia is to stay home from every picture, the good ones included.' },
        { id: 'hays_code_enforced', year: 1934, month: 7, big: true, place: 'Hollywood', shot: 'hearing2',
          title: 'The Code Gets Teeth',
          text: 'From July the first, a picture without Mr. Breen’s seal plays nowhere and costs its maker $25,000.',
          effects: { censorship_active: true } },
        { id: 'dillinger_era_ends', year: 1934, month: 7, place: 'Chicago', shot: 'queue',
          title: 'Dillinger Shot Leaving the Movies',
          text: 'He had paid to see a gangster picture. The government men let him stay for the end.',
          effects: { genre_boost: { gangster: -.15, crime: -.1 } } },
        { id: 'it_happened_one_night', year: 1934, month: 9, place: 'Hollywood', shot: 'comedy1',
          title: 'The Little Bus Picture Runs On',
          text: 'It opened in February to polite notices. It is still playing, and so are its imitators.',
          effects: { genre_boost: { comedy: .12 } } },
        { id: 'bank_night_craze', year: 1934, month: 9, place: 'Denver', shot: 'queue',
          title: 'Bank Night Packs the House',
          text: 'Sign the book, hold a number, win the pot. The feature is now the wait before the drawing.',
          effects: { box_office_modifier: .05 } },
        { id: 'sinclair_loses', year: 1934, month: 11, place: 'Sacramento', shot: 'ballot',
          title: 'Upton Sinclair Loses California',
          text: 'The studios took a day’s pay off the payroll to beat him. The newsreels worked for nothing.' },

        // ---- 1935 ----
        { id: 'astaire_rogers_partnership', year: 1935, month: 3, place: 'Hollywood', shot: 'musical2',
          title: 'Astaire and Rogers, Again',
          text: 'Their third picture together. Hotels are having the ballroom floors looked at.',
          effects: { genre_boost: { musical: .2 } } },
        { id: 'becky_sharp_technicolor', year: 1935, month: 6, place: 'New York', shot: 'stage',
          title: 'A Whole Picture in Full Color',
          text: '“Becky Sharp” goes eighty-four minutes without a gray thing in it. Some of the faces come out pink.',
          effects: { production_costs: 1.03, genre_boost: { musical: .08 } } },
        { id: 'sag_formation', year: 1935, month: 7, big: true, place: 'Hollywood', shot: 'picketgate',
          title: 'Actors Join the Labor Movement',
          text: 'The Screen Actors Guild takes a union charter. Contracts are being read, some for the first time.',
          effects: { talent_cost_modifier: .1 } },
        { id: 'will_rogers_death', year: 1935, month: 8, grave: true, place: 'Point Barrow, Alaska', shot: 'funeral',
          title: 'Will Rogers Killed in Alaska',
          text: 'He was flying with Wiley Post. Twelve thousand theaters went dark for two minutes.',
          then: { shot: 'queue', text: 'Two of his pictures have not opened yet.' },
          effects: { genre_boost: { comedy: -.05 } } },
        { id: 'huey_long_assassination', year: 1935, month: 9, grave: true, place: 'Baton Rouge', shot: 'funeral',
          title: 'Senator Long Shot in Baton Rouge',
          text: 'He was hit in the capitol he built, and died two days later.',
          then: { text: 'They buried him on the lawn in front of it.' } },
        { id: 'top_hat_success', year: 1935, month: 9, place: 'New York', shot: 'queue',
          title: '“Top Hat” Breaks the House Record',
          text: 'Radio City has never been so full for a man in tails. The ushers are humming.' },

        // ---- 1936 ----
        { id: 'directors_guild_founded', year: 1936, month: 1, place: 'Hollywood', shot: 'aerial',
          title: 'The Directors Form a Guild',
          text: 'They want time to prepare and a look at the cut. Some would settle for reading the script.',
          effects: { talent_cost_modifier: .05 } },
        { id: 'modern_times', year: 1936, month: 2, place: 'New York', shot: 'drama1',
          title: 'Chaplin Still Will Not Talk',
          text: 'Eight years after sound, “Modern Times” lets the Tramp sing one song, in no known language.' },
        { id: 'oscars_larger_venue', year: 1936, month: 3, big: true, place: 'Los Angeles', shot: 'statuette',
          title: 'The Academy Dinner Thins Out',
          text: 'The guilds tell their members to stay away. The waiters report excellent sight lines.' },
        { id: 'great_ziegfeld', year: 1936, month: 4, place: 'New York', shot: 'musical0',
          title: 'Three Hours of Ziegfeld',
          text: 'One staircase in it cost $220,000. The audience is given plenty of time to look at the stairs.' },
        { id: 'gwtw_rights_record', year: 1936, month: 7, place: 'New York', shot: 'biography2',
          title: '$50,000 for a First Novel',
          text: 'David Selznick buys a thousand pages about Georgia. Every author alive has put up the price.',
          effects: { budget_risk_modifier: .1 } },
        { id: 'spanish_civil_war', year: 1936, month: 8, grave: true, place: 'Madrid', shot: 'europe',
          title: 'Civil War in Spain',
          text: 'The army has risen against the Republic. Madrid is holding.',
          then: { shot: 'war0', text: 'Volunteers are arriving from countries that have declined to send any.' } },
        { id: 'roosevelt_landslide', year: 1936, month: 11, place: 'Washington', shot: 'ballot',
          title: 'Roosevelt Takes All but Two',
          text: 'The Literary Digest polled two million people and called it for Landon. It is looking into this.' },
        { id: 'abdication', year: 1936, month: 12, place: 'London', shot: 'radio',
          title: 'The King Gives It Up for Love',
          text: 'He told the world by radio. Every writer in Hollywood had the same idea by lunchtime.' },

        // ---- 1937 ----
        { id: 'republic_serial_boom', year: 1937, month: 3, place: 'Hollywood', shot: 'western3',
          title: 'Saturdays Belong to the Serials',
          text: 'Fifteen chapters and fourteen cliffs. The children come back every week to see who fell.',
          effects: { genre_boost: { western: .1 } } },
        { id: 'errol_flynn_scandals', year: 1937, month: 4, place: 'Madrid', shot: 'adventure1',
          title: 'Errol Flynn Dead, Then Not',
          text: 'A day of obituaries from Spain, then a cable from the deceased. His next picture opens in May.' },
        { id: 'labor_strikes', year: 1937, month: 5, place: 'Hollywood', shot: 'picketgate',
          title: 'Pickets at Every Studio Gate',
          text: 'Painters and make-up men are out. The actors threatened to follow and had a contract in a week.',
          effects: { production_costs: 1.08 } },
        { id: 'hindenburg', year: 1937, month: 5, grave: true, place: 'Lakehurst, New Jersey', shot: 'funeral',
          title: 'The Hindenburg Burns',
          text: 'Thirty-six are dead. The newsreel crews had come to film a landing.',
          then: { shot: 'radio', text: 'A Chicago announcer went on talking. The whole country has now heard his voice.' } },
        { id: 'jean_harlow_death', year: 1937, month: 6, grave: true, place: 'Los Angeles', shot: 'funeral',
          title: 'Jean Harlow Dead at Twenty-Six',
          text: 'She was taken ill on the set of a picture that was nearly finished.',
          then: { shot: 'aerial', text: 'The studio wanted to start again with somebody else. The public wrote in and said no.' } },
        { id: 'roosevelt_recession', year: 1937, month: 11, place: 'Washington', shot: 'capitol',
          title: 'The Slump Comes Back',
          text: 'Steel is down, stocks are down and so is Saturday night. Washington prefers the word recession.',
          effects: { box_office_modifier: -.08 } },
        { id: 'snow_white', year: 1937, month: 12, big: true, place: 'Los Angeles', shot: 'premiere',
          title: 'A Cartoon Runs 83 Minutes',
          text: 'Disney spent a million and a half on drawings, and hard men wept. Every budget in town just grew.',
          effects: { production_costs: 1.2, genre_boost: { comedy: .05 } } },

        // ---- 1938 ----
        { id: 'anschluss_austria', year: 1938, month: 3, grave: true, place: 'Vienna', shot: 'europe',
          title: 'German Troops Enter Vienna',
          text: 'Austria is gone in a weekend. Its actors and directors are on the trains.',
          then: { shot: 'romance2', text: 'Every studio has had cables from Vienna. Most of them ask for work and an affidavit.' } },
        { id: 'box_office_poison', year: 1938, month: 5, place: 'New York', shot: 'stage',
          title: 'Theater Owners Name Names',
          text: 'A red-bordered advertisement lists the stars called poison. The complaint is that they have contracts.' },
        { id: 'superman_debuts', year: 1938, month: 6, place: 'New York', shot: 'radio',
          title: 'A Strongman for Ten Cents',
          text: 'A fellow in tights lifts an automobile on the cover. The two boys who invented him got $130.' },
        { id: 'howard_hughes_record', year: 1938, month: 7, place: 'New York', shot: 'airfield',
          title: 'Howard Hughes Rounds the World',
          text: 'It took him ninety-one hours. His flying picture took him three years.',
          effects: { genre_boost: { action: .08 } } },
        { id: 'recession_recovery', year: 1938, month: 7, place: 'Pittsburgh', shot: 'queue',
          title: 'The Slump Lets Go',
          text: 'The mills are hiring again and the Saturday line is back around the corner.',
          effects: { box_office_modifier: .08 } },
        { id: 'paramount_case_filed', year: 1938, month: 7, place: 'Washington', shot: 'court',
          title: 'Washington Sues the Studios',
          text: 'The government objects to one company making the picture and owning the theater. Eight object back.' },
        { id: 'war_of_worlds', year: 1938, month: 10, big: true, place: 'Grovers Mill, New Jersey', shot: 'radio',
          title: 'Martians Land in New Jersey',
          text: 'It was a radio play. Orson Welles is twenty-three and says he is terribly sorry.' },
        { id: 'wizard_of_oz_filming', year: 1938, month: 12, place: 'Culver City', shot: 'stage',
          title: 'Oz Is on Its Third Director',
          text: 'It is also on its second Tin Man. The dog has kept the part.',
          effects: { genre_boost: { horror: .08 } } },

        // ---- 1939 ----
        { id: 'vivien_leigh_scarlett', year: 1939, month: 1, place: 'Culver City', shot: 'drama5',
          title: 'Scarlett O’Hara Is English',
          text: 'Two years and 1,400 interviews. The South asked only that she not be a Yankee.' },
        { id: 'television_worlds_fair', year: 1939, month: 4, place: 'New York', shot: 'television',
          title: 'The President Is on Television',
          text: 'A few thousand people saw him open the Fair. The set costs nearly as much as a car.' },
        { id: 'b_western_peak', year: 1939, month: 6, place: 'Hollywood', shot: 'western5',
          title: 'Every Star Is on a Horse',
          text: 'The big studios have all gone west at once. The horses are working Sundays.',
          effects: { genre_boost: { western: .08 } } },
        { id: 'the_women_premiere', year: 1939, month: 9, place: 'New York', shot: 'stage',
          title: '130 Women and Not One Man',
          text: 'Even the lap dogs are female. The men are in the audience, being looked at.',
          effects: { genre_boost: { romance: .1 } } },
        { id: 'war_in_europe_markets', year: 1939, month: 9, big: true, grave: true, place: 'London', shot: 'europe',
          title: 'Britain and France Declare War',
          text: 'Germany has invaded Poland. London has shut every cinema until further notice.',
          then: { shot: 'aerial', text: 'Half the British actors in Hollywood telephoned the consul. He told them to go on working.' },
          effects: { box_office_modifier: -.05 } },
        { id: 'gone_with_wind', year: 1939, month: 12, big: true, place: 'Atlanta', shot: 'premiere',
          title: 'Atlanta Burns, to Applause',
          text: 'Nearly four hours and nearly four million dollars. Everybody else’s picture just got smaller.',
          effects: { production_costs: 1.15, genre_boost: { drama: .2 } } },

        // ---- 1940 ----
        { id: 'hattie_mcdaniel_oscar', year: 1940, month: 2, place: 'Los Angeles', shot: 'statuette',
          title: 'Hattie McDaniel Wins the Award',
          text: 'She is the first Black performer to win one. Her table was set against the far wall.' },
        { id: 'fall_of_paris', year: 1940, month: 6, big: true, grave: true, place: 'Paris', shot: 'europe',
          title: 'The Germans Are in Paris',
          text: 'The city was declared open and was not defended.',
          then: { shot: 'romance4', text: 'The lifts at the Eiffel Tower are out of order. Nobody will say how.' } },
        { id: 'selective_service', year: 1940, month: 9, big: true, place: 'Washington', shot: 'capitol',
          title: 'The Draft Comes in Peacetime',
          text: 'Every man from twenty-one to thirty-five must register. Most leading men are that age, or say so.' },
        { id: 'great_dictator', year: 1940, month: 10, place: 'New York', shot: 'biography1',
          title: 'Chaplin Speaks, at Hitler',
          text: 'His first talking part is a dictator with a familiar mustache. Berlin has not booked it.',
          effects: { genre_boost: { drama: .05 } } },
        { id: 'peacetime_draft', year: 1940, month: 10, place: 'Washington', shot: 'radio',
          title: 'Number 158 Comes Up First',
          text: 'The numbers came out of a fishbowl, one at a time. Sixteen million men were listening.' },
        { id: 'fdr_third_term', year: 1940, month: 11, place: 'Washington', shot: 'ballot',
          title: 'Roosevelt Wins a Third Term',
          text: 'Nobody has ever had one before. Mr. Willkie has been a gentleman about it.' },
        { id: 'fantasia_released', year: 1940, month: 11, place: 'New York', shot: 'musical3',
          title: 'Mickey Mouse Meets Stokowski',
          text: 'Two hours of Bach, Beethoven and dancing hippopotamuses. The sound equipment came by freight car.' },

        // ---- 1941 ----
        { id: 'uso_founded', year: 1941, month: 2, place: 'New York', shot: 'stage',
          title: 'The U.S.O. Opens for Business',
          text: 'Six charities will look after soldiers on leave. They have wired Hollywood for girls and jokes.' },
        { id: 'lend_lease_economy', year: 1941, month: 3, place: 'Washington', shot: 'capitol',
          title: 'America Lends the Guns',
          text: 'Seven billion dollars’ worth, to Britain. Plywood and paint have gone up already.',
          effects: { production_costs: 1.03, genre_boost: { war: .05 } } },
        { id: 'citizen_kane', year: 1941, month: 5, big: true, place: 'New York', shot: 'premiere',
          title: '“Citizen Kane” Opens Over Hearst',
          text: 'A publisher believes he is in it. His newspapers have not printed its name.' },
        { id: 'disney_strike', year: 1941, month: 6, place: 'Burbank', shot: 'picketgate',
          title: 'Mickey Mouse on the Picket Line',
          text: 'The men who draw him have walked out. Labor has never had such good-looking signs.' },
        { id: 'sergeant_york', year: 1941, month: 7, place: 'New York', shot: 'war0',
          title: 'Sergeant York Comes to Broadway',
          text: 'The real one came up from Tennessee for the opening, and some of Tennessee came with him.',
          effects: { genre_boost: { war: .15 } } },
        { id: 'propaganda_hearings', year: 1941, month: 9, place: 'Washington', shot: 'hearing2',
          title: 'Senators Investigate the Movies',
          text: 'They say Hollywood is selling a war. Several admit they have not seen the pictures.' },
        { id: 'pearl_harbor', year: 1941, month: 12, big: true, grave: true, place: 'Honolulu', shot: 'harbor',
          title: 'Pearl Harbor Attacked',
          text: 'Japanese planes struck the fleet on Sunday morning. The country is at war.',
          then: { shot: 'aerial', text: 'The Army has the studios’ trucks. Five hundred of its men are sleeping at Walt Disney’s.' },
          effects: { war_active: true, production_costs: .95, genre_boost: { musical: .1 } } },

        // ---- 1942 ----
        { id: 'hollywood_victory_committee', year: 1942, month: 1, place: 'Hollywood', shot: 'bonds',
          title: 'Hollywood Reports for Duty',
          text: 'Stars are booked for camps, hospitals and bond counters. Nobody has mentioned ten per cent.' },
        { id: 'lombard_lost', year: 1942, month: 1, grave: true, place: 'Las Vegas, Nevada', shot: 'funeral',
          title: 'Carole Lombard Lost in Air Crash',
          text: 'Her plane struck a mountain outside Las Vegas. Her mother and twenty others were aboard.',
          then: { shot: 'bonds', text: 'She had sold two million dollars in war bonds the day before.' } },
        { id: 'wartime_attendance_boom', year: 1942, month: 1, place: 'Los Angeles', shot: 'homefront',
          title: 'The Swing Shift Goes to the Movies',
          text: 'The war plants never close, so some theaters have stopped closing. The three o’clock show is full.',
          effects: { box_office_modifier: .1 } },
        { id: 'japanese_internment', year: 1942, month: 2, grave: true, place: 'San Francisco', shot: 'camp',
          title: 'Japanese Americans Ordered Out',
          text: 'About 120,000 people, most of them citizens, must leave the coast for camps inland.',
          then: { text: 'They may bring what they can carry.' } },
        { id: 'bing_crosby_charts', year: 1942, month: 5, place: 'Los Angeles', shot: 'musical4',
          title: 'Crosby Sings of a White Christmas',
          text: 'He recorded it on the twenty-ninth of May, in eighteen minutes. It was warm out.',
          effects: { genre_boost: { musical: .1 } } },
        { id: 'coast_dimout', year: 1942, month: 8, place: 'Los Angeles', shot: 'war4',
          title: 'The Coast Turns Down Its Lights',
          text: 'Searchlights and neon are off along the ocean. Premieres can be found by the noise.' },
        { id: 'mrs_miniver_oscars', year: 1942, month: 9, place: 'New York', shot: 'queue',
          title: '“Mrs. Miniver” Will Not Be Moved',
          text: 'Ten weeks at Radio City, which is a record. Handkerchiefs are not rationed yet.' },
        { id: 'war_bond_drives', year: 1942, month: 9, place: 'Washington', shot: 'bonds',
          title: 'Stars Sell $838 Million in Bonds',
          text: 'Three hundred cities in thirty days. The stars are hoarse and the Treasury is delighted.',
          effects: { box_office_modifier: .05 } },
        { id: 'casablanca_premiere', year: 1942, month: 11, big: true, place: 'New York', shot: 'premiere',
          title: 'Casablanca Falls, Then Opens',
          text: 'The troops landed on the eighth. The studio saw the headlines and followed on the twenty-sixth.',
          effects: { genre_boost: { romance: .12 } } },

        // ---- 1943 ----
        { id: 'film_noir_emerges', year: 1943, month: 1, big: true, place: 'Hollywood', shot: 'noir1',
          title: 'The Pictures Go Dark',
          text: 'Washington has put a $5,000 ceiling on new sets. Directors have started filming the shadows.',
          effects: { genre_boost: { noir: .265 } } },
        { id: 'outlaw_censorship_fight', year: 1943, month: 2, place: 'San Francisco', shot: 'western2',
          title: 'San Francisco Sees “The Outlaw”',
          text: 'Howard Hughes and the censors argued two years over a blouse. The line goes round the block.' },
        { id: 'film_noir_style', year: 1943, month: 3, place: 'Hollywood', shot: 'noir5',
          title: 'Night Moves Indoors',
          text: 'The coast is dimmed out, so the studios are making their own dark. Fog comes by the barrel.' },
        { id: 'betty_grable_star', year: 1943, month: 6, place: 'Hollywood', shot: 'stage',
          title: 'Five Million Want the Same Photo',
          text: 'Betty Grable, looking over one shoulder. It hangs wherever the Army sleeps.',
          effects: { genre_boost: { musical: .15 } } },
        { id: 'oklahoma_broadway', year: 1943, month: 8, place: 'New York', shot: 'musical5',
          title: 'Nobody Can Get Into “Oklahoma!”',
          text: 'It opened in March and the seats are gone till Christmas. Every studio wants a cowboy who can sing.',
          effects: { genre_boost: { musical: .166 } } },
        { id: 'tehran_conference', year: 1943, month: 11, place: 'Washington', shot: 'capitol',
          title: 'The Big Three Are Out of Town',
          text: 'The President, the Prime Minister and the Marshal are all traveling. Nobody will say where.' },

        // ---- 1944 ----
        { id: 'dday_invasion', year: 1944, month: 6, big: true, grave: true, place: 'Normandy', shot: 'beach',
          title: 'Allied Troops Land in France',
          text: 'The greatest fleet ever assembled is off the coast. Tonight the newsreel is the feature.',
          then: { shot: 'radio', text: 'Churches opened before dawn. The President went on the radio tonight and read a prayer.' } },
        { id: 'fifth_war_loan', year: 1944, month: 6, place: 'Washington', shot: 'bonds',
          title: 'Sixteen Billion, Please',
          text: 'The Fifth War Loan opened six days after the landings. The stars are back on the trains.',
          effects: { box_office_modifier: .04 } },
        { id: 'paris_liberated', year: 1944, month: 8, big: true, place: 'Paris', shot: 'victory',
          title: 'Paris Is Free',
          text: 'General de Gaulle walked down the Champs-Élysées. So did everyone else.' },
        { id: 'war_bonds_success', year: 1944, month: 9, place: 'Washington', shot: 'bonds',
          title: 'The Loan Runs Four Billion Over',
          text: 'The Treasury asked for sixteen billion and took twenty and a half. No picture has done that.' },
        { id: 'double_indemnity', year: 1944, month: 9, place: 'New York', shot: 'noir0',
          title: 'An Insurance Man Does It for Love',
          text: '“Double Indemnity” has nobody in it to like and a full house. Venetian blinds are sold out.',
          effects: { genre_boost: { noir: .08 } } },
        { id: 'lauren_bacall_discovered', year: 1944, month: 10, place: 'New York', shot: 'noir4',
          title: 'A New Girl Asks for a Match',
          text: 'Lauren Bacall is twenty. The whole country has been taught how to whistle.' },
        { id: 'de_havilland_decision', year: 1944, month: 12, place: 'Los Angeles', shot: 'court',
          title: 'Seven Years Means Seven Years',
          text: 'Olivia de Havilland sued over her contract and won. Every star in town is looking at a calendar.',
          effects: { talent_cost_modifier: .1 } },

        // ---- 1945 ----
        { id: 'csu_strike_begins', year: 1945, month: 3, place: 'Hollywood', shot: 'picketgate',
          title: 'The Set Decorators Walk Out',
          text: 'The quarrel is over fewer than eighty of them. Ten thousand others are out too.',
          effects: { production_costs: 1.1, budget_risk_modifier: .2 } },
        { id: 'roosevelt_dies', year: 1945, month: 4, big: true, grave: true, place: 'Warm Springs, Georgia', shot: 'funeral',
          title: 'President Roosevelt Is Dead',
          text: 'Harry Truman has taken the oath. Every studio stopped work within the hour.',
          then: { shot: 'radio', text: 'He was sitting for his portrait. It will not be finished.' } },
        { id: 've_day', year: 1945, month: 5, big: true, place: 'New York', shot: 'victory',
          title: 'Germany Surrenders',
          text: 'The war in Europe is over. The one in the Pacific is not.' },
        { id: 'wwii_ends', year: 1945, month: 8, big: true, place: 'Washington', shot: 'victory',
          title: 'The War Is Over',
          text: 'Japan has surrendered. Twelve million men and women are waiting for a ride home.',
          effects: { war_active: false } },
        { id: 'vj_day_celebration', year: 1945, month: 8, place: 'New York', shot: 'repeal',
          title: 'Two Million in Times Square',
          text: 'The picture houses stayed open all night. Nobody inside could tell you what was showing.',
          effects: { box_office_modifier: .08 } },
        { id: 'hollywood_black_friday', year: 1945, month: 10, place: 'Burbank', shot: 'picketgate',
          title: 'Fire Hoses at the Studio Gate',
          text: 'Pickets, tear gas and three overturned cars before breakfast. The newsreels had a short drive.',
          effects: { production_costs: 1.03 } },
        { id: 'csu_strike_settled', year: 1945, month: 11, place: 'Hollywood', shot: 'aerial',
          title: 'The Set Decorators Come Back',
          text: 'Eight months on the pavement. Both sides say they won, and both look it.',
          effects: { production_costs: .93 } },
        { id: 'lost_weekend', year: 1945, month: 12, place: 'New York', shot: 'noir3',
          title: 'Nobody Sings in “The Lost Weekend”',
          text: 'A man drinks for four days and the public lines up to watch. The bars are nervous.',
          effects: { genre_boost: { drama: .08 } } },

        // ---- 1946 ----
        { id: 'capra_returns', year: 1946, month: 1, place: 'Hollywood', shot: 'aerial',
          title: 'The Directors Are Home',
          text: 'Capra, Stevens and Wyler have started their own company. They have had enough of orders.' },
        { id: 'record_box_office', year: 1946, month: 3, big: true, place: 'New York', shot: 'queue',
          title: 'Ninety Million a Week',
          text: 'The soldiers are home with money in hand, and there is nothing to buy but a ticket.',
          effects: { box_office_modifier: .25 } },
        { id: 'star_salary_spiral', year: 1946, month: 5, place: 'Hollywood', shot: 'premiere',
          title: 'Stars Ask for a Piece of It',
          text: 'Salary is for supporting players. The leads would like a percentage.',
          effects: { talent_cost_modifier: .15 } },
        { id: 'bikini_atomic_tests', year: 1946, month: 7, big: true, place: 'Bikini Atoll', shot: 'atomic',
          title: 'Ninety Ships and One Bomb',
          text: 'The Navy used half the world’s supply of movie film to record it. Everyone else is waiting.',
          effects: { genre_boost: { sci_fi: .1 } } },
        { id: 'cannes_festival', year: 1946, month: 9, place: 'Cannes', shot: 'riviera',
          title: 'Cannes Finally Holds Its Festival',
          text: 'It was planned for September 1939. So many pictures share first prize that nobody went home cross.' },
        { id: 'csu_lockout', year: 1946, month: 9, place: 'Hollywood', shot: 'picketgate',
          title: 'The Carpenters Are Locked Out',
          text: 'They will not touch sets another union put up. Somebody else is painting them, for more.',
          effects: { production_costs: 1.08 } },
        { id: 'best_years_phenomenon', year: 1946, month: 11, big: true, place: 'New York', shot: 'drama3',
          title: 'Three Men Come Home, on Film',
          text: '“The Best Years of Our Lives” runs 172 minutes and makes no speeches. Nobody left early.',
          effects: { genre_boost: { drama: .2135 } } },

        // ---- 1947 ----
        { id: 'jackie_robinson', year: 1947, month: 4, place: 'Brooklyn', shot: 'radio',
          title: 'Jackie Robinson Starts at First',
          text: 'He is the first Black player in the majors in sixty years. Brooklyn won.' },
        { id: 'miracle_34th_street', year: 1947, month: 6, place: 'New York', shot: 'queue',
          title: 'A Christmas Picture Opens in June',
          text: 'The advertisements leave out Santa Claus. The public found him anyway.',
          effects: { genre_boost: { comedy: .08 } } },
        { id: 'drive_in_expansion', year: 1947, month: 6, place: 'Camden, New Jersey', shot: 'comedy1',
          title: 'The Audience Stays in the Car',
          text: 'Drive-ins are going up in every cornfield. The sound is poor and the privacy is excellent.',
          effects: { box_office_modifier: .02 } },
        { id: 'labor_peace_at_a_price', year: 1947, month: 8, place: 'Hollywood', shot: 'aerial',
          title: 'Peace on the Lots, for a Price',
          text: 'The strike is broken rather than settled. The new labor law had a good deal to do with it.',
          effects: { production_costs: .92 } },
        { id: 'british_import_duty', year: 1947, month: 8, place: 'London', shot: 'war4',
          title: 'Britain Takes Seventy-Five Percent',
          text: 'London taxes American pictures, so Hollywood has stopped sending them. Britain will see reissues.',
          effects: { box_office_modifier: -.06 } },
        { id: 'huac_begins', year: 1947, month: 10, big: true, grave: true, place: 'Washington', shot: 'hearing2',
          title: 'Congress Calls Hollywood',
          text: 'The question is whether you are now or have ever been. Ten witnesses decline to answer it.',
          then: { text: 'An eleventh was polite about it, and left for Europe the next day.' },
          effects: { huac_active: true, blacklist_active: true } },
        { id: 'blacklist_expands', year: 1947, month: 12, grave: true, place: 'New York', shot: 'court',
          title: 'The Studios Fire the Ten',
          text: 'Fifty executives met at the Waldorf and signed a statement. Nobody will say there is a list.',
          then: { shot: 'aerial', text: 'Their contracts had a clause about morals. The studios have found a use for it.' } },

        // ---- 1948 ----
        { id: 'treasure_sierra_madre', year: 1948, month: 1, place: 'New York', shot: 'western4',
          title: 'Three Men Go Mad for Gold',
          text: 'John Huston took it to Mexico and gave his father the best part.',
          effects: { genre_boost: { noir: .08 } } },
        { id: 'anglo_film_settlement', year: 1948, month: 3, place: 'London', shot: 'war4',
          title: 'Britain Lifts the Film Tax',
          text: 'The pictures may go in. Most of the money may not come out.',
          effects: { box_office_modifier: .04 } },
        { id: 'paramount_decree', year: 1948, month: 5, big: true, place: 'Washington', shot: 'court',
          title: 'Court Breaks Up the Studios',
          text: 'United States v. Paramount. Whoever makes the pictures will have to give up the theaters.',
          effects: { vertical_integration_ends: true } },
        { id: 'rko_struggles', year: 1948, month: 5, place: 'Hollywood', shot: 'aerial',
          title: 'Howard Hughes Buys a Studio',
          text: 'He paid nearly nine million dollars for it. He has not yet been seen on the lot.' },
        { id: 'television_threat', year: 1948, month: 8, big: true, place: 'New York', shot: 'television',
          title: 'Television Moves In',
          text: 'There is a vaudeville show in the living room on Tuesdays. It is free, and nobody has to park.',
          effects: { box_office_modifier: -.15 } },
        { id: 'television_takeoff', year: 1948, month: 10, place: 'Washington', shot: 'television',
          title: 'Washington Freezes New Stations',
          text: 'There are more applications than channels. The stations already on the air have not complained.',
          effects: { box_office_modifier: -.03 } },
        { id: 'truman_upsets_dewey', year: 1948, month: 11, place: 'St. Louis', shot: 'ballot',
          title: 'Truman Wins; Chicago Says Dewey',
          text: 'The Tribune went to press early. The President is holding up a copy.' },

        // ---- 1949 ----
        { id: 'consent_decrees_begin', year: 1949, month: 3, place: 'New York', shot: 'court',
          title: 'The Biggest Chain Is Cut Loose',
          text: 'Paramount agrees to part with its theaters. Every booking will be sold by itself from now on.',
          effects: { distribution_cost_modifier: .05 } },
        { id: 'hollywood_ten_jailed', year: 1949, month: 6, grave: true, place: 'Washington', shot: 'court',
          title: 'Two of the Ten Lose Their Appeal',
          text: 'The sentence is a year in prison, for declining to answer. The Supreme Court is next.',
          then: { shot: 'biography2', text: 'Some of them are still writing. It goes out under other people’s names.' } },
        { id: 'television_two_million', year: 1949, month: 6, place: 'New York', shot: 'television',
          title: 'Two Million Sets and Counting',
          text: 'The neighbors come over instead of going out. They have started bringing chairs.',
          effects: { box_office_modifier: -.04 } },
        { id: 'bergman_rossellini', year: 1949, month: 8, place: 'Rome', shot: 'riviera',
          title: 'Ingrid Bergman Stays in Italy',
          text: 'She is giving up her husband and pictures for Mr. Rossellini. Several editors have had to lie down.' },
        { id: 'b_picture_squeeze', year: 1949, month: 10, place: 'Hollywood', shot: 'western0',
          title: 'Cheap Pictures Get Expensive',
          text: 'A six-day western costs more to make and rents for the same. Poverty Row is counting horses.',
          effects: { production_costs: 1.02, genre_boost: { western: -.05 } } },
        { id: 'golden_age_ends', year: 1949, month: 12, big: true, place: 'Hollywood', shot: 'aerial',
          title: 'The Old Town Closes Its Books',
          text: 'The theaters are going, the stars are free and the parlor has a screen. Happy New Year.' }
    ];

    // Lasting multipliers on the books. 'times' carries the multiplier, 'plus' carries the change in it.
    const LEDGER = {
        production_costs: ['productionCost', 'times', 'Production costs'],
        box_office_modifier: ['boxOffice', 'plus', 'Ticket sales'],
        distribution_cost_modifier: ['distributionCost', 'plus', 'Prints and advertising'],
        talent_cost_modifier: ['talentCost', 'plus', 'Salaries']
    };
    const PICTURES = {
        action: 'Action', biography: 'Biographies', comedy: 'Comedies', crime: 'Crime pictures', drama: 'Dramas',
        gangster: 'Gangster pictures', horror: 'Horror and fantasy', musical: 'Musicals', noir: 'Film noir', romance: 'Romances',
        sci_fi: 'Science fiction', war: 'War pictures', western: 'Westerns'
    };
    const STANDING = {
        censorship_active: { true: 'Every script needs the seal' },
        war_active: { true: 'Leading men will be drafted', false: 'The leading men come home' },
        huac_active: { true: 'Expect a subpoena' },
        blacklist_active: { true: 'Some artists cannot be hired' },
        vertical_integration_ends: { true: 'Studio theaters must be sold' }
    };
    const clamp = (n, low, high) => Math.max(low, Math.min(high, n));

    function applyEventEffects(event, s) {
        s.eventMods = Object.assign({ genre: {}, boxOffice: 1, productionCost: 1, distributionCost: 1, talentCost: 1, budgetRisk: 0 }, s.eventMods);
        const mods = s.eventMods;
        for (const [key, value] of Object.entries(event.effects || {})) {
            if (key === 'genre_boost') {
                for (const [genre, change] of Object.entries(value)) mods.genre[genre] = clamp((mods.genre[genre] || 1) * (1 + change), .5, 2);
            } else if (LEDGER[key]) {
                const [line, how] = LEDGER[key];
                mods[line] = clamp(mods[line] * (how === 'times' ? value : 1 + value), .4, 2.5);
            } else if (key === 'budget_risk_modifier') {
                mods.budgetRisk += value;
            } else if (key === 'censorship_active') {
                s.censorshipActive = value;
            } else if (key === 'war_active') {
                s.warActive = value;
            } else if (key === 'huac_active') {
                s.huacActive = value;
            } else if (key === 'blacklist_active') {
                s.blacklistActive = value;
            } else if (key === 'vertical_integration_ends') {
                window.FinancialSystem?.applyParamountDecree?.(s);
            } else {
                (s.__unhandledEffects ||= []).push(event.id + ':' + key);
                console.warn('Unhandled historical effect: ' + key + ' (' + event.id + ')');
            }
        }
    }

    /** What an event does to the player, in the player's terms: ["Musicals +20%", …]. */
    function consequences(event) {
        const percent = change => (change > 0 ? '+' : '−') + Math.round(Math.abs(change) * 100) + '%';
        return Object.entries(event?.effects || {}).flatMap(([key, value]) => {
            if (key === 'genre_boost') return Object.entries(value).map(([genre, change]) => PICTURES[genre] + ' ' + percent(change));
            if (LEDGER[key]) return LEDGER[key][2] + ' ' + percent(LEDGER[key][1] === 'times' ? value - 1 : value);
            if (key === 'budget_risk_modifier') return 'Overruns more likely';
            return STANDING[key]?.[value] || [];
        });
    }

    function triggerEvent(event, s) {
        applyEventEffects(event, s);
        // The wire and the yearbook carry these. They ask for no decision, so the clock keeps running,
        // except for the four that js/ui/turning-points.js stops it for.
        window.HollywoodMogul.addAlert({
            type: 'info',
            message: event.title,
            detail: consequences(event).join(' · '),
            priority: event.big ? 'high' : 'normal'
        });
        (s.historicalEvents ||= []).push({ id: event.id, year: event.year, month: event.month, title: event.title });
        window.EventBus?.emit?.('history:event', event);
        return event;
    }

    /** Runs at the turn of each month. The save carries what has fired, so nothing fires twice. */
    function checkForEvents(s) {
        const fired = Array.isArray(s.triggeredHistoricalEvents) ? s.triggeredHistoricalEvents : s.triggeredHistoricalEvents = [];
        const month = s.currentDate.getMonth() + 1;
        const due = HISTORICAL_EVENTS.filter(e => e.year === s.gameYear && e.month === month && !fired.includes(e.id));
        for (const event of due) {
            fired.push(event.id);
            triggerEvent(event, s);
        }
        return due.length ? due : null;
    }

    const getEventById = id => HISTORICAL_EVENTS.find(e => e.id === id) || null;
    const getEventsForYear = year => HISTORICAL_EVENTS.filter(e => e.year === year);

    return { HISTORICAL_EVENTS, checkForEvents, triggerEvent, applyEventEffects, consequences, getEventById, getEventsForYear };
})();
