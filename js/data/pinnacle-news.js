/**
 * What Pinnacle News has in the drawer. Every item is [place, still, headline,
 * line], and an optional last word says which years it is fit to be shown.
 * Headlines fit in 34 characters and lines in 104, which is what eight seconds
 * of screen will hold.
 */
window.PinnacleNews = (() => {
    'use strict';
    const wet = y => y > 1933, peace = y => y < 1942 || y > 1945;

    /** And finally. One a year that happened, with its month in front. */
    const LAST = {
        1933: [5, 'Chicago', 'stage', 'The Fair Has a Fan Dancer', 'Miss Sally Rand appears behind two ostrich feathers. The Hall of Science reports a quiet week.'],
        1934: [5, 'Callander, Ontario', 'radio', 'Five Girls, All Doing Nicely', 'The Dionnes were expecting one. The doctor has sent out for more hot water.'],
        1935: [1, 'Oakland, California', 'airfield', 'Miss Earhart Flies the Pacific', 'Honolulu to Oakland, alone, in a little over eighteen hours. She had the opera on the radio.'],
        1936: [9, 'New York', 'victory', 'Jesse Owens Brings Home Four', 'New York threw paper at him for miles. The hotel sent him up to his own party in the freight elevator.'],
        1937: [3, 'New York', 'queue', 'Dancing in the Aisles by Ten A.M.', 'Benny Goodman is playing a picture house. The ushers told them to sit, and two ushers were dancing.'],
        1938: [7, 'Dublin', 'airfield', 'Pilot Sets Out for California', 'Douglas Corrigan has landed in Ireland. He blames the compass, and is sticking to it.'],
        1939: [6, 'Hyde Park, New York', 'bonds', 'The King Eats a Hot Dog', 'The President served it on the porch. His Majesty asked for another, and for a beer.'],
        1940: [7, 'Hollywood', 'queue', 'A Rabbit Steals the Program', 'He asked the hunter what was up. The feature that followed has not been heard of since.'],
        1941: [7, 'Cleveland', 'ballot', 'DiMaggio Stopped After 56 Games', 'Two good plays at third base did it. The country may now go back to work.'],
        1942: [6, 'Washington', 'homefront', 'Rubber Drive Takes the Girdles', 'Old tires, raincoats and foundations are wanted. The nation sags, but willingly.'],
        1943: [1, 'Washington', 'radio', 'Sliced Bread Is Banned', 'Bakers may no longer do it for you. Husbands are being shown where the knife is kept.'],
        1944: [10, 'New York', 'queue', 'Thirty Thousand Girls, One Singer', 'Frank Sinatra is singing at a Broadway picture house. The ones already inside will not come out.'],
        1945: [2, 'Washington', 'repeal', 'The Vice President Obliges', 'Mr. Truman was at the piano when Lauren Bacall sat on it. Mrs. Truman feels he has played enough.'],
        1946: [7, 'Paris', 'riviera', 'A Bathing Suit Named for the Bomb', 'It was shown four days after the test. The usual models declined, so a dancer wore it.'],
        1947: [7, 'Roswell, New Mexico', 'airfield', 'Army Finds Saucer, Then Does Not', 'On Tuesday it was a flying disk. By Wednesday it was a weather balloon and nobody was at home.'],
        1948: [6, 'New York', 'radio', 'The Record That Will Not End', 'Half a symphony to a side. The listener gets up once, if the listener is still awake.'],
        1949: [6, 'Hollywood', 'television', 'Old Cowboy, New Trick', 'William Boyd bought back all his Hopalong pictures. Television is now paying him to run them.']
    };

    /** The other kind, which happens every week somewhere. */
    const DRAWER = [
        ['Omaha', 'comedy2', 'Goose Takes a Desk Job', 'It walked into the county clerk’s office on Monday. The filing is said to have improved.'],
        ['Milwaukee', 'comedy4', 'Tallest Cake in the State Moves', 'Seven tiers, one baker and a hill. The wedding has been moved to the bottom of it.'],
        ['Chicago', 'comedy5', 'Clock Runs Slow; Man Goes Up', 'The repairman is expected down by noon. He cannot say when that will be.'],
        ['Fort Wayne', 'comedy1', 'Shortcut Ends in Duck Pond', 'The map was four years old. The ducks have been very good about it.'],
        ['Atlantic City', 'comedy0', 'Waiter Saves the Champagne', 'He slipped on Friday and has not come down yet. Guests are asking for his table.'],
        ['Toledo', 'comedy3', 'Sleepwalker Crosses a State Line', 'He left in his pajamas on Sunday night. Michigan has mailed him back.'],
        ['Abilene, Kansas', 'western5', 'Cattle Take the Short Way', 'Two hundred head crossed the river and the ninth green. The club has ruled them a hazard.'],
        ['Bonneville, Utah', 'western0', 'Speed Record Attempt Is Postponed', 'The car has not come. The driver has borrowed a horse and gone to look for it.'],
        ['Deadwood, South Dakota', 'western3', 'Stagecoach Beats the Bus', 'It was got up for the visitors and meant as a joke. The bus company wants another race.'],
        ['Cheyenne', 'western4', 'Cowboy Song Reaches Last Verse', 'It has ninety-one of them. The cattle left at forty.'],
        ['Hartford', 'musical1', 'Stenographers Form a Daisy', 'It was the insurance company’s annual show. Claims will be looked at again on Monday.'],
        ['Asbury Park, New Jersey', 'musical0', 'Bridesmaids Outnumber the Guests', 'The bride could not leave anybody out. The church has asked them to come in shifts.'],
        ['Cleveland', 'musical3', 'Band Goes On Without Its Leader', 'He was held up in traffic. They finished early, and nobody got lost.'],
        ['Coney Island', 'musical5', 'Moon Is Found to Be Plywood', 'Couples have been proposing in front of it since 1926. The marriages are holding up.'],
        ['Danbury, Connecticut', 'biography1', 'The Hat Makers Hold a Convention', 'Nobody past the third row could see the speaker. The motion was carried by the front.'],
        ['Concord, New Hampshire', 'biography0', 'Novelist Finishes First Page', 'It has taken him since March. He is very pleased with the comma.'],
        ['Long Beach', 'riviera', 'Mayor Tries the New Beach', 'He went in to the knees. The band went in to the trombones.'],
        ['Des Moines', 'airfield', 'The Mail Arrives a Day Early', 'The pilot had a tail wind and a lunch engagement. Both are being looked into.'],
        ['Muncie, Indiana', 'radio', 'Whole Town Stays In for a Serial', 'Nobody runs a tap until it is over. The water company sets its clock by it.'],
        ['Dayton, Ohio', 'stage', 'Dancing Teacher Fills the House', 'Twelve pupils, two hundred relations and one piano. The second half has been put off to Thursday.'],
        ['Wheeling, West Virginia', 'bonds', 'Parade Loses Its Way', 'The band turned left at the bank. It was last heard crossing into Ohio.'],
        ['Pittsburgh', 'queue', 'Line Forms; Nobody Knows Why', 'Two hundred people waited an hour. The gentleman in front had stopped to tie his shoe.'],
        ['Terre Haute', 'ballot', 'Blank Billboard Draws a Crowd', 'It has said nothing since Friday. Several people have gone out and bought it.'],
        ['Washington', 'capitol', 'Senator Finishes Speaking', 'He rose on Tuesday against a bill. The bill was withdrawn on Wednesday.'],
        ['Reno', 'court', 'Couple Divorced, Share a Taxi', 'They argued about the tip as far as the station. They are to be married again in June.'],
        ['Topeka', 'drama2', 'Jury Is Out; So Is the Judge', 'The court has gone to lunch. It cannot agree on the check.'],
        ['The Bronx', 'drama0', 'Wash Day Is Read as a Signal', 'Mrs. Kessler hung out two shirts and a tablecloth. A tugboat in the river turned left.'],
        ['Elmira, New York', 'drama3', 'Long Goodbye Delays the Express', 'They began it at ten to nine. The nine o’clock left at half past, with both of them on it.'],
        ['Newport, Rhode Island', 'drama5', 'Mansion Sold; Owner Still Upstairs', 'He has forty rooms and is using them one at a time. The new people have reached the library.'],
        ['Boston', 'mystery1', 'Punctuality League Gives a Dinner', 'It was called for seven sharp. The founder sent his regrets at ten.'],
        ['Princeton, New Jersey', 'mystery0', 'Professor Finishes the Crossword', 'It took him from Tuesday to Friday. He would like a word with whoever wrote six down.'],
        ['Utica, New York', 'noir3', 'Wrong Number Leads to Altar', 'She was calling a dentist and got a bachelor. The dentist is invited.'],
        ['St. Louis', 'noir2', 'Elevator Out; Club Meets on Stairs', 'The Alpine Society was due on the ninth floor. It has made camp on the fifth.'],
        ['Kansas City', 'romance5', 'Six Hundred Waltz at Once', 'It is thought to be a record. Nobody was hurt who was not already dancing.'],
        ['Savannah', 'romance3', 'Bride Elopes with the Caterer', 'The groom got a note and kept the flowers. Lunch was served to those who had come for it.'],
        ['Hudson, New York', 'horror0', 'Haunted House Is Fully Booked', 'The ghost appears at ten and again at midnight. He is asking for Sundays off.'],
        ['Salem, Massachusetts', 'horror3', 'Night Watchman Frightens Himself', 'He met a man with a lantern by the gate. It was his relief, who has not been back either.'],
        ['Scranton', 'gangster3', 'Parked Car Leaves on Its Own', 'It went six blocks with nobody in it and stopped for a red light. The police have no complaint.'],
        ['Detroit', 'gangster1', 'Speakeasy Is Told of Repeal', 'It has kept the password. Regulars say it was never the drinks they came for.', wet],
        ['Milwaukee', 'repeal', 'Brewery Judges Its Own Contest', 'All the entries won. A recount is under way and may take the night.', wet],
        ['Gloucester, Massachusetts', 'adventure0', 'Clipper Race Enters Second Month', 'One entry has been sighted. The other is thought to have gone to Portugal.', peace],
        ['Philadelphia', 'adventure1', 'Fencing Club Meets at the Library', 'The gymnasium is being painted. Readers have asked them to keep the clashing down.'],
        ['Chattanooga', 'adventure2', 'Nature Club Finds the Short Way', 'It saves forty minutes. All eleven members came home by the road.'],
        ['San Diego', 'adventure4', 'Miniature Golf Has Gone Too Far', 'The ninth hole is lit by torches and opens its mouth. Par is five.'],
        ['Santa Fe', 'adventure5', 'Posse Is Looking for Itself', 'Nine riders set out on Saturday. A second party has gone to look for the first.'],
        ['Upper Egypt', 'adventure3', 'Air Tourist Lands at Wrong Ruins', 'He had come to see Luxor. He took forty photographs before anybody had the heart.', peace],
        ['New London, Connecticut', 'war3', 'Submarine Comes Up in a Regatta', 'The crew saw a starting flag and joined in. They were placed third.', peace],
        ['Burbank', 'homefront', 'Riveter Finds Her Wedding Ring', 'It was inside a wing. The bomber has been over Germany eleven times and is called Gladys.', y => y > 1942 && y < 1946],
        ['Cincinnati', 'television', 'Crowd Watches Crowd on Television', 'The camera was pointed at the street. They stayed an hour to see what would happen.', y => y > 1947]
    ];

    /** What the unit man says about a picture before there is anything to say. */
    const SETS = {
        gangster: ['The wardrobe has sent out for forty hats.', 'The bullets are sugar. Two have been eaten.', 'The heavy has been asked to scowl less in the love scene.'],
        western: ['The horses arrived first and have been fed first.', 'It is the same canyon as last time, from the other side.', 'The leading man has been introduced to his horse.'],
        musical: ['There are ninety dancers and one staircase.', 'The big number needs a crane and a doctor.', 'Nobody has slept since the tap floor went in.'],
        horror: ['The fog has a dressing room of its own.', 'The monster takes four hours to put on and lunches through a straw.', 'The cobwebs are sprayed on fresh every morning.'],
        comedy: ['Forty pies came on Monday. Thirty are left.', 'The dog has better notices than the director.', 'The crew laughed at the wrong scene. It is being rewritten.'],
        drama: ['Handkerchiefs are being bought by the gross.', 'There are three deathbeds, and they take turns.', 'It rains in every scene. The plumber has a credit.'],
        romance: ['There are two moons in it, both on wires.', 'The kiss is down for Thursday, weather permitting.', 'The stars are speaking, through their agents.'],
        war: ['The tanks are plywood and the mud is not.', 'The Army has lent a colonel, who would like some lines.', 'The trench has been dug twice, to get both sides in.'],
        mystery: ['Nobody has been told who did it, the murderer included.', 'The last page of the script is in the safe.', 'There are nine suspects and one bathroom.'],
        adventure: ['The jungle is on Stage Three and has to be watered.', 'The ship has sails, guns and no bottom.', 'The lion is elderly and answers to Walter.'],
        biography: ['The great man’s family has read the script and sent a lawyer.', 'The whiskers are correct. The facts are being looked into.', 'He now dies in the second reel, to save time.'],
        noir: ['It is being shot in the dark. The electricians have complained.', 'The street is wetted down every night at nine.', 'Everybody in it smokes. The fireman has a chair.'],
        crime: ['The safe is genuine. Nobody can open it.', 'A retired policeman is advising. So is a retired burglar.', 'The bank was built on Monday and robbed by Wednesday.'],
        thriller: ['The staircase did not creak. A man has been hired to see to it.', 'The knife is rubber and has been mislaid.', 'The telephone rings eleven times. Nobody on the set will answer one.'],
        sci_fi: ['The rocket hangs from two wires. The wires are being painted.', 'The ray gun is an egg beater, and is wanted back.', 'Mars is being built behind the stables.'],
        action: ['The stunt men have asked for Tuesday off.', 'The bridge can be blown up once.', 'The leading man does his own stunts, as far as the door.']
    };

    /** Your pictures, once somebody has seen them. */
    const NOTICES = {
        rave: ['Packs Them In', 'The line went round the block and met itself.', 'A man in Des Moines has seen it nine times and wants a part.', 'Theaters have sold the standing room and are looking at the stairs.', 'The critics ran out of adjectives on Thursday.'],
        positive: ['Is Well Liked', 'The notices are kind and the popcorn is gone.', 'Nobody asked for a refund, and two asked for the director.', 'It sends them home happy and a little late.', 'People are telling their friends, who are telling theirs to hurry.'],
        mixed: ['Divides the House', 'Half the audience stayed for the second show, to settle an argument.', 'One couple went in together and came out by separate doors.', 'The balcony liked it. Downstairs is writing to the papers.', 'Those who liked the start have not met those who liked the finish.'],
        negative: ['Clears the House', 'The critics left early. The audience beat them to the street.', 'The cartoon has been held over.', 'A theater in Omaha is using it for fire drill.', 'The organist was asked to keep playing until it was finished.']
    };
    const YOURS = {
        cutting: ['It ran two hours and ten minutes on Monday. The rest is being swept up.', 'The director would like it longer. The projectionist would like his dinner.', 'Two endings have been shot. The office is taking a vote.',
            'The best scene was found on the floor and has been put back.', 'The composer has seen it, and has gone home to lie down.'],
        casting: ['The carpenters start on Monday. The script is expected by then.', 'Four hundred came to read for the butler. The part has been cut.', 'One of the sets was a hotel last week. The guests have been told.',
            'The director has asked for rain, a train and six more weeks. He is getting the rain.', 'The leading man was shown the script. He has asked to be shown the salary again.', 'Everybody on the lot has read it, and the watchman has notes.'],
        prints: ['The laboratory is running all night. The studio hopes to need every one of them.', 'They go out by rail on Friday. The posters went on Tuesday, to the wrong towns.',
            'Nine cans to a picture, and the lids do not fit. The laboratory says they never have.', 'One was run for the accountants. They stayed to the end, which is taken as a good sign.'],
        broke: ['The studio says it has plenty of money. It asked what this camera would fetch.', 'The rumors about money are false, the studio says. It telephoned collect to say so.',
            'Payday has been moved to later in the week. The studio has not said which week.', 'The potted palms have gone back to the man who rents them. He took the pots as well.'],
        bank: ['Two gentlemen are counting the chairs. They were offered one each and declined.', 'They have got as far as the wardrobe. One of them has been seen in a cape.',
            'The gentlemen have found the projection room. They are staying for the second feature.'],
        idle: ['The stages have been swept. The guard has finished his book and is starting it again.', 'Nothing is being shot there this week. The echo is said to be excellent.', 'A cat has moved into Stage One. It is not under contract.',
            'The commissary is open, and serving itself.', 'A tour bus stopped at the gate on Thursday. The driver told them it was a school.', 'Somebody left a light on in one of the stages. It has been turned off.',
            'The switchboard took one call all week. It was for the laundry.'],
        won: ['The speech was short. The list of people thanked was not.', 'The winner thanked the crew by name, and then the crew’s wives.', 'It was carried out to the car and given the front seat.'],
        nominated: ['It had a good table and a clear view of the winners.', 'Its applause for the others was judged sincere.', 'It practiced the smile all week and used it once.'],
        // Where the picture's title goes there is a %.
        plain: ['The company on % stopped for a minute, and then went back to it.', 'On the set of % the lights were put out for a minute, and then put back on.']
    };
    /** Pinnacle's pictures, and everybody else's. */
    const THEIRS = {
        triumph: ['Strong men wept, and asked where they could see it again.', 'This reel is impartial, and has been four times.', 'It will be shown until everybody has admitted it.',
            'Opinion is divided between those who love it and those who have not been.', 'People are going in twice and coming out once.'],
        early: ['The public will catch up with it in due course.', 'Many who missed it were very well impressed.', 'Seats are still to be had, in most rows.',
            'It has been taken off, so as not to spoil people.', 'The second week was quieter, and so more respectful.'],
        hit: ['This reel was going to mention it further down.', 'The studio is telling people it always knew.', 'Three more like it start on Monday.',
            'This reel has not had time to see it.', 'There is no accounting for it, though the studio has tried.'],
        flop: ['The ushers remember it well.', 'The coming attractions were much admired.', 'It will be missed by its landlord.',
            'Theaters are keeping the frames.', 'A second opinion is being sought in Canada.'],
        plain: ['It goes out as scheduled. The studio has taken no advertisements.', 'It opens on the day it was booked for. There will be no speeches.']
    };
    // Where the camera has to go for each of them.
    const LOTS = { mgm: 'Culver City', warner: 'Burbank', rko: 'Gower Street', paramount: 'Marathon Street' };
    return { LAST, DRAWER, SETS, NOTICES, YOURS, THEIRS, LOTS };
})();
