/**
 * The cutting room. The negative and the preview slip live on the picture:
 * they survive saves and feed both the release calculation and the library.
 * Reading a cut, including to inspect a preview, never draws from game RNG.
 */
window.Screening = (function () {
    'use strict';

    // A strip is the footage on hand, two ways to cut it, and sometimes
    // an alternate requiring new photography. Each take has its own card.
    function strip(title, scene, close, broad, pickup) {
        return { title, scene, close, broad, pickup };
    }

    const scenes = {
        // First offers, 1933
        "Public Menace No. 1": strip("Two straws", "As boys they split a malt. Now the bootleggers own the block. One of them orders a malt and the counterman brings two straws out of habit.",
            ["Hold on him taking the second straw out.", "You could have stopped the picture there. I knew which boy was a goner."],
            ["Cut straight to his partner walking in with the cops.", "My kid brother yelled so loud I had to pay for the second show."],
            ["Bring the boys back. Same stools, same order, twenty years earlier.", "What an awful trick to let me see them little again."]),
        "Little Caesar's Empire": strip("The good chair", "The boss buys the building where his mother scrubs floors. We have two endings to the scene.",
            ["She lifts his feet to get at the floor.", "My mother would have done the other foot first."],
            ["She raises his rent.", "Give the old lady her own picture."]),
        "Scarface Nation": strip("The spelling lesson", "He’s finally got his name in electric lights. They’ve left a letter out. The English lesson he took in reel one comes in handy.",
            ["Keep the minute it takes him to sound it out.", "I was ashamed of how quick I laughed."],
            ["Have him buy the sign company.", "I wish you’d let him buy my landlord."]),
        "Scarlet Nights": strip("Small change", "Her first night in a mansion. In the long shot she checks the sofa cushions for loose change. The close shot makes her look born to the place.",
            ["Let her find a nickel.", "I did that in the lobby on the way out."],
            ["Print the close-up. Give her the room.", "Please tell me who made the dress."],
            ["Shoot an insert. She puts the nickel back for the maid.", "That five cents got a bigger hand than the wedding."]),
        "Angel Face": strip("Going up", "The elevator man has seen her move up one floor at a time. Today she gets his key to the executive lift.",
            ["Stay with him pushing the button for nobody.", "I operate a lift. You miss people."],
            ["Follow her in. The president is holding his own hat.", "Every stenographer in town is going to see this."]),
        "The Scarlet-Haired Woman": strip("Dear Sir", "She has to type the letter in which her employer leaves his wife. He’s pacing and dictating much too fast.",
            ["She finishes it before he does.", "I started wondering how many of those she’d typed."],
            ["She sticks in a paragraph about alimony.", "I nearly swallowed a hairpin."]),
        "The Divorcée of Fifth Avenue": strip("His side of the bed", "He’s home at last. The woman who spent the first act waiting for him has fallen asleep diagonally.",
            ["Let him stand there. Give him time to get cold.", "That extra pillow had more sense than I had at twenty."],
            ["Pan across to his pillow on the fire escape.", "If I get married again I’m having one of those put in."]),
        "Gold Diggers of the Great White Way": strip("Dinner music", "The chorus splits one chop six ways. When the waiter turns his back the knives and forks pick up the beat.",
            ["Let the last girl go on tapping with an empty plate.", "She had the prettiest hands. I wish she’d got some supper."],
            ["Go right into the number with the dancing waiters.", "The gentleman alongside me played his teeth."],
            ["Give the dishwasher a solo with the broken crockery.", "I wash dishes. Whoever wrote that song washes dishes too."]),
        "42nd Street Dreams": strip("The understudy", "Opening night. The new girl gets her first ovation. In the wings the injured star tries to stand on one foot so she can clap.",
            ["Miss the bow. Stay in the wings.", "I was the regular girl once. Thanks."],
            ["Give the kid her first close-up.", "Lord, to be that scared and have all New York like you."],
            ["Go back for a shot through the gap in the curtain. The kid bows to her.", "The ladies in front of us had to borrow my handkerchief."]),
        "Footlight Frenzy": strip("Six feet of water", "The diving girls disappear into a pool. The theater manager has been promising the bank it’s an ordinary stage.",
            ["Cut to his face as the first drop hits the ledgers.", "I had a store under a dancing school. Same face."],
            ["Run the dive backward. Bring up the whole company.", "How can I get a seat near the ceiling for the next one?"]),
        "She Did Him Dirty": strip("One for the road", "The last customer asks what a gentleman can get in this saloon for a dollar. Our singer takes the dollar.",
            ["Leave him waiting through the next verse.", "I kept forgetting the dollar and then there he’d be."],
            ["Use the line. “An education.”", "Already told it three times. I clear a quarter each time."]),
        "Blueprint for Living": strip("The third cup", "She brings breakfast to the two men she lives with. They’ve both made breakfast for her.",
            ["Let all three eat in bed in perfect silence.", "For the first time I thought it might work."],
            ["Let the three mothers arrive for breakfast.", "My mother thought it was terrible and stayed to see it again."],
            ["Get the landlord back. He sits down at the fourth place.", "I want to change my vote about the landlord."]),
        "Law and Disorder": strip("A fine of ten dollars", "The town’s new peacemaker has to fine himself for breaking a window. There’s a twelve-year-old boy keeping the books.",
            ["The boy enters it under unpaid.", "I’d vote for the boy."],
            ["He pays with the mayor’s watch.", "We’re from a very small town. Put that in the advertisement."],
            ["Shoot the next morning. Every kid has brought a bill.", "I was still making out bills on the way home."]),
        "The Island of Forgotten Souls": strip("Supper bell", "The doctor rings for the creatures he’s made. They come out of the trees carrying spoons.",
            ["Hold on the one setting a place for the doctor.", "I don’t care to say which of them I thought belonged in the cage."],
            ["Cut to the empty chair. Let us hear the spoons.", "Please advise if this is suitable for my husband. He’s quite nervous."]),
        "Freaks of Nature": strip("House seats", "The circus performers have bought every seat for tonight’s show. The owner goes out to make his speech and sees who paid to see him.",
            ["Play the speech in full. Nobody laughs.", "I tried to recall the last time I’d laughed at anybody."],
            ["Give each of them a rotten tomato.", "I waited the better part of an hour for that first tomato."]),
        "Brief Encounter in Paris": strip("The wrong glove", "On the way home to her husband she discovers she has one of her lover’s gloves. It’s much too big.",
            ["She wears it until the very last stop.", "I kept something for thirty years. Mine was a collar stud."],
            ["Cut back to Paris. He’s wearing hers.", "The woman behind me said “Oh!” right when I said “Oh!”"]),
        "The Slender Gentleman": strip("One olive short", "The detective is explaining the murder to six dinner guests. His wife has worked it out already and is trying to tell him with the olives.",
            ["Stay on the olives. Make us do the arithmetic.", "My wife got it. I distinctly heard a man in the balcony get it too."],
            ["The murderer leans over and eats the evidence.", "I hope that pair will be solving murders for a good long time."]),
        "King Kong's Wrath": strip("Full fare", "A ticket taker in the path of the commotion stays at his post. He has one line and a card from the union.",
            ["Play it on his face. Let the light go out slowly.", "It took forever for that shadow to get across one little fellow."],
            ["Give him the line. “Children under twelve, half price.”", "That fellow in the booth was worth the admission."]),
        "The Private Life of a King": strip("One small alteration", "The royal dressmaker keeps a book of measurements. A new queen has been announced.",
            ["She turns to the next page. It’s already ruled.", "I felt dreadfully sorry for the blank page."],
            ["She takes the wedding gown in and lets the crown out.", "The dressmaker ought to run England."]),
        "Stagecoach to Destiny": strip("Somebody gets the window", "Every seat is taken. The driver asks the passengers to make room for one more. They’ve just spent a reel saying what fine people they are.",
            ["Keep the long wait before a single person moves.", "I counted the seats and began to hate them."],
            ["The newcomer gets up top and takes the reins.", "You’d better put that driver in your next Western."],
            ["Start the coach. Pan back to the gentleman who quietly got off.", "I’d been rooting against him. Now I want to know how he got home."]),

        // Second features
        "Range Riders": strip("The brand", "A cow comes back to the ranch long before the boys. Everybody’s in the yard waiting. The cow walks straight through the house.",
            ["Stay on the mother sweeping dust over the tracks.", "That poor woman had the porch done two minutes before."],
            ["Follow the cow. She knows where the boys are.", "If you’re taking votes on that cow, I vote yes."]),
        "Six-Gun Justice": strip("The last verse", "The singing cowboy gets to the end of his song. There’s another verse. The miners know it and he doesn’t.",
            ["Let him take off his hat and listen.", "My daddy sang in a place like that. I hope you paid those men."],
            ["Go back to the chorus and put the words on the screen.", "I got my quarter’s worth and somebody else’s besides."],
            ["Bring the miners back to teach him the tune, one line apiece.", "There was a man with a voice like a nail who was my favorite."]),
        "Dusty Trails": strip("One horse too many", "We used the same horse for the Ranger and the man he’s after. A little girl at the first preview noticed the white sock.",
            ["Use the mistake. End on a single set of prints.", "Was he chasing himself all that time? Please don’t tell me."],
            ["Go to the big chase. Cut above the knee.", "I had to stand up when they came over the hill."],
            ["Hire the horse again. Show it changing sides for an apple.", "My daughter says the horse ought to get top billing."]),
        "Thunder Mesa": strip("Bank hours", "The robbers are late. The marshal is early. For one very expensive minute everybody stands outside waiting for the bank to open.",
            ["Make them wait in line together.", "I never felt so uncomfortable in my life. I liked it."],
            ["Cut to the teller coming out for lunch with all the money.", "That was a new one on me."]),
        "Midnight Terror": strip("A word from the laboratory", "The thing on the table opens its mouth. Sound has a good scream. On the silent rushes it appears to be asking the time.",
            ["Let it ask the time.", "It woke up just like a man late for work. I took that home with me."],
            ["Print the scream. Blow out the lights.", "I left my pocketbook under the seat and will send for it in daylight."],
            ["Record it with the doctor’s own voice.", "The next time he spoke everybody jumped."]),
        "The Vampire's Curse": strip("Table for one", "In the inn mirror we can see a napkin being gently unfolded by a guest we can’t see.",
            ["Let him finish a very leisurely supper.", "I don’t think I shall ever eat alone again."],
            ["Bring the mirror down with a crash.", "Four of us screamed and one was the usher."]),
        "Voodoo Woman": strip("Visiting hours", "The scientist calls his work a success. The woman on the cot has recognized her sister in the crowd.",
            ["Let them talk as if the scientist were furniture.", "I was glad somebody finally asked how she felt."],
            ["Clear the room. Give the sisters the key.", "I hope you left that doctor in there."]),
        "The Zombie Returns": strip("A day’s pay", "The dead have formed an orderly line outside the pay office. The clerk is counting what’s in the drawer.",
            ["Give him time to count it twice.", "We’ve been short on Friday too. I nearly felt sorry for him."],
            ["Pull back until the line goes over the hill.", "There must have been a million of them."],
            ["Have the clerk put his hat on and join the line.", "Mr. Manager, did you watch this picture?"]),
        "Jungle Goddess": strip("The expedition", "The explorers kneel before the queen. A clerk takes down every word of their speech of discovery. Then he opens a file.",
            ["Let him read them their own family histories.", "You could actually see those gentlemen getting smaller."],
            ["The file is stamped LOST PROPERTY.", "I had a geography teacher who could use this picture."]),
        "Safari Danger": strip("The trophy room", "A porter unpacks the hunter’s trophies. The hunter is still missing. For a moment his name plate is all we can see.",
            ["End on the empty hook.", "I began to think of all the things he’d left hanging there."],
            ["Cut to a hat coming home on the river.", "I was delighted to see the hat and nothing in it."]),
        "Perils of the Amazon": strip("The waterfall", "We have six seconds of magnificent rapids and one hundred feet of a cook trying to save a birthday cake.",
            ["Give the cook his hundred feet.", "I forgot to worry about the treasure."],
            ["Get to the falls. Go over with the boat.", "My stomach is somewhere in that river."],
            ["Fish a single lit candle out of the river.", "We all sang the rest of the song for him."]),
        "Gangster's Den": strip("The password", "Our undercover man is at the speakeasy door. The right word will get him in. On the other side, a voice he knows from home.",
            ["Keep the voice. Let him decide if he can say the word.", "I knew it was his brother before he did."],
            ["He gives the password. “Mother says come home.”", "That got the first laugh out of my brother since Easter."]),
        "The Big Heist": strip("An honest split", "The haul won’t divide evenly. There’s a penny on the table. Every crook has his eye on it.",
            ["Push all the bills out of the frame.", "The big money didn’t bother them a bit. That was terrible."],
            ["Have the waiter sweep it up for a tip.", "I’ve been a waiter eleven years. That’s about right."],
            ["Spend it. End on a baby weighing a penny more.", "I’d forgotten one of them was doing it for the baby."]),
        "Mystery at Midnight": strip("Strike thirteen", "All the clocks in the house have been stopped. During the reporter’s big summation we hear a single chime.",
            ["Keep the chime three minutes before we see the clock.", "I thought I’d figured it out till I looked at my own watch."],
            ["Give us the clock and the hidden room in one shot.", "Everybody said the name at once."]),
        "The Phantom Killer": strip("The class photograph", "The town is sure it knows the face under the mask. A schoolteacher comes forward with a photograph.",
            ["Let us look for the face ourselves.", "I found three. I’d like to see the picture again."],
            ["Push in fast on the empty place in the back row.", "I’m in a class picture with a space like that. Oh dear."]),
        "Rocket to Mars": strip("The first man", "Our astronaut steps onto the red planet. In the bottom left corner a small hand comes up to steady him.",
            ["Hold the hand. Leave its owner out of sight.", "I was awfully glad there were good manners up there."],
            ["Show the whole welcoming committee.", "I’m eleven and I wish to join."],
            ["Photograph the landing from underneath a child’s bed on Mars.", "I had never considered we might be the monsters."]),
        "Desperate Shadows": strip("A sure thing", "The gambler loses her train fare. She asks him to walk her home. Home is in another state.",
            ["Dissolve from his good shoes to two bare feet.", "It was the closest to a love scene they got."],
            ["Put them in the caboose. Let the conductor deal.", "I bet my husband he’d win that one. I lost."]),
        "City Without Mercy": strip("The collection", "On his last day as a crooked cop, a man leaves an envelope on his desk. The whole precinct has signed it.",
            ["Let him recognize the handwriting on the money.", "It was terrible to watch him try to find a friend in that room."],
            ["Open the envelope. It’s a bill.", "My father says that’s the first honest thing he ever saw in a police picture."]),

        // Westerns
        "Dodge City Law": strip("The jailer’s key", "The new sheriff has arrested all his old friends. Nobody in Dodge will take credit for building the jail.",
            ["He pulls up a chair and spends the night outside the bars.", "He was the lonesome one."],
            ["One good sneeze and the whole thing falls over.", "Where’d you get that carpenter? We have one just like him."]),
        "Dalton Rides Again": strip("How to clear a saloon", "The deputy is conducting a census. Everyone at the faro table is wanted somewhere else under a different name.",
            ["Keep the poker game going. Listen to the names get longer.", "I think that deputy knew my uncle."],
            ["He gets as far as “Occupation?” and the place empties.", "My boys liked to see a fellow win with a pencil."]),
        "The Frontiersman": strip("A fence of his own", "Half the county rides up to watch the cowboy take sides. He’s sitting astride the fence eating an apple.",
            ["Hold until he drops the core. Watch which way it rolls.", "You just knew that apple was going to start something."],
            ["Let the cattle decide. Down comes the fence.", "The boy next to me took off his hat like he was at the rodeo."]),
        "Jesse James Rides": strip("Ten cents a copy", "A youngster on the train is selling dime novels about the outlaw. His next customer is the outlaw.",
            ["He buys the whole lot and reads the endings.", "I don’t suppose he ever got to be an old man in any of them."],
            ["He offers to autograph one. The kid wants identification.", "First fellow in the picture with any nerve."],
            ["Film the boy showing him how it really happened.", "The kid made a better outlaw than the outlaw."]),
        "Transcontinental": strip("The timetable", "Two crews meet in the middle of the country. The man with the new timetable can’t tell them what time it is.",
            ["Pass a watch down the line of men.", "I saw faces I’d been looking for since the first reel."],
            ["Both locomotives answer him at once.", "I could feel it in the soles of my shoes."]),
        "Western Justice": strip("Portrait of a sheriff", "For the new courthouse the photographer wants a portrait of the sheriff seated at his desk. It’s the sheriff’s first day behind it.",
            ["Let him try out three different ways of folding his hands.", "Only time I ever saw him scared."],
            ["The flash goes off. His boots go up.", "Get me one of those photographs."]),
        "The Prairie Marshal": strip("A dollar a word", "Two famous names have to fit on a telegram. Between them they’re a dollar short.",
            ["Send it unsigned. Let the town guess who’s coming.", "I liked seeing them all board up their shops without saying a word."],
            ["Eliminate the message. Send the names.", "I’d have put her name first."]),
        // Comedies
        "It Happened One Evening": strip("Change at Dayton", "She has a ticket through to Chicago. He’s getting off here. The driver waits through the goodbyes with his hand on the bell.",
            ["Let the driver ring twice before either one lets go.", "I had a boy in Dayton once."],
            ["Cut outside. The driver has unloaded both bags.", "The whole bus was in love with them. So was I."],
            ["Keep the bus rolling and put the driver on the curb holding the bags.", "Mighty glad somebody finally got left behind."]),
        "My Butler Bartholomew": strip("The soup course", "His first night serving dinner, the butler sees a perfectly good tureen coming back to the kitchen untouched.",
            ["He sets a rather handsome table for one.", "I’d forgotten he was hungry all this time."],
            ["He takes it around again as dessert.", "I saw my cook at the second show. I shall have to watch her."]),
        "Raising Rosie": strip("Bones", "The leopard has been burying bones on the lawn. The professor has dug up the same prehistoric ankle four times.",
            ["Let him kneel down and ask the animal a serious question.", "That cat had been keeping quiet till somebody asked politely."],
            ["Crosscut the digging until he catches up with his own shovel.", "I sprained my side."],
            ["Bring the professor back to bury a bone for the leopard.", "A lovely courtship. I meant the cat."]),
        "The Dreadful Truth": strip("The happy couple", "The only decent photograph either of them has for the marriage bureau is their wedding portrait.",
            ["Each cuts the other out. Each keeps the wrong half.", "I went home and opened a drawer."],
            ["The bureau pastes them together again.", "I could see it coming and I was tickled to death when it did."]),
        "Her Front-Page Fella": strip("Stop the presses", "She’s turned in her last story. He sends it back with a pencil mark under “former husband.”",
            ["She writes “Correct as set.” Let him read it twice.", "My ex sent me a paper this morning and I know just what he means."],
            ["Run the whole quarrel in the evening edition.", "I’d buy that paper if it cost a dime."],
            ["Shoot the typesetter taking sides.", "Nobody ever put a better word in for a lady."]),
        "Screwball Society": strip("On the record", "The reporter asks the heiress if she loves him. A secretary with a shorthand pad is getting every word.",
            ["Let the pencil wait the full length of her answer.", "I was dying to look at that pad."],
            ["The secretary answers first.", "The best proposal I’ve seen. I’ve had six."]),
        "The Lady Evangeline": strip("Ship’s register", "The cardsharp has agreed to marry the ale heir. She’s blanked on which of her names she gave him.",
            ["Let her give the captain her own name, very quietly.", "Poor thing. He didn’t even recognize it."],
            ["Unfold the passenger list all the way to the floor.", "I laughed every time I saw a new name in the credits."]),
        "The Newport Story": strip("Something borrowed", "It’s almost time for the wedding. The only thing the bride still has of her first husband’s is her last name.",
            ["She borrows his pen to sign it away.", "I didn’t think he’d let go of that pen."],
            ["She marches in with the first husband on loan.", "My husband says it could never happen in Newport. I’m from Newport."]),
        // Musicals
        "Top Hat Dreams": strip("A man upstairs", "The woman downstairs stamps on the floor to complain about the noise upstairs. He thinks she’s teaching him a step.",
            ["Keep the duet on opposite sides of the ceiling.", "I liked them best when they couldn’t see each other."],
            ["Let the chandelier come down on the downbeat.", "It ought to be illegal to have that much fun in a rented room."]),
        "Swing Fever": strip("Double or nothing", "At the end of the lesson he owes her five dollars. She offers him another dance for it. The orchestra is packing up.",
            ["One last turn to the sound of the bass getting put away.", "We used to wait till the band went home too."],
            ["Give him the whole floor. Put the lesson on the cuff.", "I’d like the address of that school."],
            ["Send the band home down the street with the dancers behind them.", "We came out of there walking funny."]),
        "May I Have This Dance": strip("The honeymoon step", "The couple have kept their marriage secret for six reels. Halfway through a number she straightens his tie without thinking.",
            ["Keep it in the wide shot. See who catches it.", "You have to be married at least a year to fix a tie that way."],
            ["Cut to every other dancer straightening every other tie.", "I know what we’ll be doing at the lodge on Friday."]),
        "The Wizard of the Emerald City": strip("A small request", "The little girl can ask for anything in the world. She wants to hear the sound of the screen door at home.",
            ["Give her the squeak, then the slap. Leave the picture where it is.", "Ours had a spring that made just that noise."],
            ["Make the squeak the first note of the homecoming song.", "My daughter’s been singing it and getting that door all wrong."],
            ["Show us the dog at home hearing it too.", "I managed to hold out till that dog sat up."]),
        "Babes on Broadway Row": strip("The family act", "The kids have cut the grown-ups’ act. We caught the fathers doing every step in their seats.",
            ["Play the encore entirely on the fathers’ knees.", "My dad’s knees went right along with them."],
            ["Up on the stage with them for the finish.", "The little fellow and the bald fellow are a pair."]),
        "Broadway Rhapsody of 1940": strip("Sixteen bars", "Two rivals are trying to upstage each other. The leading lady has quietly danced clear out of the number.",
            ["Cut away to her eating a peach in the wings.", "It took those boys an awfully long time to miss her."],
            ["Bring her back to take both their bows.", "I’d have handed her my flowers if I’d had any."]),
        "Technicolor Dreams": strip("The red dress", "The entire company changes color on cue. One girl in the back row couldn’t get her snap undone.",
            ["Leave her in red. Find her again in the last number.", "I followed that red dress all over the screen."],
            ["Use the overhead take where the change goes perfectly.", "I didn’t know there were that many colors."],
            ["Shoot the whole routine again with her leading the change.", "It was like watching a match light a whole city."]),
        "Meet Me at the Fair": strip("The piano goes first", "The movers hoist the family piano out the window. Half the family is still singing around the hole where it stood.",
            ["Go down with the piano. Let the voices get small.", "My sister and I cried about a perfectly ordinary piano."],
            ["Drop it into the middle of a parade.", "I hope they made it to the fair before that thing went out of tune."]),

        // Dramas
        "The Harvest of Anger": strip("The good plates", "There’s no room on the truck for the wedding china. Before they leave, Mother lays the table on the running board.",
            ["She serves breakfast. Eat the entire meal.", "We had those plates, right down to the cracks."],
            ["Have each child take one plate on his lap.", "I watched those plates all the way to California."]),
        "Citizen Crane": strip("A correction", "Buried on page forty of his own obituary, the reporter finds a correction in Crane’s hand. A comma has been moved.",
            ["Don’t show the words. Let the reporter laugh.", "I work nights on a paper. I knew the old man then."],
            ["Enlarge the line till it fills the screen.", "That little mark changed the way I felt about his whole life."],
            ["Go back for a shot of the boy who set the type moving it back.", "You may have given the right fellow the last word."]),
        "How Green Was the Glen": strip("Wash day", "A miner’s boy is scrubbing his father’s back. The mine whistle blows and every man in the village sits up in the bath.",
            ["Stay with the boy who keeps on scrubbing.", "My father brought half the hill home on his back too."],
            ["Let the men answer the whistle in harmony.", "We’ve got Welshmen in this town. You could hear where they were sitting."]),
        "The Second Mrs. Ashworth": strip("The place card", "At dinner the new bride finds her name in her predecessor’s handwriting. The names are exactly the same.",
            ["Have her turn the card face down.", "Even the table knew who came first."],
            ["Cut to the maid putting down a second plate.", "I could have done without that maid. She’s still here with me."]),
        "Storm on the Moors": strip("A ribbon of road", "The lovers are on opposite sides of the valley. We can hear him call to her. On the far hill a tiny figure stops walking.",
            ["Keep the figure small enough to doubt.", "I leaned so far forward the woman ahead asked me to sit with her."],
            ["Cut close when she turns to answer.", "I’d waited nearly an hour to see her face change like that."]),
        "Mr. Sutton Goes to Washington": strip("Yield the floor", "The senator’s lost his voice. A page has brought him water, a pencil and the back of a lunch menu.",
            ["Give him a minute to cross out what he can’t prove.", "I can’t remember seeing a man change his mind on a platform."],
            ["Show the bill of fare. He’s written a new law on it.", "My congressman ought to eat there."],
            ["Let the page read it, mistakes and all.", "That boy put the right accent on “we.”"]),
        "The Grapes of Hope": strip("A small favor", "The family have put their last dime in the collection plate. The usher knows they haven’t eaten.",
            ["He passes them the plate a second time.", "My aunt used to say charity ought to be done sideways."],
            ["The usher rattles that dime until the neighbors give.", "I was ready to put something in myself."]),
        "Of Dust and Dreams": strip("Surveyors", "The two hired men are pacing off the farm they’ll buy. One takes a much longer step than the other.",
            ["Keep the argument about how big an acre is.", "It was a beautiful place and you never even showed it."],
            ["Dissolve into the farm, fully paid for.", "I know they never got it. I’m glad I got a look."]),
        "All This and Paradise": strip("A lesson in French", "The governess corrects a love letter for a child. It’s a copy of a letter she received that morning.",
            ["She changes the tense to past.", "The little girl learned something very hard that day."],
            ["The father walks in and finishes the sentence.", "I thought I’d got away with reading that letter too."]),
        "Bitter Victory": strip("Next fall", "She’s buying a hat to wear next fall. The doctor won’t look at her. She wants his opinion of the brim.",
            ["Have him look at every hat in the shop.", "That was a decent man, to give her so much of his afternoon."],
            ["Pick the wildest one. Take it dancing.", "She gave me a grand evening. I’m going out tomorrow."]),
        "Delilah of the Delta": strip("A lady’s reply", "His letter asks for a single word in reply. She’s used up the household supply of paper.",
            ["Let us see only the wastebasket.", "I could’ve filled another one for her."],
            ["Send him the word. Send all twelve pages with it.", "He’ll have to come back to get the straight of it."]),
        // Romance
        "A Shipboard Affair": strip("The boat drill", "At the last boat drill the ship’s officer sends the lovers to different boats. It’s the first time we see them separated.",
            ["Stay on the white space between the two lines.", "I’d forgotten there was anybody else on that boat."],
            ["They swap life belts and go right on talking.", "Put me down for the next sailing."]),
        "Camellia": strip("The florist", "She’s stopped seeing him for his own good. The florist has standing orders to deliver flowers every morning.",
            ["Keep delivering them to the empty flat.", "What did the last roomful smell like?"],
            ["Follow the delivery boy to the railway station.", "I was standing up by the time he found her train."]),
        "London Bridge at Midnight": strip("A little to the left", "The ballerina is teaching an officer to turn on the wrong foot. Tomorrow he rejoins his regiment.",
            ["Cut to his boots falling back into step.", "I felt the fun go out of his feet."],
            ["Let the whole regiment do her turn.", "My husband was over there. He enjoyed it for both of us."]),
        "Interlude": strip("An exercise for beginners", "His daughter is practicing next door. He’s about to kiss her piano teacher. The same bar keeps going wrong.",
            ["Let the teacher listen to the child instead.", "What I liked was you could see she was a good teacher."],
            ["Give them the kiss when the girl gets it right.", "I’d have given her a medal."],
            ["Have the father pick up his violin and play his daughter through it.", "She’ll remember an awfully nice evening with her father."]),
        "The Shop on Maple Street": strip("Yours sincerely", "The two clerks hate each other. Each is buying stationery to write to the same person they’ve been quarreling with all day.",
            ["Play the insults over the letters we see them writing.", "Why are things so much easier to say to a stranger?"],
            ["Let the postman sort it out before lunch.", "That man deserved his Christmas tip."]),
        "Natasha Laughs": strip("The receipt", "The envoy has bought a silk stocking in Paris for purposes of study. They’ve given her the other one free.",
            ["Keep the negotiations over what “free” means.", "I’ve wanted to put that question to a few people myself."],
            ["Let the count try on the spare.", "I do think he had the better leg."]),
        // Adventures
        "The Outlaw of Nottingham": strip("The toll", "A very old woman is collecting a penny from everyone who crosses her footbridge. Two armies have arrived.",
            ["Let her count every last penny.", "She was the only one on either side who knew what the bridge cost."],
            ["She takes a bag of gold and draws the bridge up.", "I’d follow that old lady into any forest."]),
        "Drums Over the Khyber": strip("A question of directions", "The three sergeants have been arguing over a map for a mile. Their companion has been greeting people by name.",
            ["Turn the camera. Let him finish a conversation.", "I wanted to stay in his town a little longer."],
            ["Pull back. They’ve passed the same man three times.", "I was in that army. Those were my three sergeants."]),
        "The Mark of the Fox": strip("The laundry bill", "A nobleman is trying to explain why he owns fourteen identical black capes. His laundress is trying to get paid.",
            ["She shows him a very old one in a much smaller size.", "Of course she knew. She’d raised him."],
            ["She presents the bill to both his identities.", "All that for a second shirt. I howled."]),
        "Adventure in the Amazon": strip("The lost city", "After months in the jungle the party arrives at the city on a market day. A little boy offers to sell the chief explorer a map.",
            ["Let him see his route printed on the back.", "It was a pretty good joke on the word lost."],
            ["Send the boy up the highest tower. Show the city.", "I’ve got another dime if I can see that view again."]),
        // Suspense
        "Dracula's Legacy": strip("The doorman", "A very elderly night porter recognizes the new guest. He checked him in once before, as a boy.",
            ["Let him fetch the old register and compare the ink.", "I was afraid for an eighty-year-old man looking at a book."],
            ["Show the guest over his shoulder, reading along.", "I’m sending this card in with apologies for the language."]),
        "Frankenstein's Monster": strip("First steps", "The newly made man sees the doctor limp. He tries a limp of his own.",
            ["Let them go the length of the corridor together.", "I saw a son and his father going for a walk."],
            ["Let the footsteps get louder as the doctor starts to run.", "I hope they have a side exit at this theater."],
            ["Shoot the doctor trying to teach himself to walk straight.", "I’d forgotten he could be kind."]),
        "The Mummy Awakens": strip("A dead language", "A scholar reads the inscription aloud. The figure in the case corrects his pronunciation.",
            ["Go back to the beginning. Make the scholar say it right.", "I think I had him for Latin."],
            ["Smash the case on the last syllable.", "The boy who sold me this ticket is in for a word."]),
        "The Panther Woman": strip("The canary", "She tells her friend she’s afraid of what she becomes. A canary in the room suddenly stops singing.",
            ["Keep her face in the mirror. Wait for the song to start again.", "I didn’t realize how long I was holding my breath."],
            ["Throw the shadow of a tail across the cage.", "I’ve put the cat out twice already."]),
        "The Cyprus Falcon": strip("The appraisal", "Three people have died over the little statue. The appraiser weighs it, blows his nose and reaches for a price tag.",
            ["Save the price for the janitor sweeping up.", "I think that fellow went home richer than anybody."],
            ["Let the detective read the price and laugh.", "That was a dirty trick and I enjoyed every minute."]),
        "Stranger on the Fourth Floor": strip("The witness", "The reporter points out the man he saw on the stairs. On the second take he points one seat farther down the bench.",
            ["Use both takes, one in the courtroom and one in his memory.", "I thought I caught you in a mistake. Then I couldn’t pick him out myself."],
            ["Let the fellow in the wrong seat bolt for the door.", "I dropped everything when he started running."]),
        "A Wife's Suspicion": strip("An anniversary present", "He gives her a locket. In it she finds a picture of herself she can’t remember sitting for.",
            ["Let her turn it over and over in her hand.", "I don’t know whether I’d have asked him either."],
            ["Show us the room where the photograph was taken.", "I recognized that wallpaper right away and wished I hadn’t."]),
        "Shadow of Suspicion": strip("A family resemblance", "The girl has begun to suspect her favorite uncle. Looking through the album she finds a photograph of the two of them wearing the same grin.",
            ["Dissolve from one smile to the other.", "I came out wondering about the girl."],
            ["Bring his hand into the frame to shut the album.", "You must have heard us all the way out on the street."]),
        "The Conscience of Monsieur Renard": strip("Proofs", "The printer has spent the night setting the writer’s accusation in type. One name still has to go at the bottom.",
            ["Watch the printer pick out the letters one by one.", "It took six little pieces of lead to make a brave man."],
            ["Follow the presses out into the street with the morning edition.", "I went straight to the library after this."]),
        "Yankee Doodle Showman": strip("The extra bow", "The vaudevillian’s first audience gives him one handclap. He knows just where his father is sitting.",
            ["Take six bows to that one pair of hands.", "I used to sit where his father sat."],
            ["Match the last clap into opening night on Broadway.", "I was in on the applause before I knew what I was doing."]),

        // War years
        "Port of Tangier": strip("The house account", "Every night the club owner tells a couple of refugees their check has been taken care of. On the last night they insist on thanking the gentleman.",
            ["He reads the names of every man on the payroll.", "I knew about the owner. I hadn’t given the dishwasher a thought."],
            ["He names the officer at the best table. The club rises to applaud.", "The expression on that officer when he had to bow was beautiful."],
            ["Go back at closing time. The couple are putting up the chairs.", "I’m glad you let them do something for the place."]),
        "Mrs. Whitcombe": strip("The all clear", "The family have been sitting in the shelter all night. When the all clear sounds, Mother insists on finishing the hand of cards.",
            ["Finish the hand. Nobody looks up.", "We did the same with a crossword puzzle."],
            ["Lay down four aces. She’s been sitting on them for hours.", "First time my sister laughed since I got home."]),
        "Coral Island": strip("The barber", "The company barber has just about finished one side of a young Marine’s head when he’s called away.",
            ["Leave the unfinished haircut in every scene that follows.", "I could find him again in every crowd. I kept looking."],
            ["The whole outfit gets the same haircut.", "Send us a photograph so the boys can try it on the corporal."]),
        "Wings Over the Pacific": strip("Standing order", "The cook keeps a row of breakfasts warm for the returning pilots. One plate has two eggs. The others have one.",
            ["Let the cook eat the extra egg after the last man comes in.", "I should have known he was counting on having company."],
            ["Two men reach for it. Finish on the race down the mess line.", "I’m a cook. They do run."]),
        "Bomber Command": strip("Dear Mother", "Three men hand the new fellow letters to mail. All three begin with remarkably fine things to say about the weather.",
            ["Read the letters over three different kinds of rain.", "I have a drawer full of fine weather."],
            ["Give the mail clerk the line. “Another glorious day, fellows.”", "My brother writes that line in every letter. I’ll send him this one."]),
        "Destination: Pacific": strip("A piece of sky", "A sailor has pasted a photograph of a window over his bunk. Now every man on the submarine wants a look.",
            ["Give each man a turn at the window.", "I thought it was a foolish thing till I wanted my turn."],
            ["The captain hangs a pair of curtains on it.", "That captain can come and live at our house."],
            ["Shoot the view from home, outside the very same window.", "The clothes on the line were moving. I can’t tell you how good that looked."]),
        "The Last Stand at Corregidor": strip("The next page", "A paperback is making the rounds. Everyone’s got to the same place. The last page is missing.",
            ["Each man tells how he thinks it ends.", "One of those fellows would make a mighty good writer."],
            ["The corporal produces the page. He’s been saving it for Sunday.", "The boy next to me asked if it was Sunday yet."]),
        "South Pacific Diary": strip("Monday", "The diarist has no entry for Monday. Tuesday begins with a recipe for apple pie.",
            ["Leave Monday blank. Start with the apples.", "I hope nobody asks him what happened Monday."],
            ["Let the whole company argue over the recipe.", "I’m the mother of two Marines. It needs another apple."]),
        "Desert Column": strip("Water rights", "After three days at the well the men have a visitor. A tiny goat has come for its share.",
            ["Stay on the hand under the goat’s chin.", "I was grateful to him for saving that little bit of water."],
            ["Follow it over the ridge to the rest of the herd.", "I could hear my son counting goats. He’s asleep now."]),
        "Sixty Seconds Over the Pacific": strip("A minute to spare", "We have a minute of the flight crew looking at their watches. Sound wants to give it a ticking clock.",
            ["Give it exactly sixty seconds with only the engines.", "My hands left marks on this card."],
            ["Count down on the clock. Bring in the orchestra at ten.", "I was out of my seat at five."]),
        "The Story of the Footslogger": strip("The interview", "The correspondent can’t get a word out of a private with filthy feet until he offers to take down a complaint about socks.",
            ["Print the complaint in full, including sizes.", "I cut that piece out for my wife when it was in the paper. This was how it sounded."],
            ["Cut to the sacks of socks arriving from home.", "Where should we send ours? I have forty pairs here."]),
        "While You Were Gone": strip("A new record", "The children have cut a record of their voices for Dad. Mother uses her few seconds at the end to tell him to turn it over.",
            ["Play the other side. She’s still deciding what to say.", "You’d think you’d have plenty to say."],
            ["The family sings a song he can play on his harmonica.", "Please make that record available to servicemen."],
            ["Record his voice talking back to the finished record.", "They interrupted one another like a married couple."]),
        "Rosie the Riveter": strip("Change of shift", "At six o’clock a factory worker hands the next girl a job half finished. At home the second girl’s baby wakes up.",
            ["Follow the first girl all the way to the crib.", "I take the late shift and my sister takes the baby."],
            ["Cut to the baby sound asleep on the factory whistle.", "Ours will sleep through anything but a doorbell."]),
        "Faithful Comrade": strip("Hot sheets", "There aren’t enough beds for the women in the house. One leaves a note for the next occupant under the pillow.",
            ["Watch the handwriting on the notes change over a year.", "I used to write to a girl one floor down. We met twice."],
            ["Give the whole house a Sunday off at once.", "Eight women and three beds. You could have got another reel out of it."]),
        "Casablanca Nights": strip("The wrong table", "The waiter keeps bringing flowers to the wrong table. Each delivery brings the lovers a little closer together and the police a little closer to the waiter.",
            ["Follow him into the kitchen to hear the orders.", "That waiter earned every franc."],
            ["One huge bouquet. Let them kiss out of sight.", "I sat where I could just see around the flowers."],
            ["Bring the waiter back with a single buttonhole for the policeman.", "Best offer that policeman got all evening."]),
        "Scattered Harvest": strip("The second proposal", "He’s asking the same woman to marry him for the second time in his life. He has no recollection of the first.",
            ["Play it in the same shot. Let her mouth the words with him.", "I think she was waiting to see if he’d make the same mistake."],
            ["Give her the answer she was too shy to give the first time.", "I’d like to have another try at my answer too."]),
        "Victory Garden": strip("First prize", "At the vegetable show our patriot enters a single pea on a velvet cushion. The judge asks him where he got it.",
            ["Keep his solemn account of the entire growing season.", "I raised one tomato and I know the length of that story."],
            ["Cut to the judge eating it.", "The children behind me wanted that judge arrested."]),
        "Three's Company in Washington": strip("The lease", "Three strangers have rented the same room, each from a different landlord. The doorbell rings.",
            ["Let them spend a minute making the place look occupied.", "You do feel rich with a chair to yourself."],
            ["Open the door. All three landlords need a place to sleep.", "I’m staying with an aunt in Washington and I believe every word."]),
        "The Ham of Warsaw": strip("The review", "The actor has fooled his interrogator and can walk out a free man. On the desk he spots an old review of his performance.",
            ["Play the agonizing wait while he reads to the end.", "I nearly dragged him out of there myself."],
            ["Make him go back and correct the spelling of his name.", "My husband says actors aren’t that vain. My husband is an actor."]),
        "The Little Tyrant": strip("A close shave", "The barber, mistaken for a dictator, is asked to inspect a line of dignitaries. He goes down the row straightening their collars.",
            ["Let him ask each man about his family.", "It was very odd to hear them answer like customers."],
            ["At the end he turns them all around to look in the little mirror.", "I shall smile at the back of my head for some time."]),
        "The Hangman's Reckoning": strip("The roll call", "The schoolteacher has been ordered to read the names of the missing. We photographed the desks and the children who were there.",
            ["Hold on the teacher finding her place each time.", "My mother taught school. She knew those names by heart."],
            ["Let a classmate answer for each missing child.", "When they got to the last name I heard somebody in this house say present."]),
        "Victory Through Song": strip("The empty balcony", "The bond drive has sold out the theater. Half the balcony seats were bought by men who’ve already shipped out.",
            ["Turn the spot on their seats for the last verse.", "My brother wrote me to go and see where he’d sat."],
            ["Take the chorus up into the balcony.", "Have the ushers collect for bonds before you turn the lights on."],
            ["Film a second chorus carrying the tune overseas.", "I thought I heard my own boy singing."]),
        "Yankee Doodle Girl": strip("A voice on the wire", "The singer’s oldest friend can’t afford a radio. We’ve got a shot of a telephone receiver hanging from a lamp at the broadcast.",
            ["Play the last verse as it sounds at the other end.", "A girl sounds younger on the telephone."],
            ["Bring the friend in from the wings to join her.", "The little one could really sing. Who is she?"]),
        "Dark Boulevard": strip("One flight up", "He’s finally found his girl’s address. Her name is written on the doorbell in his own handwriting.",
            ["Keep trying the bell. Leave the name there.", "I began to wonder where he’d been since he came home."],
            ["A light comes on. She’s at the window across the street.", "I want to see reel five again. I know where to look now."]),
        "The Black Market Ring": strip("A pound of butter", "The detective has brought a pound of butter into a very warm room. There’s a name written on something inside it.",
            ["Let the whole dinner party sit there and watch it melt.", "I’m afraid I was thinking what it would have cost."],
            ["A dinner guest puts the evidence on a roll.", "Best use of a ration point I’ve seen all year."]),
        "The Riveter's Secret": strip("Her mark", "A woman on the factory floor spots the mark she used to put on her work. It’s on a part that came in this morning. Yesterday was her day off.",
            ["Keep her on the line. Make us wait for the next one.", "I couldn’t look anywhere but at her hands."],
            ["Let her stop the line. Watch one man keep working.", "I pointed him out to my sister right away."],
            ["Show a second woman down the line making a mark of her own.", "I’m glad that girl had a friend."]),
        "Behind Barbed Wire": strip("The forwarding address", "The family’s last morning at home before the forced removal. The postman wants to know where to send a package. Nobody’s told them where they’re going.",
            ["Stay in the kitchen while the father tries to answer.", "I kept waiting for that man to be able to say his own address."],
            ["Follow the package through every change of address.", "When it finally got there he’d outgrown those shoes."]),
        "Home Before Dark": strip("Goodnight", "Her little boy has begun saying goodnight to every man in uniform who walks past the porch. The street runs to the station.",
            ["Leave the boy on the porch till his eyes close.", "It took me a while to see who he was looking for."],
            ["The next company calls goodnight to him in unison.", "It was quite a nice thing to hear all those voices together."]),
        "Somewhere in France": strip("The dictation", "All the children have made exactly the same mistake in their spelling books. The new inspector asks the schoolteacher to explain.",
            ["Let her write the word very slowly on the blackboard.", "I dreaded the moment she had to turn around."],
            ["The inspector opens his own book. Same mistake.", "I was never so pleased to see bad spelling."]),
        "Private Snafu's Furlough": strip("Twenty-four hours", "He’s used twenty-three hours of his leave getting to town. The girl at the station asks if he’s got a minute.",
            ["Give them a whole minute without a clock in it.", "My husband and I had about that much time."],
            ["Run the date at double speed, including the goodnight kiss.", "I paid for the second show and that adds up to one decent kiss."]),
        "The Normandy Gambit": strip("The forecast", "A roomful of men wait for a weatherman to finish a cup of tea. We paid for a fleet of ships and haven’t seen a single one.",
            ["Hold on the cup coming down in the saucer.", "I thought I knew the date. For a minute I wasn’t sure."],
            ["Open the doors on the harbor.", "I hadn’t understood how many men were waiting for that cup of tea."],
            ["Cut from the tea to a cup shaking on the deck of the smallest ship.", "That one fellow on the deck stayed with me."]),

        // After the war
        "Twilight Boulevard": strip("Dialogue for a silent star", "She’s hired him to write the first words her public will hear her say. At three in the morning she brings the writer a sandwich.",
            ["Use what she says over the sandwich. “Leave the light on.”", "I’ve waited twenty years for that voice. I’d imagined it a little lower."],
            ["Roll the title card. She’s fired the writer.", "A lady who can get that laugh without a sound can come back any time."],
            ["Shoot the writer taking down every word she says while she makes the tea.", "It was a love scene on his side of the table."]),
        "The Long Road Home": strip("The cheap seats", "Three men back from the war go to the ball game. The ticket seller remembers where the fourth man used to sit.",
            ["Let her count out four tickets and put one back.", "It was the ordinary way she did it."],
            ["Give the last seat to the little boy outside the gate.", "We took a boy along last Saturday on account of your picture."],
            ["Come back in the ninth. All three men are teaching the boy to keep score.", "Three ways of making a seven. I could tell them apart after that."]),
        "The Long Slumber": strip("The itemized bill", "The detective has one last loose end. His client wants to know who he bought breakfast for on Tuesday.",
            ["Send him back through the case looking for the price of two eggs.", "I thought I knew who was paying whom till that breakfast."],
            ["Put the waitress on the phone. She remembers everybody.", "I’ve been trying to tell the police that for years."]),
        "Double Jeopardy Clause": strip("Occupation of beneficiary", "The insurance man fills out her husband’s form at the kitchen table. For “relationship” he accidentally puts his own.",
            ["Let him rub a hole through all three copies.", "I knew a man who lost a job over a carbon."],
            ["Her husband offers him a better eraser.", "I came here to be frightened and that did it."],
            ["Shoot the clerk at the home office holding the page up to the light.", "That little clerk was worth the whole detective force."]),
        "Echoes of the Past": strip("The answering service", "A woman paid to take messages for a detective gets a call for the name he used to go by. She recognizes the voice.",
            ["She writes down the time. Wait with her while she changes it.", "Somebody ought to ask that girl who she’s working for."],
            ["Let us hear the voice. It’s his.", "That’s when I started taking notes on this card."]),
        "The Milkman Never Knocks": strip("The standing order", "The first morning after the murder, two bottles arrive. She hasn’t had time to change the order.",
            ["Give her both bottles to drink.", "I kept hoping she’d pour one down the sink."],
            ["The drifter brings a third bottle in the back way.", "Mother and I both got it at the same time."],
            ["Get the milkman back to ask if the gentleman is feeling better.", "That was the hardest yes I ever heard."]),
        "Mildred Pemberton": strip("On the house", "Her daughter brings a date into the restaurant and asks for a table where she won’t have to see her mother.",
            ["Let Mother find them the best table in the place.", "I took my mother to supper afterward."],
            ["Give the date an apron. They’re short a man.", "The young fellow was a good sport. I’d hire him."]),
        "Griselda": strip("The introduction", "His boss introduces him to his new wife. It’s the woman who taught him to play cards. They shake hands under the light.",
            ["Stay on her thumb tapping a signal on his wrist.", "I felt rather bold watching those two shake hands."],
            ["Pull back to the boss counting the taps.", "I knew he had eyes in the back of his head."]),
        "The Hired Guns": strip("Personal effects", "The investigator empties a dead man’s pockets. He’d given everything away except a claim ticket for a suit he’d never wear.",
            ["Let us wait at the tailor’s while they look for it.", "The man in the shop was so sure he was coming back."],
            ["Someone else comes in to try it on.", "I guessed wrong all the way through. My compliments."]),
        "Midway of Nightmares": strip("One thought only", "For his last act the mind reader asks a little girl to think of something very hard. She’s thinking of what he used to look like.",
            ["Have him hand back her money.", "Poor devil. I’m glad he was right once."],
            ["Let her do the mind reading.", "That child knew what everybody in the place was thinking."],
            ["Photograph the girl beside his handsome old billboard.", "I’d forgotten how good he looked coming into town."]),
        "City of Shadows": strip("The parade route", "The veteran’s welcome-home parade turns down the one street the mayor promised to clean up before the war.",
            ["Stay in the car while he reads the same old names.", "I was away four years and that was my street too."],
            ["Let him get out and take the band with him.", "I’d have followed the tuba."]),
        "The Lady from Macao": strip("Man overboard", "The sailor says he’d do anything for her. She tells him to get off. The yacht is three miles from shore.",
            ["Stay with her, counting the minutes before she throws the line.", "That girl could tell time without a watch."],
            ["He’s halfway to shore before she finishes the sentence.", "My girl used to live across the river. I know how he felt."]),
        "The Kiss Before Dying": strip("The oath", "The witness is asked to repeat his name for the record. It’s the first time in ten years he’s used it.",
            ["Let him try it out in a whisper.", "I wanted them to give him a glass of water."],
            ["Play it loud over every radio in town.", "He said it like he wanted one particular man to hear."]),
        "Double Cross": strip("His half", "The guard tells his ex-wife he’s got enough money to make her happy again. She asks him how much he thinks that is.",
            ["Let her keep shaking her head as he counts.", "It was a lovely performance by a woman who knew the price of things."],
            ["She gives him the fare to get out of town.", "My advice would’ve been to walk."]),
        "A Gentleman's Bargain": strip("The desk clerk", "The hotel won’t give the journalist a room when he says he’s Jewish. The manager comes out. He recognizes him from the papers.",
            ["Keep the conversation at the desk. Let the line grow behind him.", "I kept looking at the people in line to see which one would speak."],
            ["The manager finds a room. The reporter calls the paper from it.", "Please print the name of that hotel."],
            ["Bring in the next guest. Start the conversation all over again.", "Who was going to come out for the second man?"]),
        "Caught in the Crossfire": strip("The neighbor", "The detective asks what the man who was killed was like. It’s the first time anyone has asked his neighbor a question she wants to answer.",
            ["Leave in the story about the broken stove.", "I felt he was somebody who lived down the hall from me."],
            ["Follow her down the street to point out the men who came looking for him.", "I wanted to walk beside her."]),
        "The Asylum Walls": strip("The visiting chair", "They give her a chair outside the doctor’s office. Her sister gets an identical chair inside. The wall between them slides out for the camera.",
            ["Let us see them both, waiting the same way.", "I didn’t know which side I was on for a while."],
            ["Move in when she picks up the chair and carries it inside.", "A woman spoke up behind me and said “Good for her.”"]),
        "All the Governor's Men": strip("The little man", "Before every speech he picks a face in the crowd and talks straight to it. Tonight his old schoolteacher has come.",
            ["He keeps looking for a different face.", "He knew she’d be marking every word."],
            ["She stands up to correct his arithmetic.", "Run her for governor and I’ll pay for a sign."],
            ["Go back to the empty hall. She’s picking up his discarded promises.", "It was a sorry sight to see her tidying up after him."]),
        "The Gold of the Sierra Vieja": strip("Fair shares", "The three prospectors weigh out their gold in private. The scales are perfectly honest. The ground slopes.",
            ["Let the horizon in the window give it away.", "I kept tilting my head. So did the fellow in front."],
            ["Knock the table over. Let the gold choose sides.", "You could hear it rolling clear to the last row."]),
        "The Blacklist": strip("Written by", "His name has to come off the credits. His daughter is already counting the seconds until he appears.",
            ["Stay on her counting, long after the story starts.", "I don’t think I ever watched the names before."],
            ["Let her stand up and tell the house who wrote it.", "The man behind me took his hat off."],
            ["Reshoot the opening. Give the father and daughter the first laugh together.", "She knew the joke the way you know somebody’s footsteps."]),
        "Suburban Dreams": strip("The model home", "On their first evening in the new subdivision the husband walks into the wrong house. He doesn’t notice for quite some time.",
            ["Stay through supper. The other family is polite.", "That was the loneliest meal I ever saw."],
            ["He gets home. The other man is washing the dishes.", "We live in the third one on the left. I think."]),
        "Television Blues": strip("A face for radio", "The comedian has brought his radio audience to the television studio. Four hundred people are watching him read from a card.",
            ["Turn the camera on the one man who isn’t laughing.", "I spent the rest of the show trying to get a smile out of that fellow."],
            ["Let the audience read the cards back to him.", "I knew every line from the radio and I still got one wrong."],
            ["Go to his mother’s parlor. She’s listening from the next room.", "I’m buying a set for Mother when the price comes down."]),
        "The Last Frontier": strip("Out of the picture", "An old cowboy has to move his horse so a family can photograph their first automobile.",
            ["Wait for him to find a place the camera can’t see.", "I was ashamed of how much I wanted to see that car."],
            ["The car won’t start. Bring the horse back.", "I drive one of those. Some days I miss the horse."]),
        "Rio Bravo Trail": strip("Three thousand head", "The rancher will speak to his adopted boy only through a third man. It’s a ten-day ride. The third man has had enough.",
            ["Let him deliver the first kind word either one’s said.", "I knew he made it up. It was a good lie."],
            ["He charges by the word.", "I expect he owns the ranch by now."]),
        "The Hanging at Dry Creek": strip("Sunday morning", "The men who took part in the lynching arrive for church. The widow has to walk past every one of them to get to her seat.",
            ["Keep the camera at her shoulder for the length of the aisle.", "I knew the faces. I wish I’d looked harder the first time."],
            ["She sits down. One by one the congregation makes the men stand.", "I wanted somebody in that town to do something while there was still time."])

    };

    // Fresh material for returning titles and pictures outside the catalogue.
    const extra = [
        strip("In the margin", "Somebody forgot to call cut. For nine feet of film the lead looks square at us, waiting to be told what to do.",
            ["Keep it. Cut just before the smile.", "Was that look the end of the story or a question for me?"],
            ["End on the line. Use the smile in the trailer.", "Our matinee club would like a photograph of that smile."],
            ["Shoot the other side. Somebody is looking back.", "I stayed for the first reel again to see who it could have been."]),
        strip("Monday’s double", "The stand-in fills out the overhead shot. You can tell by the walk. Unhappily it’s a much better walk.",
            ["Keep the long shot. Let the gait change.", "That was the first time I knew how tired a person could get."],
            ["Put the close-up back in.", "When I pay for a face I like it nice and big."]),
        strip("The splice", "A bad join in the work print made a word repeat itself. Half the room thinks it sounds like a confession.",
            ["Make the stammer permanent.", "You can tell the lie by that one little hiccup."],
            ["Use the clean take. Give the line a drumbeat.", "I’m going to try saying it like that to my boss."]),
        strip("Borrowed music", "The composer has brought in strings for the big scene. The cutter left the pianist on the track by mistake. He’s feeling his way through it.",
            ["Leave the pianist looking for the tune.", "He missed a note. So did my father, in just that place."],
            ["Bring in the full orchestra.", "Would you put the name of that tune on the program please?"]),
        strip("The wrong laugh", "There’s a laugh in the balcony right before the big speech. It comes from an extra on the edge of the frame eating an egg.",
            ["Let the speech go on over breakfast.", "A great many things are settled while you’re eating an egg."],
            ["Go in close. Give the speech a clear run.", "I clapped and the rest of them joined in."],
            ["Bring the extra back. Have him put down the egg.", "Even my little boy stopped chewing."]),
        strip("Two takes", "On the first take a door stuck. On the second the star hit every mark in twenty seconds less.",
            ["Stay for the whole fight with the latch.", "I knew just how badly somebody wanted out of that room."],
            ["Print the second. Get to the finish.", "Those last ten minutes went like an express train."]),
        strip("Bad weather", "Sun in the master, rain in the close-ups. The change falls exactly on the one line that matters.",
            ["Keep both. Let the weather answer.", "It was like remembering something in two different years."],
            ["Stay wide. Let the audience hear it all in one go.", "I could see everyone who heard it. That made it ten times better."],
            ["Match the rain. Shoot the last walk out in it.", "The rain was the right idea. I didn’t have to explain to my husband what happened."]),
        strip("The back row", "The cutter has a reverse angle with three people half asleep in the background. At the very end one of them sits up.",
            ["Wait for it.", "I sat up too. I thought I must have missed something."],
            ["Lose the angle. Save thirty seconds.", "I got so wound up I forgot my coat."]),
        strip("Room tone", "In the pause before the last line, the microphone picked up a train a mile away.",
            ["Leave room for the train.", "That country went on a long way past the edge of the picture."],
            ["Cut the pause and let the last line get the laugh.", "I laughed on the streetcar ten minutes afterward."]),
        strip("The dress rehearsal", "The first run through was photographed without sound. It’s the best minute of acting in the picture.",
            ["Drop the music too. Play it silent.", "For a minute I forgot I had ears."],
            ["Use take five. The words are worth hearing.", "My sister and I were saying the lines all the way home."],
            ["Get the cast in to talk to their shadows.", "You could hear how young they all were."]),
        strip("One frame", "The lamp dies at the very end of the best take. All we can see in the dark is a pair of eyes.",
            ["Take it all the way down to black.", "I swear those eyes were still there after the lights came up."],
            ["Cut before the lamp goes. Let the music take us out.", "The fellow in the next seat started conducting."]),
        strip("The borrowed set", "We only had the set till noon. You can see a wall come down in the looking glass if you know where to look.",
            ["Make it a trick. Dissolve through the opening.", "I wanted to step into that mirror myself."],
            ["Use the clean angle with the star in profile.", "The girls at the shop will want to see this."])
    ];

    function needsCut(film, state) {
        return !!(state && state.interactiveCuts && !state.gameEnded && film && !film.screening &&
            (film.phase === 'POST_PRODUCTION' || film.phase === 'DISTRIBUTION_PREP'));
    }

    function pending(state = window.HollywoodMogul.getGameState()) {
        return (state.activeFilms || []).filter(f => needsCut(f, state));
    }

    function getScene(film, history, seed) {
        const title = (film.sourceTitle || film.scriptTitle || film.title || '')
            .replace(/ (II|III|IV|V|No\. [6-9]|No\. \d{2,}|\(\d{4}\))$/, '');
        const original = Object.prototype.hasOwnProperty.call(scenes, title) ? scenes[title] : null;
        const recent = history.map(c => c.title);
        if (original && !recent.includes(original.title)) return original;
        // Reject the last few slips before dealing the next. History lives on
        // the films, so abandoned careers cannot exhaust the next studio's deck.
        const free = extra.filter(card => !recent.slice(-8).includes(card.title));
        return free[seed % free.length];
    }

    function preview(film, state = window.HollywoodMogul.getGameState()) {
        const history = (state.completedFilms || []).concat(state.activeFilms || [])
            .filter(f => f.screening)
            .map(f => f.screening)
            .sort((a, b) => a.week - b.week);
        const seed = window.GameRNG.hashStr([state.runSeed, film.title, film.id].join('|'));
        const reel = window.DirectorsLetters?.story(film)?.reel || getScene(film, history, seed);
        const director = film.director || {};
        const star = film.leadActors?.[0] || {};

        // Backing an artist buys trust on a later picture. A single prior
        // collaboration applies. The bonus never snowballs in long careers.
        const backed = artist => artist.talentId && history.find(c => c.artistId === artist.talentId);
        // Stars sometimes ask for restraint and directors sometimes want a
        // laugh. Avoid making the same button or job the prestige answer.
        const reverse = seed % 3 === 0;
        const left = reverse ? star : director;
        const right = reverse ? director : star;
        const closeAlly = backed(left);
        const broadAlly = backed(right);
        // A specialist who's worked with us can carry a trickier scene at
        // the box office or make a big laugh play as well for the critics.
        // A pickup buys a middle ground at an actual cost to the negative.
        const credit = (prior, value) => prior ?
            value + ' included · Backed on ' + (prior.picture || 'an earlier picture') : '';
        const close = {
            role: reverse ? 'Star' : 'Director', artist: left,
            quality: 7 + (seed % 4),
            audience: -5 - ((seed >>> 4) % 6) + (left.genreMatch ? 3 : 0) + (closeAlly ? 4 : 0),
            cost: 0, take: reel.close, trust: credit(closeAlly, '+4% draw')
        };
        const broad = {
            role: reverse ? 'Director' : 'Star', artist: right,
            quality: -2 - ((seed >>> 8) % 4) + (right.genreMatch ? 2 : 0) + (broadAlly ? 2 : 0),
            audience: 10 + ((seed >>> 12) % 6),
            cost: 0, take: reel.broad, trust: credit(broadAlly, '+2 quality')
        };
        const options = reverse ? [broad, close] : [close, broad];
        if (reel.pickup) {
            const rate = (8 + ((seed >>> 16) % 5)) / 100;
            options.push({
                role: 'Retake', artist: { name: 'New footage' }, take: reel.pickup,
                quality: 4 + ((seed >>> 20) % 3), audience: 4 + ((seed >>> 24) % 4),
                cost: Math.max(100, Math.round((film.originalBudget || 50000) * rate / 100) * 100)
            });
        }
        return { title: reel.title, scene: reel.scene, options };
    }

    function commit(id, index) {
        const state = window.HollywoodMogul.getGameState();
        const film = pending(state).find(f => f.id === id);
        if (!film) return { success: false, message: 'This picture is no longer waiting on a cut.' };
        const deal = preview(film, state);
        const cut = Number.isInteger(index) && deal.options[index];
        if (!cut) return { success: false, message: 'Pick one of the available cuts.' };
        if (cut.cost && state.cash < cut.cost) return { success: false, message: 'Short of cash for the retake.' };
        if (cut.cost && !window.ProductionSystem.chargeExtra(film, cut.cost, 'Retakes', state)) {
            return { success: false, message: 'Could not book the retake. Use the footage on hand.' };
        }
        film.screening = {
            title: deal.title, scene: deal.scene, choice: cut.take[0], response: cut.take[1],
            quality: cut.quality, audience: cut.audience, cost: cut.cost,
            role: cut.role, artistId: cut.artist.talentId || null, artist: cut.artist.name || cut.role,
            week: state.gameWeek, picture: film.title, trusted: !!cut.trust
        };
        window.DirectorsLetters?.settle(state, film, cut);
        window.HollywoodMogul.addEvent({
            type: 'production', title: 'Print approved',
            message: film.title + ' — ' + cut.take[0], description: film.title + ' — ' + cut.take[0]
        });
        window.EventBus?.emit('state:changed', state);
        if (window.SaveLoadSystem?.isIronmanMode?.()) window.SaveLoadSystem.ironmanSave(state);
        return { success: true, screening: film.screening };
    }

    // Scripted campaigns resolve the same choices without needing to click
    // through the preview slip. Release only the panel owned by this film.
    function choose(id, index) {
        const result = commit(id, index);
        const panel = document.querySelector('#modal-overlay:not(.hidden) .cut-room[data-film]');
        if (result.success && panel?.dataset.film === String(id)) window.HollywoodMogul.closeModal();
        return result;
    }

    const esc = s => String(s).replace(/[&<>"']/g, c =>
        ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&rsquo;' })[c]);
    const dollars = n => '$' + n.toLocaleString('en-US');
    const signed = n => n > 0 ? '+' + n : String(n).replace('-', '−');

    function effects(film, cut, showCost = true) {
        const base = film.currentQuality ?? film.scriptQuality;
        const value = Number.isFinite(base) ? Math.min(100, Math.max(10, base + cut.quality)) - base : cut.quality;
        return 'Quality ' + signed(value) + ' &nbsp;·&nbsp; Draw ' + signed(cut.audience) + '%' +
            (showCost && cut.cost ? ' &nbsp;·&nbsp; ' + dollars(cut.cost) : '');
    }

    /** Hang a painting from the vault, now or when it's delivered. */
    function hang(img, key) {
        const place = () => { img.src = window.ArtBank.url(key); };
        if (window.ArtBank.url(key)) place();
        else window.ArtBank.need('scene-' + key).then(ok => ok && place());
    }

    const TOWNS = ['Pasadena', 'Glendale', 'Pomona', 'Riverside', 'Long Beach', 'Santa Ana', 'San Bernardino', 'Whittier'];
    const MARKS = ['Excellent', 'Good', 'Fair', 'Poor'];
    /** Where a picture was previewed, and how the house marked its cards: mostly the laugh, partly the craft. */
    function card(film) {
        const cut = film.screening || {}, liked = (cut.audience || 0) + (cut.quality || 0) / 2;
        return { town: TOWNS[window.GameRNG.hashStr(film.id + film.title) % TOWNS.length], mark: liked >= 9 ? 0 : liked >= 1 ? 1 : 2 };
    }

    function showResult(film, slip) {
        const next = pending()[0];
        const credit = slip.cost ? dollars(window.HollywoodMogul.getGameState().cash) + ' left after the retake.' :
            slip.trusted ? 'You backed ' + esc(slip.artist) + ' again. The trust bonus is included.' :
            slip.artistId ? 'Back ' + esc(slip.artist) + ' again on a later picture for a trust bonus.' : '';
        const { town, mark } = card(film);
        const html = `
            <section class="cut-room cut-result" aria-label="Preview card">
                <div class="cut-set" aria-hidden="true"><img src="${esc(window.ArtBank.path('press/preview.webp'))}" alt=""></div>
                <div class="cut-card">
                    <div class="cut-label"><span>Preview card</span><span>${town}</span></div>
                    <h2>${esc(film.title)}</h2>
                    <blockquote>“${esc(slip.response)}”</blockquote>
                    <p class="cut-marks">${MARKS.map((word, i) => `<span${i === mark ? ' class="on"' : ''}>${word}</span>`).join('')}</p>
                </div>
                <div class="cut-print">
                    <p class="cut-note"><span class="cut-stamp">Print approved</span>${esc(slip.choice)}</p>
                    ${film.letter ? `<p class="cut-note"><b>${esc(film.letter.from)}</b> · “${esc(film.letter.reply)}”</p>
                        <p class="cut-legend">${film.letter.kept?'Promise kept.':'−7 reputation. The director won’t take another picture here for 52 weeks.'}</p>` : ''}
                    <div class="cut-impact">${effects(film, slip)}</div>
                    ${credit ? '<p class="cut-legend">' + credit + '</p>' : ''}
                    <button type="button" class="cut-next">${next ? 'Next picture' : film.letter ? 'Continue this studio' : 'Back to the studio'} &nbsp;→</button>
                </div>
            </section>`;
        window.HollywoodMogul.showModal(html, {
            replace: true,
            onShow() {
                const button = document.querySelector('#modal-content .cut-next');
                button.addEventListener('click', function () {
                    window.HollywoodMogul.closeModal();
                    if (next) open(next.id);
                }, { once: true });
                button.focus({ preventScroll: true });
                if (mark !== 1) setTimeout(() => window.AudioSystem?.playSFX?.(mark ? 'cough' : 'claps', .6), 650);
            }
        });
    }

    /** One way to end it, on its own trim of film, with whoever is arguing for it. */
    function trim(film, cut, i, short) {
        const who = cut.artist.talentId ? window.Faces.html(cut.artist) :
            `<span class="face" aria-hidden="true"><img src="${esc(window.ArtBank.path('press/camera.webp'))}" alt=""></span>`;
        return `<button type="button" class="cut-option" data-take="${i}" ${short ? 'disabled' : ''}><span class="cut-frame">
                ${who}
                <span class="cut-by"><b>${esc(cut.artist.name || cut.role)}</b> ${cut.cost ? dollars(cut.cost) : cut.role}</span>
                <span class="cut-choice">${esc(cut.take[0])}</span>
                <span class="cut-impact">${effects(film, cut, false)}</span>
                ${short ? '<span class="cut-credit">Insufficient cash</span>' : ''}
                ${cut.trust ? '<span class="cut-credit">' + esc(cut.trust) + '</span>' : ''}
            </span></button>`;
    }

    function open(id) {
        // A double click must not queue another copy of a mandatory choice.
        if (document.querySelector('#modal-overlay:not(.hidden) .cut-room')) return false;
        const state = window.HollywoodMogul.getGameState();
        const film = pending(state).find(f => f.id === id);
        if (!film) return false;
        const deal = preview(film, state);
        const saved = window.DirectorsLetters?.expeditedWeeks(film) || 0;
        const html = `
            <section class="cut-room" aria-label="The cutting room" data-film="${esc(film.id)}">
                <div class="cut-set">
                    <div class="cut-scenery" aria-hidden="true"><img alt=""><i class="cut-lamp"></i><i class="cut-rain"></i></div>
                    <div class="cut-sheet" aria-hidden="true">${window.OneSheet.sheet(film)}</div>
                    <div class="cut-label"><span>Cutting room</span></div>
                    <div class="cut-head"><div class="cut-label">${esc(film.title)}</div>
                        <h2 tabindex="-1" autofocus>${esc(deal.title)}</h2></div>
                </div>
                <div class="cut-paper">
                    ${film.letter ? `<p class="cut-premise">${esc(film.description)}</p>` : ''}
                    <p class="cut-scene">${esc(deal.scene)}</p>
                    ${film.letter ? `<p class="cut-legend">You promised director ${esc(film.letter.from)} the ending. ${saved?'The star’s cut is ready '+saved+' week'+(saved===1?'':'s')+' sooner. ':''}Overrule the director and lose 7 reputation. They walk for 52 weeks.</p>` : ''}
                    <div class="cut-rule"><span>Choose the cut</span><span>${dollars(state.cash)} cash</span></div>
                    <div class="cut-options of-${deal.options.length}">${deal.options.map((cut, i) => trim(film, cut, i, cut.cost && state.cash < cut.cost)).join('')}</div>
                    <p class="cut-legend">Work print · ${Math.round(film.currentQuality ?? film.scriptQuality ?? 0)}/100. Quality affects reviews and awards. Draw changes potential ticket sales.</p>
                    <div class="cut-error" role="status"></div>
                </div>
            </section>`;
        window.HollywoodMogul.showModal(html, {
            required: true,
            onShow() {
                const node = document.querySelector('#modal-content .cut-room');
                hang(node.querySelector('.cut-scenery img'), 'cutting-room');
                node.querySelector('h2').focus({ preventScroll: true });
                node.querySelectorAll('button[data-take]').forEach(button => {
                    button.addEventListener('click', () => {
                        if (!node.isConnected || state !== window.HollywoodMogul.getGameState()) return;
                        const result = commit(id, Number(button.dataset.take));
                        if (!result.success) {
                            node.querySelector('.cut-error').textContent = result.message;
                            return;
                        }
                        window.AudioSystem?.playSFX?.('splice');
                        showResult(film, result.screening);
                    });
                });
            }
        });
        return true;
    }

    return { needsCut, pending, preview, choose, open, card };
})();
