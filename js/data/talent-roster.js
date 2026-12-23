/**
 * HOLLYWOOD MOGUL - TALENT ROSTER
 * Who can be hired, when, and for how much. Every name on the page is
 * invented (docs/FICTIONALIZATION-MAP.md). What each of them is like to
 * watch is in js/data/talent-notes.js.
 */

window.TalentRoster = (function() {
    'use strict';

    const ACTORS = {

        // ========================================================================
        // A-LIST STARS (Star power 85-99) - The Icons
        // ========================================================================

        vincent_ashcroft: {
            id: 'vincent_ashcroft',
            name: 'Vincent Ashcroft',
            gender: 'male',
            starPower: 95,
            weeklyRate: 5000,
            genres: ['drama', 'romance', 'adventure', 'comedy'],
            availableFrom: 1933,
            availableTo: 1949,
            draftRisk: true, // Served 1942-1944 (Air Force)
            oscarWinner: true, // It Happened One Night (1934)
            oscarPotential: 25,
            scandalRisk: 12,
            chemistry: 85
        },

        vivian_barrington: {
            id: 'vivian_barrington',
            name: 'Vivian Barrington',
            gender: 'female',
            starPower: 92,
            weeklyRate: 4500,
            genres: ['drama', 'melodrama', 'thriller', 'noir'],
            availableFrom: 1933,
            availableTo: 1962, // Career extended through Baby Jane era
            oscarWinner: true, // Dangerous (1935), Jezebel (1938)
            oscarPotential: 35,
            scandalRisk: 18,
            chemistry: 78
        },

        harold_caldwell: {
            id: 'harold_caldwell',
            name: 'Harold Caldwell',
            gender: 'male',
            starPower: 92,
            weeklyRate: 4800,
            genres: ['noir', 'crime', 'drama', 'war', 'thriller'],
            availableFrom: 1936,
            availableTo: 1957, // Died January 1957
            oscarPotential: 22,
            scandalRisk: 10,
            chemistry: 90
        },

        dorothea_devereaux: {
            id: 'dorothea_devereaux',
            name: 'Dorothea Devereaux',
            gender: 'female',
            starPower: 90,
            weeklyRate: 4500,
            genres: ['comedy', 'drama', 'romance'],
            availableFrom: 1933,
            availableTo: 1981, // On Golden Pond (1981) was final great role
            oscarWinner: true, // Morning Glory (1933)
            oscarPotential: 35,
            scandalRisk: 20,
            chemistry: 82
        },

        raymond_ellsworth: {
            id: 'raymond_ellsworth',
            name: 'Raymond Ellsworth',
            gender: 'male',
            starPower: 94,
            weeklyRate: 4700,
            genres: ['comedy', 'romance', 'thriller', 'adventure'],
            availableFrom: 1933,
            availableTo: 1949,
            oscarPotential: 18,
            scandalRisk: 8,
            chemistry: 96
        },

        walter_fairweather: {
            id: 'walter_fairweather',
            name: 'Walter Fairweather',
            gender: 'male',
            starPower: 88,
            weeklyRate: 4000,
            genres: ['drama', 'western', 'comedy', 'thriller'],
            availableFrom: 1935,
            availableTo: 1968, // Last major films in late 1960s
            draftRisk: true, // Served 1941-1945 (bomber pilot)
            oscarWinner: true, // The Philadelphia Story (1940)
            oscarPotential: 30,
            scandalRisk: 2,
            chemistry: 88
        },

        evelyn_galloway: {
            id: 'evelyn_galloway',
            name: 'Evelyn Galloway',
            gender: 'female',
            starPower: 87,
            weeklyRate: 3800,
            genres: ['noir', 'western', 'drama', 'comedy', 'melodrama'],
            availableFrom: 1933,
            availableTo: 1949,
            oscarPotential: 25,
            scandalRisk: 6,
            chemistry: 85
        },

        eugene_hartline: {
            id: 'eugene_hartline',
            name: 'Eugene Hartline',
            gender: 'male',
            starPower: 91,
            weeklyRate: 4500,
            genres: ['western', 'drama', 'war', 'adventure'],
            availableFrom: 1933,
            availableTo: 1949,
            oscarWinner: true, // Sergeant York (1941)
            oscarPotential: 28,
            scandalRisk: 14,
            chemistry: 82
        },

        constance_ingersoll: {
            id: 'constance_ingersoll',
            name: 'Constance Ingersoll',
            gender: 'female',
            starPower: 89,
            weeklyRate: 4200,
            genres: ['drama', 'melodrama', 'noir', 'romance'],
            availableFrom: 1933,
            availableTo: 1949,
            oscarWinner: true, // Mildred Pierce (1945)
            oscarPotential: 26,
            scandalRisk: 15,
            chemistry: 80
        },

        chester_jessup: {
            id: 'chester_jessup',
            name: 'Chester Jessup',
            gender: 'male',
            starPower: 90,
            weeklyRate: 4300,
            genres: ['drama', 'comedy', 'biography', 'adventure'],
            availableFrom: 1933,
            availableTo: 1949,
            oscarWinner: true, // Captains Courageous (1937), Boys Town (1938)
            oscarPotential: 32,
            scandalRisk: 16,
            chemistry: 88
        },

        marjorie_kingsford: {
            id: 'marjorie_kingsford',
            name: 'Marjorie Kingsford',
            gender: 'female',
            starPower: 88,
            weeklyRate: 4200,
            genres: ['drama', 'romance', 'musical', 'comedy'],
            availableFrom: 1933,
            availableTo: 1949,
            oscarPotential: 15,
            scandalRisk: 22,
            chemistry: 85
        },

        howard_lockridge: {
            id: 'howard_lockridge',
            name: 'Howard Lockridge',
            gender: 'male',
            starPower: 87,
            weeklyRate: 3900,
            genres: ['adventure', 'western', 'swashbuckler', 'war'],
            availableFrom: 1935,
            availableTo: 1949,
            draftRisk: false, // 4F due to health issues
            oscarPotential: 8,
            scandalRisk: 35, // Highest scandal risk!
            chemistry: 88
        },

        gloria_marlowe: {
            id: 'gloria_marlowe',
            name: 'Gloria Marlowe',
            gender: 'female',
            starPower: 86,
            weeklyRate: 3700,
            genres: ['drama', 'romance', 'adventure', 'historical'],
            availableFrom: 1935,
            availableTo: 1949,
            oscarWinner: true, // To Each His Own (1946), The Heiress (1949)
            oscarPotential: 30,
            scandalRisk: 5,
            chemistry: 86
        },

        lillian_norwood: {
            id: 'lillian_norwood',
            name: 'Lillian Norwood',
            gender: 'female',
            starPower: 90,
            weeklyRate: 4400,
            genres: ['drama', 'romance', 'historical'],
            availableFrom: 1939,
            availableTo: 1949,
            oscarWinner: true, // Gone with the Wind (1939)
            oscarPotential: 35,
            scandalRisk: 18,
            chemistry: 84
        },

        franklin_ogilvie: {
            id: 'franklin_ogilvie',
            name: 'Franklin Ogilvie',
            gender: 'male',
            starPower: 86,
            weeklyRate: 3800,
            genres: ['comedy', 'mystery', 'romance', 'drama'],
            availableFrom: 1933,
            availableTo: 1949,
            oscarPotential: 20,
            scandalRisk: 4,
            chemistry: 92
        },

        frances_prescott: {
            id: 'frances_prescott',
            name: 'Frances Prescott',
            gender: 'female',
            starPower: 85,
            weeklyRate: 3600,
            genres: ['comedy', 'mystery', 'romance', 'drama'],
            availableFrom: 1933,
            availableTo: 1949,
            oscarPotential: 16,
            scandalRisk: 6,
            chemistry: 92
        },

        // ========================================================================
        // B-LIST STARS (Star power 70-84) - Rising and Established Stars
        // ========================================================================

        beatrice_quimby: {
            id: 'beatrice_quimby',
            name: 'Beatrice Quimby',
            gender: 'female',
            starPower: 82,
            weeklyRate: 3200,
            genres: ['drama', 'thriller', 'romance', 'gothic'],
            availableFrom: 1937,
            availableTo: 1949,
            oscarWinner: true, // Suspicion (1941)
            oscarPotential: 28,
            scandalRisk: 10,
            chemistry: 82
        },

        leonard_redmond: {
            id: 'leonard_redmond',
            name: 'Leonard Redmond',
            gender: 'male',
            starPower: 84,
            weeklyRate: 3500,
            genres: ['drama', 'western', 'war', 'biography'],
            availableFrom: 1935,
            availableTo: 1949,
            draftRisk: true, // Served 1942-1945 (Navy)
            oscarPotential: 22,
            scandalRisk: 8,
            chemistry: 83
        },

        rosalind_sinclair: {
            id: 'rosalind_sinclair',
            name: 'Rosalind Sinclair',
            gender: 'female',
            starPower: 85,
            weeklyRate: 3600,
            genres: ['musical', 'comedy', 'drama', 'romance'],
            availableFrom: 1933,
            availableTo: 1949,
            oscarWinner: true, // Kitty Foyle (1940)
            oscarPotential: 20,
            scandalRisk: 7,
            chemistry: 94
        },

        martin_thornbury: {
            id: 'martin_thornbury',
            name: 'Martin Thornbury',
            gender: 'male',
            starPower: 84,
            weeklyRate: 3500,
            genres: ['musical', 'comedy', 'romance'],
            availableFrom: 1933,
            availableTo: 1949,
            oscarPotential: 12,
            scandalRisk: 3,
            chemistry: 94
        },

        sylvia_underhill: {
            id: 'sylvia_underhill',
            name: 'Sylvia Underhill',
            gender: 'female',
            starPower: 88,
            weeklyRate: 4000,
            genres: ['drama', 'romance', 'thriller', 'noir'],
            availableFrom: 1939,
            availableTo: 1949,
            oscarWinner: true, // Gaslight (1944)
            oscarPotential: 32,
            scandalRisk: 10, // Scandal comes in 1950
            chemistry: 90
        },

        irene_vandermeer: {
            id: 'irene_vandermeer',
            name: 'Irene Vandermeer',
            gender: 'female',
            starPower: 83,
            weeklyRate: 3400,
            genres: ['noir', 'musical', 'romance', 'drama'],
            availableFrom: 1937,
            availableTo: 1949,
            oscarPotential: 14,
            scandalRisk: 16,
            chemistry: 86
        },

        russell_whitfield: {
            id: 'russell_whitfield',
            name: 'Birchall Whitfield',
            gender: 'male',
            starPower: 80,
            weeklyRate: 3000,
            genres: ['drama', 'western', 'thriller', 'war'],
            availableFrom: 1944,
            availableTo: 1949,
            oscarPotential: 24,
            scandalRisk: 4,
            chemistry: 81
        },

        estelle_yardley: {
            id: 'estelle_yardley',
            name: 'Estelle Yardley',
            gender: 'female',
            starPower: 78,
            weeklyRate: 2800,
            genres: ['noir', 'thriller', 'drama', 'romance'],
            availableFrom: 1944,
            availableTo: 1949,
            oscarPotential: 12,
            scandalRisk: 8,
            chemistry: 95
        },

        theodore_ashford: {
            id: 'theodore_ashford',
            name: 'Theodore Ashford',
            gender: 'male',
            starPower: 86,
            weeklyRate: 3700,
            genres: ['adventure', 'romance', 'swashbuckler', 'drama'],
            availableFrom: 1936,
            availableTo: 1949,
            draftRisk: true, // Served 1942-1945 (Marine pilot)
            oscarPotential: 10,
            scandalRisk: 12,
            chemistry: 87
        },

        pauline_blackwood: {
            id: 'pauline_blackwood',
            name: 'Pauline Blackwood',
            gender: 'female',
            starPower: 82,
            weeklyRate: 3300,
            genres: ['noir', 'drama', 'romance', 'thriller'],
            availableFrom: 1940,
            availableTo: 1949,
            oscarPotential: 20,
            scandalRisk: 14,
            chemistry: 84
        },

        harriet_carmichael: {
            id: 'harriet_carmichael',
            name: 'Harriet Carmichael',
            gender: 'female',
            starPower: 79,
            weeklyRate: 2900,
            genres: ['noir', 'thriller', 'comedy', 'drama'],
            availableFrom: 1941,
            availableTo: 1949,
            oscarPotential: 8,
            scandalRisk: 28,
            chemistry: 88
        },

        bernard_draper: {
            id: 'bernard_draper',
            name: 'Bernard Draper',
            gender: 'male',
            starPower: 76,
            weeklyRate: 2500,
            genres: ['western', 'war', 'adventure', 'drama'],
            availableFrom: 1933,
            availableTo: 1976, // True Grit (1969), The Shootist (1976)
            draftRisk: false, // 4F, didn't serve (later controversial)
            oscarPotential: 12,
            scandalRisk: 10,
            chemistry: 78
        },

        stanley_everhart: {
            id: 'stanley_everhart',
            name: 'Stanley Everhart',
            gender: 'male',
            starPower: 77,
            weeklyRate: 2600,
            genres: ['noir', 'western', 'drama', 'war'],
            availableFrom: 1943,
            availableTo: 1949,
            oscarPotential: 14,
            scandalRisk: 32, // Marijuana arrest 1948!
            chemistry: 80
        },

        roland_fontelle: {
            id: 'roland_fontelle',
            name: 'Roland Fontelle',
            gender: 'male',
            starPower: 74,
            weeklyRate: 2300,
            genres: ['drama', 'western', 'noir', 'adventure'],
            availableFrom: 1946,
            availableTo: 1949,
            oscarPotential: 18,
            scandalRisk: 10,
            chemistry: 76
        },

        cordelia_granger: {
            id: 'cordelia_granger',
            name: 'Cordelia Granger',
            gender: 'female',
            starPower: 81,
            weeklyRate: 3100,
            genres: ['drama', 'noir', 'romance', 'melodrama'],
            availableFrom: 1937,
            availableTo: 1949,
            oscarPotential: 10,
            scandalRisk: 24,
            chemistry: 82
        },

        maxine_halloway: {
            id: 'maxine_halloway',
            name: 'Maxine Halloway',
            gender: 'female',
            starPower: 80,
            weeklyRate: 3000,
            genres: ['drama', 'romance', 'adventure', 'comedy'],
            availableFrom: 1938,
            availableTo: 1949,
            oscarPotential: 6,
            scandalRisk: 20,
            chemistry: 81
        },

        lucille_ives: {
            id: 'lucille_ives',
            name: 'Lucille Ives',
            gender: 'female',
            starPower: 75,
            weeklyRate: 2400,
            genres: ['western', 'musical', 'adventure', 'comedy'],
            availableFrom: 1943,
            availableTo: 1949,
            oscarPotential: 4,
            scandalRisk: 18,
            chemistry: 78
        },

        everett_jennings: {
            id: 'everett_jennings',
            name: 'Everett Jennings',
            gender: 'male',
            starPower: 76,
            weeklyRate: 2500,
            genres: ['noir', 'drama', 'war', 'western'],
            availableFrom: 1940,
            availableTo: 1949,
            oscarPotential: 16,
            scandalRisk: 12,
            chemistry: 77
        },

        milton_kessler: {
            id: 'milton_kessler',
            name: 'Milton Kessler',
            gender: 'male',
            starPower: 73,
            weeklyRate: 2200,
            genres: ['noir', 'western', 'drama', 'war'],
            availableFrom: 1943,
            availableTo: 1949,
            oscarPotential: 14,
            scandalRisk: 6,
            chemistry: 74
        },

        lawrence_lindqvist: {
            id: 'lawrence_lindqvist',
            name: 'Lawrence Lindqvist',
            gender: 'male',
            starPower: 75,
            weeklyRate: 2400,
            genres: ['noir', 'western', 'drama', 'war'],
            availableFrom: 1939,
            availableTo: 1949,
            draftRisk: true, // Served 1942-1945 (Marine)
            oscarPotential: 10,
            scandalRisk: 8,
            chemistry: 79
        },

        geraldine_merriweather: {
            id: 'geraldine_merriweather',
            name: 'Geraldine Merriweather',
            gender: 'female',
            starPower: 78,
            weeklyRate: 2700,
            genres: ['comedy', 'drama', 'noir', 'romance'],
            availableFrom: 1934,
            availableTo: 1949,
            oscarPotential: 12,
            scandalRisk: 10,
            chemistry: 82
        },

        ramona_northgate: {
            id: 'ramona_northgate',
            name: 'Ramona Northgate',
            gender: 'female',
            starPower: 77,
            weeklyRate: 2600,
            genres: ['noir', 'drama', 'thriller', 'melodrama'],
            availableFrom: 1933,
            availableTo: 1949,
            oscarPotential: 16,
            scandalRisk: 8,
            chemistry: 76
        },

        adelaide_oakhurst: {
            id: 'adelaide_oakhurst',
            name: 'Adelaide Oakhurst',
            gender: 'female',
            starPower: 76,
            weeklyRate: 2500,
            genres: ['drama', 'noir', 'western', 'romance'],
            availableFrom: 1939,
            availableTo: 1949,
            oscarPotential: 10,
            scandalRisk: 14,
            chemistry: 78
        },

        blanche_pemberton: {
            id: 'blanche_pemberton',
            name: 'Blanche Pemberton',
            gender: 'female',
            starPower: 74,
            weeklyRate: 2300,
            genres: ['drama', 'melodrama', 'biography', 'noir'],
            availableFrom: 1938,
            availableTo: 1949,
            oscarPotential: 18,
            scandalRisk: 10,
            chemistry: 75
        },

        maeve_kildare: {
            id: 'maeve_kildare',
            name: 'Maeve Kildare',
            gender: 'female',
            starPower: 77,
            weeklyRate: 2600,
            genres: ['adventure', 'western', 'romance', 'swashbuckler'],
            availableFrom: 1939,
            availableTo: 1949,
            oscarPotential: 8,
            scandalRisk: 6,
            chemistry: 84
        },

        // ========================================================================
        // CHARACTER ACTORS (Star power 55-69) - The Supporting Players
        // ========================================================================

        hugh_quill: {
            id: 'hugh_quill',
            name: 'Hugh Quill',
            gender: 'male',
            starPower: 68,
            weeklyRate: 1800,
            genres: ['thriller', 'noir', 'horror', 'drama'],
            availableFrom: 1935,
            availableTo: 1949,
            oscarPotential: 8,
            scandalRisk: 12,
            chemistry: 72
        },

        cornelius_rutledge: {
            id: 'cornelius_rutledge',
            name: 'Cornelius Rutledge',
            gender: 'male',
            starPower: 66,
            weeklyRate: 1600,
            genres: ['noir', 'thriller', 'drama', 'mystery'],
            availableFrom: 1941,
            availableTo: 1949,
            oscarPotential: 10,
            scandalRisk: 4,
            chemistry: 72
        },

        preston_sterling: {
            id: 'preston_sterling',
            name: 'Preston Sterling',
            gender: 'male',
            starPower: 72,
            weeklyRate: 2000,
            genres: ['drama', 'thriller', 'horror', 'romance'],
            availableFrom: 1933,
            availableTo: 1949,
            oscarPotential: 14,
            scandalRisk: 6,
            chemistry: 76
        },

        clara_trelawney: {
            id: 'clara_trelawney',
            name: 'Clara Trelawney',
            gender: 'female',
            starPower: 70,
            weeklyRate: 1900,
            genres: ['drama', 'thriller', 'horror', 'melodrama'],
            availableFrom: 1941,
            availableTo: 1949,
            oscarPotential: 16,
            scandalRisk: 5,
            chemistry: 74
        },

        emmett_upshaw: {
            id: 'emmett_upshaw',
            name: 'Emmett Upshaw',
            gender: 'male',
            starPower: 74,
            weeklyRate: 2300,
            genres: ['crime', 'noir', 'drama', 'thriller'],
            availableFrom: 1933,
            availableTo: 1949,
            huacRisk: true, // Targeted but cleared
            oscarPotential: 12,
            scandalRisk: 8,
            chemistry: 75
        },

        gilbert_valentine: {
            id: 'gilbert_valentine',
            name: 'Gilbert Valentine',
            gender: 'male',
            starPower: 76,
            weeklyRate: 2500,
            genres: ['crime', 'musical', 'drama', 'comedy'],
            availableFrom: 1933,
            availableTo: 1949,
            oscarWinner: true, // Yankee Doodle Dandy (1942)
            oscarPotential: 20,
            scandalRisk: 10,
            chemistry: 77
        },

        clifford_westbrook: {
            id: 'clifford_westbrook',
            name: 'Clifford Westbrook',
            gender: 'male',
            starPower: 64,
            weeklyRate: 1500,
            genres: ['western', 'drama', 'comedy', 'adventure'],
            availableFrom: 1933,
            availableTo: 1949,
            oscarWinner: true, // First three-time winner!
            oscarPotential: 18,
            scandalRisk: 3,
            chemistry: 70
        },

        vernon_youngblood: {
            id: 'vernon_youngblood',
            name: 'Vernon Youngblood',
            gender: 'male',
            starPower: 67,
            weeklyRate: 1700,
            genres: ['drama', 'western', 'adventure', 'comedy'],
            availableFrom: 1936,
            availableTo: 1949,
            oscarWinner: true, // Stagecoach (1939)
            oscarPotential: 14,
            scandalRisk: 5,
            chemistry: 72
        },

        wallace_abernathy: {
            id: 'wallace_abernathy',
            name: 'Wallace Abernathy',
            gender: 'male',
            starPower: 62,
            weeklyRate: 1400,
            genres: ['western', 'drama', 'war', 'adventure'],
            availableFrom: 1933,
            availableTo: 1949,
            oscarPotential: 6,
            scandalRisk: 8,
            chemistry: 68
        },

        delphine_bellweather: {
            id: 'delphine_bellweather',
            name: 'Delphine Bellweather',
            gender: 'female',
            starPower: 65,
            weeklyRate: 1600,
            genres: ['comedy', 'drama', 'romance', 'musical'],
            availableFrom: 1933,
            availableTo: 1949,
            oscarPotential: 10,
            scandalRisk: 4,
            chemistry: 73
        },

        eugenia_crowninshield: {
            id: 'eugenia_crowninshield',
            name: 'Eugenia Crowninshield',
            gender: 'female',
            starPower: 63,
            weeklyRate: 1500,
            genres: ['drama', 'comedy', 'noir', 'romance'],
            availableFrom: 1947,
            availableTo: 1949,
            oscarPotential: 16,
            scandalRisk: 3,
            chemistry: 71
        },

        florence_dunmore: {
            id: 'florence_dunmore',
            name: 'Florence Dunmore',
            gender: 'female',
            starPower: 61,
            weeklyRate: 1400,
            genres: ['comedy', 'western', 'drama', 'musical'],
            availableFrom: 1933,
            availableTo: 1949,
            oscarPotential: 8,
            scandalRisk: 2,
            chemistry: 69
        },

        edmund_eastgate: {
            id: 'edmund_eastgate',
            name: 'Edmund Eastgate',
            gender: 'male',
            starPower: 64,
            weeklyRate: 1500,
            genres: ['musical', 'comedy', 'romance', 'adventure'],
            availableFrom: 1933,
            availableTo: 1949,
            oscarPotential: 4,
            scandalRisk: 10,
            chemistry: 70
        },

        reuben_farnsworth: {
            id: 'reuben_farnsworth',
            name: 'Reuben Farnsworth',
            gender: 'male',
            starPower: 66,
            weeklyRate: 1700,
            genres: ['western', 'drama', 'noir', 'war'],
            availableFrom: 1937,
            availableTo: 1949,
            oscarWinner: true, // Johnny Eager (1942)
            oscarPotential: 12,
            scandalRisk: 6,
            chemistry: 71
        },

        silas_hollingsworth: {
            id: 'silas_hollingsworth',
            name: 'Silas Hollingsworth',
            gender: 'male',
            starPower: 65,
            weeklyRate: 1600,
            genres: ['comedy', 'drama', 'romance'],
            availableFrom: 1936,
            availableTo: 1949,
            oscarWinner: true, // Going My Way (1944)
            oscarPotential: 14,
            scandalRisk: 3,
            chemistry: 72
        },

        amos_ironwood: {
            id: 'amos_ironwood',
            name: 'Amos Ironwood',
            gender: 'male',
            starPower: 58,
            weeklyRate: 1200,
            genres: ['noir', 'western', 'crime', 'thriller'],
            availableFrom: 1933,
            availableTo: 1949,
            oscarPotential: 2,
            scandalRisk: 5,
            chemistry: 65
        },

        genevieve_jasperson: {
            id: 'genevieve_jasperson',
            name: 'Genevieve Jasperson',
            gender: 'female',
            starPower: 68,
            weeklyRate: 1800,
            genres: ['thriller', 'drama', 'horror', 'melodrama'],
            availableFrom: 1940,
            availableTo: 1949,
            oscarPotential: 18,
            scandalRisk: 4,
            chemistry: 70
        },

        // ========================================================================
        // UP-AND-COMERS (Star power 40-54) - The New Faces
        // ========================================================================

        clyde_kirkwood: {
            id: 'clyde_kirkwood',
            name: 'Clyde Kirkwood',
            gender: 'male',
            starPower: 52,
            weeklyRate: 1000,
            genres: ['drama', 'western', 'romance', 'war'],
            availableFrom: 1948,
            availableTo: 1949,
            oscarPotential: 22,
            scandalRisk: 14,
            chemistry: 68
        },

        rudolph_loxley: {
            id: 'rudolph_loxley',
            name: 'Rudolph Loxley',
            gender: 'male',
            starPower: 50,
            weeklyRate: 900,
            genres: ['noir', 'drama', 'adventure', 'crime'],
            availableFrom: 1946,
            availableTo: 1949,
            oscarPotential: 16,
            scandalRisk: 8,
            chemistry: 66
        },

        henrietta_montrose: {
            id: 'henrietta_montrose',
            name: 'Henrietta Montrose',
            gender: 'female',
            starPower: 48,
            weeklyRate: 850,
            genres: ['noir', 'drama', 'romance', 'adventure'],
            availableFrom: 1941,
            availableTo: 1949,
            oscarPotential: 12,
            scandalRisk: 20,
            chemistry: 75
        },

        iris_nightingale: {
            id: 'iris_nightingale',
            name: 'Iris Nightingale',
            gender: 'female',
            starPower: 46,
            weeklyRate: 800,
            genres: ['drama', 'romance', 'musical', 'thriller'],
            availableFrom: 1947,
            availableTo: 1949,
            oscarPotential: 10,
            scandalRisk: 6,
            chemistry: 70
        },

        conrad_ormsby: {
            id: 'conrad_ormsby',
            name: 'Conrad Ormsby',
            gender: 'male',
            starPower: 44,
            weeklyRate: 750,
            genres: ['drama', 'adventure', 'romance', 'comedy'],
            availableFrom: 1948,
            availableTo: 1985,
            oscarPotential: 8,
            scandalRisk: 10,
            chemistry: 68
        },

        josephine_pinkerton: {
            id: 'josephine_pinkerton',
            name: 'Josephine Pinkerton',
            gender: 'female',
            starPower: 47,
            weeklyRate: 825,
            genres: ['drama', 'noir', 'melodrama', 'thriller'],
            availableFrom: 1943,
            availableTo: 1949,
            oscarPotential: 14,
            scandalRisk: 12,
            chemistry: 69
        },

        katrine_quarles: {
            id: 'katrine_quarles',
            name: 'Katrine Quarles',
            gender: 'female',
            starPower: 49,
            weeklyRate: 875,
            genres: ['noir', 'thriller', 'drama', 'romance'],
            availableFrom: 1945,
            availableTo: 1949,
            oscarPotential: 6,
            scandalRisk: 16,
            chemistry: 67
        },

        august_ravenswood: {
            id: 'august_ravenswood',
            name: 'August Ravenswood',
            gender: 'male',
            starPower: 51,
            weeklyRate: 950,
            genres: ['drama', 'adventure', 'war', 'romance'],
            availableFrom: 1939,
            availableTo: 1949,
            oscarPotential: 10,
            scandalRisk: 8,
            chemistry: 71
        },

        leonora_silverton: {
            id: 'leonora_silverton',
            name: 'Leonora Silverton',
            gender: 'female',
            starPower: 50,
            weeklyRate: 900,
            genres: ['drama', 'romance', 'historical', 'adventure'],
            availableFrom: 1947,
            availableTo: 1949,
            oscarPotential: 18,
            scandalRisk: 4,
            chemistry: 72
        },

        emil_tanwood: {
            id: 'emil_tanwood',
            name: 'Emil Tanwood',
            gender: 'male',
            starPower: 53,
            weeklyRate: 1050,
            genres: ['noir', 'thriller', 'crime', 'western'],
            availableFrom: 1947,
            availableTo: 1949,
            oscarPotential: 16,
            scandalRisk: 6,
            chemistry: 68
        },

        casper_umberside: {
            id: 'casper_umberside',
            name: 'Casper Umberside',
            gender: 'male',
            starPower: 48,
            weeklyRate: 850,
            genres: ['adventure', 'romance', 'drama', 'swashbuckler'],
            availableFrom: 1940,
            availableTo: 1949,
            oscarPotential: 12,
            scandalRisk: 7,
            chemistry: 70
        },

        mabel_vance: {
            id: 'mabel_vance',
            name: 'Mabel Vance',
            gender: 'female',
            starPower: 49,
            weeklyRate: 875,
            genres: ['noir', 'drama', 'thriller', 'romance'],
            availableFrom: 1945,
            availableTo: 1949,
            oscarPotential: 8,
            scandalRisk: 12,
            chemistry: 73
        },

        ferdinand_wexford: {
            id: 'ferdinand_wexford',
            name: 'Ferdinand Wexford',
            gender: 'male',
            starPower: 45,
            weeklyRate: 775,
            genres: ['noir', 'drama', 'thriller', 'western'],
            availableFrom: 1947,
            availableTo: 1949,
            oscarPotential: 6,
            scandalRisk: 8,
            chemistry: 66
        },

        nadine_yorke: {
            id: 'nadine_yorke',
            name: 'Nadine Yorke',
            gender: 'female',
            starPower: 46,
            weeklyRate: 800,
            genres: ['noir', 'western', 'thriller', 'crime'],
            availableFrom: 1947,
            availableTo: 1949,
            oscarPotential: 4,
            scandalRisk: 8,
            chemistry: 67
        },

        percival_zeller: {
            id: 'percival_zeller',
            name: 'Percival Zeller',
            gender: 'male',
            starPower: 43,
            weeklyRate: 725,
            genres: ['noir', 'drama', 'thriller', 'crime'],
            availableFrom: 1944,
            availableTo: 1949,
            oscarPotential: 5,
            scandalRisk: 6,
            chemistry: 65
        },

        opal_applewhite: {
            id: 'opal_applewhite',
            name: 'Opal Applewhite',
            gender: 'female',
            starPower: 83,
            weeklyRate: 3400,
            genres: ['comedy', 'drama', 'western', 'romance'],
            availableFrom: 1933,
            availableTo: 1949,
            oscarPotential: 16,
            scandalRisk: 10,
            chemistry: 86
        },

        portia_birchall: {
            id: 'portia_birchall',
            name: 'Portia Birchall',
            gender: 'female',
            starPower: 81,
            weeklyRate: 3100,
            genres: ['comedy', 'drama', 'romance', 'musical'],
            availableFrom: 1934,
            availableTo: 1949,
            oscarPotential: 18,
            scandalRisk: 6,
            chemistry: 83
        },

        queenie_dellamore: {
            id: 'queenie_dellamore',
            name: 'Queenie Dellamore',
            gender: 'female',
            starPower: 89,
            weeklyRate: 4100,
            genres: ['comedy', 'screwball', 'drama', 'romance'],
            availableFrom: 1933,
            availableTo: 1942, // Died in plane crash 1942
            oscarPotential: 22,
            scandalRisk: 14,
            chemistry: 90
        },

        rosetta_eversleigh: {
            id: 'rosetta_eversleigh',
            name: 'Rosetta Eversleigh',
            gender: 'female',
            starPower: 92,
            weeklyRate: 4600,
            genres: ['comedy', 'drama', 'romance', 'melodrama'],
            availableFrom: 1933,
            availableTo: 1937, // Died at 26 in 1937
            oscarPotential: 14,
            scandalRisk: 25,
            chemistry: 88
        },

        barnaby_fairmont: {
            id: 'barnaby_fairmont',
            name: 'Barnaby Fairmont',
            gender: 'male',
            starPower: 79,
            weeklyRate: 2900,
            genres: ['noir', 'western', 'thriller', 'adventure'],
            availableFrom: 1942,
            availableTo: 1949,
            oscarPotential: 10,
            scandalRisk: 12,
            chemistry: 88
        },

        ellis_goldenberg: {
            id: 'ellis_goldenberg',
            name: 'Ellis Goldenberg',
            gender: 'male',
            starPower: 76,
            weeklyRate: 2500,
            genres: ['musical', 'comedy', 'romance', 'drama'],
            availableFrom: 1942,
            availableTo: 1949,
            oscarPotential: 14,
            scandalRisk: 8,
            chemistry: 80
        },

        selma_harrington: {
            id: 'selma_harrington',
            name: 'Selma Harrington',
            gender: 'female',
            starPower: 84,
            weeklyRate: 3500,
            genres: ['musical', 'drama', 'comedy', 'romance'],
            availableFrom: 1935,
            availableTo: 1969, // Died 1969, A Star Is Born (1954)
            oscarPotential: 20,
            scandalRisk: 22,
            chemistry: 85
        },

        // ========================================================================
        // 1950s STARS - Method Acting and New Hollywood Glamour
        // ========================================================================

        foster_islington: {
            id: 'foster_islington',
            name: 'Foster Islington',
            gender: 'male',
            starPower: 98,
            weeklyRate: 8000,
            genres: ['drama', 'crime', 'war', 'romance'],
            availableFrom: 1950,
            availableTo: 1980,
            oscarWinner: true, // On the Waterfront (1954), The Godfather (1972)
            oscarPotential: 40,
            scandalRisk: 25,
            chemistry: 80
        },

        grover_kentworth: {
            id: 'grover_kentworth',
            name: 'Grover Kentworth',
            gender: 'male',
            starPower: 88,
            weeklyRate: 6000,
            genres: ['drama', 'romance'],
            availableFrom: 1955,
            availableTo: 1955, // Died September 1955
            oscarPotential: 30,
            scandalRisk: 18,
            chemistry: 82
        },

        theodora_larkspur: {
            id: 'theodora_larkspur',
            name: 'Theodora Larkspur',
            gender: 'female',
            starPower: 96,
            weeklyRate: 7500,
            genres: ['comedy', 'romance', 'musical', 'drama'],
            availableFrom: 1950,
            availableTo: 1962, // Died 1962
            oscarPotential: 15,
            scandalRisk: 30,
            chemistry: 92
        },

        ursula_mayfield: {
            id: 'ursula_mayfield',
            name: 'Ursula Mayfield',
            gender: 'female',
            starPower: 90,
            weeklyRate: 7000,
            genres: ['drama', 'thriller', 'romance', 'comedy'],
            availableFrom: 1951,
            availableTo: 1956, // Retired to become Princess of Monaco
            oscarWinner: true, // The Country Girl (1954)
            oscarPotential: 28,
            scandalRisk: 8,
            chemistry: 88
        },

        verna_newhall: {
            id: 'verna_newhall',
            name: 'Verna Newhall',
            gender: 'female',
            starPower: 93,
            weeklyRate: 8000,
            genres: ['romance', 'comedy', 'drama', 'musical'],
            availableFrom: 1953,
            availableTo: 1976,
            oscarWinner: true, // Roman Holiday (1953)
            oscarPotential: 25,
            scandalRisk: 3,
            chemistry: 90
        },

        wilhelmina_orpington: {
            id: 'wilhelmina_orpington',
            name: 'Wilhelmina Orpington',
            gender: 'female',
            starPower: 95,
            weeklyRate: 10000,
            genres: ['drama', 'romance', 'melodrama'],
            availableFrom: 1950,
            availableTo: 1980,
            oscarWinner: true, // BUtterfield 8 (1960), Who's Afraid of Virginia Woolf? (1966)
            oscarPotential: 30,
            scandalRisk: 35,
            chemistry: 88
        },

        hollis_pallister: {
            id: 'hollis_pallister',
            name: 'Hollis Pallister',
            gender: 'male',
            starPower: 85,
            weeklyRate: 7000,
            genres: ['romance', 'comedy', 'drama', 'war'],
            availableFrom: 1950,
            availableTo: 1970,
            oscarPotential: 15,
            scandalRisk: 20,
            chemistry: 85
        },

        arlene_quintrell: {
            id: 'arlene_quintrell',
            name: 'Arlene Quintrell',
            gender: 'female',
            starPower: 82,
            weeklyRate: 6000,
            genres: ['drama', 'thriller', 'romance', 'noir'],
            availableFrom: 1954,
            availableTo: 1966,
            oscarPotential: 15,
            scandalRisk: 14,
            chemistry: 80
        },

        // ========================================================================
        // 1960s STARS - The New Wave and International Icons
        // ========================================================================

        ives_rosemont: {
            id: 'ives_rosemont',
            name: 'Ives Rosemont',
            gender: 'male',
            starPower: 94,
            weeklyRate: 15000,
            genres: ['drama', 'western', 'crime', 'comedy'],
            availableFrom: 1956,
            availableTo: 2002,
            oscarWinner: true, // The Color of Money (1986)
            oscarPotential: 30,
            scandalRisk: 6,
            chemistry: 90
        },

        jasper_summerfield: {
            id: 'jasper_summerfield',
            name: 'Jasper Summerfield',
            gender: 'male',
            starPower: 90,
            weeklyRate: 14000,
            genres: ['action', 'thriller', 'western', 'drama', 'war'],
            availableFrom: 1960,
            availableTo: 1980, // Died 1980
            oscarPotential: 15,
            scandalRisk: 18,
            chemistry: 78
        },

        kermit_thistlewood: {
            id: 'kermit_thistlewood',
            name: 'Kermit Thistlewood',
            gender: 'male',
            starPower: 88,
            weeklyRate: 12000,
            genres: ['drama', 'thriller', 'crime'],
            availableFrom: 1955,
            availableTo: 1977,
            oscarWinner: true, // Lilies of the Field (1963)
            oscarPotential: 25,
            scandalRisk: 5,
            chemistry: 82
        },

        lyle_uxbridge: {
            id: 'lyle_uxbridge',
            name: 'Lyle Uxbridge',
            gender: 'male',
            starPower: 92,
            weeklyRate: 15000,
            genres: ['action', 'thriller', 'adventure', 'drama'],
            availableFrom: 1962,
            availableTo: 2003,
            oscarWinner: true, // The Untouchables (1987)
            oscarPotential: 18,
            scandalRisk: 12,
            chemistry: 85
        },

        bettina_villiers: {
            id: 'bettina_villiers',
            name: 'Bettina Villiers',
            gender: 'female',
            starPower: 90,
            weeklyRate: 14000,
            genres: ['musical', 'comedy', 'drama', 'romance'],
            availableFrom: 1964,
            availableTo: 1982,
            oscarWinner: true, // Mary Poppins (1964)
            oscarPotential: 22,
            scandalRisk: 3,
            chemistry: 85
        },

        celeste_winterbourne: {
            id: 'celeste_winterbourne',
            name: 'Celeste Winterbourne',
            gender: 'female',
            starPower: 89,
            weeklyRate: 13000,
            genres: ['drama', 'comedy', 'romance'],
            availableFrom: 1957,
            availableTo: 1980,
            oscarWinner: true, // Two Women (1961) - first for non-English performance
            oscarPotential: 25,
            scandalRisk: 12,
            chemistry: 88
        },

        // ========================================================================
        // 1970s STARS - New Hollywood and the Director\'s Era
        // ========================================================================

        mordecai_ashcroft: {
            id: 'mordecai_ashcroft',
            name: 'Mordecai Ashcroft',
            gender: 'male',
            starPower: 96,
            weeklyRate: 30000,
            genres: ['crime', 'drama', 'thriller', 'comedy'],
            availableFrom: 1973,
            availableTo: 2010,
            oscarWinner: true, // The Godfather Part II (1974), Raging Bull (1980)
            oscarPotential: 35,
            scandalRisk: 8,
            chemistry: 85
        },

        newton_barrington: {
            id: 'newton_barrington',
            name: 'Newton Barrington',
            gender: 'male',
            starPower: 95,
            weeklyRate: 28000,
            genres: ['crime', 'drama', 'thriller'],
            availableFrom: 1972,
            availableTo: 2010,
            oscarWinner: true, // Scent of a Woman (1992)
            oscarPotential: 32,
            scandalRisk: 10,
            chemistry: 82
        },

        orville_caldwell: {
            id: 'orville_caldwell',
            name: 'Orville Caldwell',
            gender: 'male',
            starPower: 96,
            weeklyRate: 30000,
            genres: ['drama', 'thriller', 'comedy', 'horror', 'crime'],
            availableFrom: 1969,
            availableTo: 2006,
            oscarWinner: true, // One Flew Over the Cuckoo's Nest (1975), Terms of Endearment (1983), As Good as It Gets (1997)
            oscarPotential: 35,
            scandalRisk: 22,
            chemistry: 88
        },

        phineas_devereaux: {
            id: 'phineas_devereaux',
            name: 'Phineas Devereaux',
            gender: 'male',
            starPower: 90,
            weeklyRate: 25000,
            genres: ['drama', 'comedy', 'thriller'],
            availableFrom: 1967,
            availableTo: 2008,
            oscarWinner: true, // Kramer vs. Kramer (1979), Rain Man (1988)
            oscarPotential: 30,
            scandalRisk: 12,
            chemistry: 84
        },

        daphne_ellsworth: {
            id: 'daphne_ellsworth',
            name: 'Daphne Ellsworth',
            gender: 'female',
            starPower: 86,
            weeklyRate: 20000,
            genres: ['drama', 'crime', 'thriller', 'noir'],
            availableFrom: 1967,
            availableTo: 1987,
            oscarWinner: true, // Network (1976)
            oscarPotential: 28,
            scandalRisk: 16,
            chemistry: 82
        },

        eloise_fairweather: {
            id: 'eloise_fairweather',
            name: 'Eloise Fairweather',
            gender: 'female',
            starPower: 85,
            weeklyRate: 18000,
            genres: ['comedy', 'drama', 'romance'],
            availableFrom: 1972,
            availableTo: 2003,
            oscarWinner: true, // Annie Hall (1977)
            oscarPotential: 25,
            scandalRisk: 5,
            chemistry: 86
        },

        // ========================================================================
        // 1980s STARS - Blockbuster Era Icons
        // ========================================================================

        quincy_galloway: {
            id: 'quincy_galloway',
            name: 'Quincy Galloway',
            gender: 'male',
            starPower: 97,
            weeklyRate: 75000,
            genres: ['action', 'adventure', 'sci_fi', 'thriller', 'drama'],
            availableFrom: 1977,
            availableTo: 2010,
            oscarPotential: 15,
            scandalRisk: 6,
            chemistry: 85
        },

        fern_hartline: {
            id: 'fern_hartline',
            name: 'Fern Hartline',
            gender: 'female',
            starPower: 93,
            weeklyRate: 60000,
            genres: ['drama', 'comedy', 'romance', 'thriller'],
            availableFrom: 1978,
            availableTo: 2010,
            oscarWinner: true, // Kramer vs. Kramer (1979), Sophie's Choice (1982)
            oscarPotential: 40,
            scandalRisk: 2,
            chemistry: 88
        },

        roscoe_ingersoll: {
            id: 'roscoe_ingersoll',
            name: 'Roscoe Ingersoll',
            gender: 'male',
            starPower: 96,
            weeklyRate: 100000,
            genres: ['drama', 'comedy', 'war', 'romance', 'thriller'],
            availableFrom: 1984,
            availableTo: 2010,
            oscarWinner: true, // Philadelphia (1993), Forrest Gump (1994)
            oscarPotential: 30,
            scandalRisk: 1,
            chemistry: 90
        },

        greta_jessup: {
            id: 'greta_jessup',
            name: 'Greta Jessup',
            gender: 'female',
            starPower: 84,
            weeklyRate: 50000,
            genres: ['sci_fi', 'action', 'drama', 'comedy'],
            availableFrom: 1979,
            availableTo: 2010,
            oscarPotential: 20,
            scandalRisk: 3,
            chemistry: 80
        },

        sylvan_kingsford: {
            id: 'sylvan_kingsford',
            name: 'Sylvan Kingsford',
            gender: 'male',
            starPower: 93,
            weeklyRate: 80000,
            genres: ['comedy', 'action', 'crime', 'animated'],
            availableFrom: 1982,
            availableTo: 2010,
            oscarPotential: 12,
            scandalRisk: 18,
            chemistry: 82
        },

        thaddeus_lockridge: {
            id: 'thaddeus_lockridge',
            name: 'Thaddeus Lockridge',
            gender: 'male',
            starPower: 87,
            weeklyRate: 55000,
            genres: ['drama', 'thriller', 'crime', 'romance'],
            availableFrom: 1979,
            availableTo: 2010,
            oscarWinner: true, // Wall Street (1987)
            oscarPotential: 22,
            scandalRisk: 15,
            chemistry: 83
        },

        // ========================================================================
        // 1990s STARS - Indie Revolution and Global Stardom
        // ========================================================================

        ulysses_marlowe: {
            id: 'ulysses_marlowe',
            name: 'Ulysses Marlowe',
            gender: 'male',
            starPower: 95,
            weeklyRate: 120000,
            genres: ['drama', 'thriller', 'crime', 'action', 'war'],
            availableFrom: 1989,
            availableTo: 2010,
            oscarWinner: true, // Glory (1989), Training Day (2001)
            oscarPotential: 32,
            scandalRisk: 3,
            chemistry: 88
        },

        vivian_norwood: {
            id: 'vivian_norwood',
            name: 'Vivian Norwood',
            gender: 'female',
            starPower: 94,
            weeklyRate: 150000,
            genres: ['romance', 'comedy', 'drama', 'thriller'],
            availableFrom: 1988,
            availableTo: 2010,
            oscarWinner: true, // Erin Brockovich (2000)
            oscarPotential: 22,
            scandalRisk: 14,
            chemistry: 92
        },

        virgil_ogilvie: {
            id: 'virgil_ogilvie',
            name: 'Virgil Ogilvie',
            gender: 'male',
            starPower: 94,
            weeklyRate: 150000,
            genres: ['drama', 'crime', 'thriller', 'action', 'comedy'],
            availableFrom: 1991,
            availableTo: 2010,
            oscarPotential: 25,
            scandalRisk: 18,
            chemistry: 88
        },

        wendell_prescott: {
            id: 'wendell_prescott',
            name: 'Wendell Prescott',
            gender: 'male',
            starPower: 90,
            weeklyRate: 100000,
            genres: ['action', 'crime', 'thriller', 'drama', 'sci_fi'],
            availableFrom: 1991,
            availableTo: 2010,
            oscarPotential: 20,
            scandalRisk: 6,
            chemistry: 85
        },

        dorothea_quimby: {
            id: 'dorothea_quimby',
            name: 'Dorothea Quimby',
            gender: 'female',
            starPower: 88,
            weeklyRate: 90000,
            genres: ['thriller', 'drama', 'crime'],
            availableFrom: 1988,
            availableTo: 2010,
            oscarWinner: true, // The Accused (1988), Silence of the Lambs (1991)
            oscarPotential: 30,
            scandalRisk: 5,
            chemistry: 80
        },

        alonzo_redmond: {
            id: 'alonzo_redmond',
            name: 'Alonzo Redmond',
            gender: 'male',
            starPower: 95,
            weeklyRate: 200000,
            genres: ['action', 'comedy', 'sci_fi', 'drama'],
            availableFrom: 1993,
            availableTo: 2010,
            oscarPotential: 20,
            scandalRisk: 8,
            chemistry: 88
        },

        // ========================================================================
        // 2000s STARS - Global Franchise Era
        // ========================================================================

        bertram_sinclair: {
            id: 'bertram_sinclair',
            name: 'Bertram Sinclair',
            gender: 'male',
            starPower: 97,
            weeklyRate: 300000,
            genres: ['drama', 'thriller', 'crime', 'adventure', 'sci_fi'],
            availableFrom: 1993,
            availableTo: 2010,
            oscarPotential: 35,
            scandalRisk: 10,
            chemistry: 85
        },

        cyrus_thornbury: {
            id: 'cyrus_thornbury',
            name: 'Cyrus Thornbury',
            gender: 'male',
            starPower: 91,
            weeklyRate: 200000,
            genres: ['drama', 'thriller', 'crime', 'comedy'],
            availableFrom: 1996,
            availableTo: 2010,
            oscarWinner: true, // Syriana (2005)
            oscarPotential: 25,
            scandalRisk: 8,
            chemistry: 90
        },

        evelyn_underhill: {
            id: 'evelyn_underhill',
            name: 'Evelyn Underhill',
            gender: 'female',
            starPower: 90,
            weeklyRate: 150000,
            genres: ['drama', 'fantasy', 'thriller', 'romance'],
            availableFrom: 1998,
            availableTo: 2010,
            oscarWinner: true, // The Aviator (2004)
            oscarPotential: 35,
            scandalRisk: 3,
            chemistry: 85
        },

        constance_vandermeer: {
            id: 'constance_vandermeer',
            name: 'Constance Vandermeer',
            gender: 'female',
            starPower: 93,
            weeklyRate: 200000,
            genres: ['action', 'drama', 'thriller', 'adventure'],
            availableFrom: 1999,
            availableTo: 2010,
            oscarWinner: true, // Girl, Interrupted (1999)
            oscarPotential: 22,
            scandalRisk: 20,
            chemistry: 85
        },

        dexter_whitfield: {
            id: 'dexter_whitfield',
            name: 'Dexter Whitfield',
            gender: 'male',
            starPower: 95,
            weeklyRate: 250000,
            genres: ['adventure', 'fantasy', 'drama', 'comedy', 'horror'],
            availableFrom: 1990,
            availableTo: 2010,
            oscarPotential: 25,
            scandalRisk: 15,
            chemistry: 82
        }
    };

    const DIRECTORS = {

        // ========================================================================
        // MASTER DIRECTORS (Talent: 90-99) - The Legends
        // ========================================================================

        ezra_yardley: {
            id: 'ezra_yardley',
            name: 'Ezra Yardley',
            talent: 95,
            weeklyRate: 5000,
            genres: ['comedy', 'drama', 'romance'],
            availableFrom: 1933,
            availableTo: 1949,
            draftRisk: true, // Made war documentaries 1942-1945
            oscarWinner: true, // It Happened One Night (1934), Mr. Deeds (1936), You Can't Take It With You (1938)
            oscarPotential: 35,
            scandalRisk: 5
        },

        fletcher_ashford: {
            id: 'fletcher_ashford',
            name: 'Fletcher Ashford',
            talent: 97,
            weeklyRate: 5500,
            genres: ['western', 'drama', 'war'],
            availableFrom: 1933,
            availableTo: 1966, // 7 Women (1966) was final film
            draftRisk: true, // Made war documentaries 1941-1945
            oscarWinner: true, // The Informer (1935), Grapes of Wrath (1940), How Green Was My Valley (1941)
            oscarPotential: 38,
            scandalRisk: 8
        },

        gideon_blackwood: {
            id: 'gideon_blackwood',
            name: 'Gideon Blackwood',
            talent: 94,
            weeklyRate: 4800,
            genres: ['comedy', 'western', 'noir', 'adventure', 'crime'],
            availableFrom: 1933,
            availableTo: 1970, // Rio Lobo (1970) was final film
            oscarPotential: 18,
            scandalRisk: 6
        },

        horace_carmichael: {
            id: 'horace_carmichael',
            name: 'Horace Carmichael',
            talent: 99,
            weeklyRate: 6500,
            genres: ['thriller', 'noir', 'suspense', 'crime'],
            availableFrom: 1940, // Came to Hollywood in 1939
            availableTo: 1976, // Family Plot (1976) was final film
            oscarPotential: 25, // Never won competitive Oscar!
            scandalRisk: 8,
            budgetRisk: false
        },

        ignatius_draper: {
            id: 'ignatius_draper',
            name: 'Ignatius Draper',
            talent: 96,
            weeklyRate: 5200,
            genres: ['noir', 'comedy', 'drama', 'satire'],
            availableFrom: 1942, // Directorial debut
            availableTo: 1978, // Fedora (1978) was last notable film
            oscarWinner: true, // The Lost Weekend (1945)
            oscarPotential: 36,
            scandalRisk: 10
        },

        jules_everhart: {
            id: 'jules_everhart',
            name: 'Jules Everhart',
            talent: 94,
            weeklyRate: 5000,
            genres: ['drama', 'romance', 'war', 'western'],
            availableFrom: 1933,
            availableTo: 1949,
            draftRisk: true, // Made war documentaries 1942-1945
            oscarWinner: true, // Mrs. Miniver (1942), The Best Years of Our Lives (1946)
            oscarPotential: 35,
            scandalRisk: 6
        },

        kingsley_fontelle: {
            id: 'kingsley_fontelle',
            name: 'Kingsley Fontelle',
            talent: 91,
            weeklyRate: 4500,
            genres: ['comedy', 'drama', 'romance', 'melodrama'],
            availableFrom: 1933,
            availableTo: 1949,
            oscarPotential: 22,
            scandalRisk: 12
        },

        lemuel_granger: {
            id: 'lemuel_granger',
            name: 'Lemuel Granger',
            talent: 90,
            weeklyRate: 4400,
            genres: ['adventure', 'drama', 'romance', 'epic'],
            availableFrom: 1933,
            availableTo: 1949,
            oscarWinner: true, // Gone with the Wind (1939)
            oscarPotential: 28,
            scandalRisk: 10
        },

        // ========================================================================
        // A-LIST DIRECTORS (Talent: 80-89) - The Established Masters
        // ========================================================================

        vincent_halloway: {
            id: 'vincent_halloway',
            name: 'Vincent Halloway',
            talent: 98, // Genius but difficult
            weeklyRate: 6000,
            genres: ['drama', 'noir', 'thriller'],
            availableFrom: 1941, // Citizen Kane
            availableTo: 1949,
            oscarWinner: true, // Citizen Kane screenplay (1941)
            oscarPotential: 30,
            scandalRisk: 20,
            budgetRisk: true, // Often over budget and over schedule
        },

        harold_ives: {
            id: 'harold_ives',
            name: 'Harold Ives',
            talent: 91,
            weeklyRate: 4600,
            genres: ['comedy', 'satire', 'screwball'],
            availableFrom: 1940,
            availableTo: 1949,
            oscarWinner: true, // The Great McGinty screenplay (1940)
            oscarPotential: 24,
            scandalRisk: 14
        },

        raymond_jennings: {
            id: 'raymond_jennings',
            name: 'Raymond Jennings',
            talent: 92,
            weeklyRate: 4700,
            genres: ['noir', 'drama', 'adventure', 'war'],
            availableFrom: 1941,
            availableTo: 1949,
            draftRisk: true, // Made war documentaries 1942-1945
            oscarWinner: true, // The Treasure of the Sierra Madre (1948)
            oscarPotential: 32,
            scandalRisk: 18
        },

        walter_kessler: {
            id: 'walter_kessler',
            name: 'Walter Kessler',
            talent: 88,
            weeklyRate: 4000,
            genres: ['drama', 'adventure', 'war', 'musical', 'romance'],
            availableFrom: 1933,
            availableTo: 1949,
            oscarWinner: true, // Casablanca (1943)
            oscarPotential: 26,
            scandalRisk: 8
        },

        eugene_lindqvist: {
            id: 'eugene_lindqvist',
            name: 'Eugene Lindqvist',
            talent: 93,
            weeklyRate: 4800,
            genres: ['comedy', 'romance', 'musical'],
            availableFrom: 1933,
            availableTo: 1947, // Died 1947
            oscarPotential: 22,
            scandalRisk: 6
        },

        chester_merriweather: {
            id: 'chester_merriweather',
            name: 'Chester Merriweather',
            talent: 90,
            weeklyRate: 4400,
            genres: ['drama', 'war', 'western', 'epic'],
            availableFrom: 1933,
            availableTo: 1949,
            oscarPotential: 24,
            scandalRisk: 10
        },

        howard_northgate: {
            id: 'howard_northgate',
            name: 'Howard Northgate',
            talent: 89,
            weeklyRate: 4200,
            genres: ['comedy', 'drama', 'romance'],
            availableFrom: 1933,
            availableTo: 1949,
            oscarWinner: true, // The Awful Truth (1937), Going My Way (1944)
            oscarPotential: 30,
            scandalRisk: 8
        },

        franklin_oakhurst: {
            id: 'franklin_oakhurst',
            name: 'Franklin Oakhurst',
            talent: 86,
            weeklyRate: 3800,
            genres: ['western', 'adventure', 'war', 'crime'],
            availableFrom: 1933,
            availableTo: 1949,
            oscarPotential: 16,
            scandalRisk: 12
        },

        leonard_pemberton: {
            id: 'leonard_pemberton',
            name: 'Leonard Pemberton',
            talent: 87,
            weeklyRate: 3900,
            genres: ['musical', 'drama', 'romance', 'horror'],
            availableFrom: 1933,
            availableTo: 1949,
            oscarPotential: 18,
            scandalRisk: 7
        },

        martin_quill: {
            id: 'martin_quill',
            name: 'Martin Quill',
            talent: 84,
            weeklyRate: 3600,
            genres: ['drama', 'romance', 'melodrama'],
            availableFrom: 1933,
            availableTo: 1949,
            oscarPotential: 20,
            scandalRisk: 5
        },

        russell_rutledge: {
            id: 'russell_rutledge',
            name: 'Birchall Rutledge',
            talent: 88,
            weeklyRate: 4100,
            genres: ['comedy', 'drama', 'romance', 'western'],
            availableFrom: 1933,
            availableTo: 1949,
            draftRisk: true, // War photographer 1943-1945
            oscarPotential: 26,
            scandalRisk: 6
        },

        theodore_sterling: {
            id: 'theodore_sterling',
            name: 'Theodore Sterling',
            talent: 83,
            weeklyRate: 3500,
            genres: ['drama', 'crime', 'musical', 'biography'],
            availableFrom: 1933,
            availableTo: 1949,
            oscarPotential: 18,
            scandalRisk: 7
        },

        // ========================================================================
        // B-LIST DIRECTORS (Talent: 70-79) - The Skilled Craftsmen
        // ========================================================================

        bernard_trelawney: {
            id: 'bernard_trelawney',
            name: 'Bernard Trelawney',
            talent: 82,
            weeklyRate: 3200,
            genres: ['noir', 'horror', 'thriller', 'western'],
            availableFrom: 1939,
            availableTo: 1949,
            oscarPotential: 12,
            scandalRisk: 5
        },

        stanley_upshaw: {
            id: 'stanley_upshaw',
            name: 'Stanley Upshaw',
            talent: 78,
            weeklyRate: 2800,
            genres: ['noir', 'drama', 'thriller', 'war'],
            availableFrom: 1939,
            availableTo: 1949,
            huacRisk: true, // One of the Hollywood Ten - blacklisted!
            oscarPotential: 14,
            scandalRisk: 16
        },

        roland_valentine: {
            id: 'roland_valentine',
            name: 'Roland Valentine',
            talent: 84,
            weeklyRate: 3400,
            genres: ['noir', 'thriller', 'crime', 'horror'],
            availableFrom: 1940,
            availableTo: 1949,
            oscarPotential: 16,
            scandalRisk: 8
        },

        everett_westbrook: {
            id: 'everett_westbrook',
            name: 'Everett Westbrook',
            talent: 79,
            weeklyRate: 1800,
            genres: ['noir', 'horror', 'melodrama', 'poverty row'],
            availableFrom: 1933,
            availableTo: 1949,
            oscarPotential: 4,
            scandalRisk: 12
        },

        milton_youngblood: {
            id: 'milton_youngblood',
            name: 'Milton Youngblood',
            talent: 80,
            weeklyRate: 2600,
            genres: ['noir', 'western', 'thriller', 'crime'],
            availableFrom: 1942,
            availableTo: 1949,
            oscarPotential: 14,
            scandalRisk: 6
        },

        lawrence_abernathy: {
            id: 'lawrence_abernathy',
            name: 'Lawrence Abernathy',
            talent: 81,
            weeklyRate: 2900,
            genres: ['noir', 'crime', 'drama', 'thriller'],
            availableFrom: 1942,
            availableTo: 1949,
            huacRisk: true, // Would be blacklisted in 1950
            oscarPotential: 16,
            scandalRisk: 14
        },

        hugh_bellweather: {
            id: 'hugh_bellweather',
            name: 'Hugh Bellweather',
            talent: 77,
            weeklyRate: 2200,
            genres: ['noir', 'western', 'crime', 'B-movies'],
            availableFrom: 1937,
            availableTo: 1949,
            oscarPotential: 8,
            scandalRisk: 7
        },

        cornelius_crowninshield: {
            id: 'cornelius_crowninshield',
            name: 'Cornelius Crowninshield',
            talent: 76,
            weeklyRate: 2400,
            genres: ['western', 'noir', 'adventure', 'war'],
            availableFrom: 1944,
            availableTo: 1949,
            oscarPotential: 10,
            scandalRisk: 10
        },

        preston_dunmore: {
            id: 'preston_dunmore',
            name: 'Preston Dunmore',
            talent: 79,
            weeklyRate: 2500,
            genres: ['noir', 'horror', 'drama', 'thriller'],
            availableFrom: 1944,
            availableTo: 1949,
            oscarPotential: 18,
            scandalRisk: 5
        },

        emmett_eastgate: {
            id: 'emmett_eastgate',
            name: 'Emmett Eastgate',
            talent: 78,
            weeklyRate: 2700,
            genres: ['western', 'noir', 'adventure', 'crime'],
            availableFrom: 1933,
            availableTo: 1949,
            oscarPotential: 12,
            scandalRisk: 9
        },

        // ========================================================================
        // CONTRACT DIRECTORS (Talent: 55-69) - The Reliable Workhorses
        // ========================================================================

        gilbert_farnsworth: {
            id: 'gilbert_farnsworth',
            name: 'Gilbert Farnsworth',
            talent: 68,
            weeklyRate: 1600,
            genres: ['thriller', 'crime', 'horror', 'B-movies'],
            availableFrom: 1943,
            availableTo: 1949,
            oscarPotential: 3,
            scandalRisk: 8
        },

        clifford_hollingsworth: {
            id: 'clifford_hollingsworth',
            name: 'Clifford Hollingsworth',
            talent: 72,
            weeklyRate: 1900,
            genres: ['mystery', 'horror', 'thriller', 'crime'],
            availableFrom: 1933,
            availableTo: 1946, // Died 1946
            oscarPotential: 6,
            scandalRisk: 5
        },

        vernon_ironwood: {
            id: 'vernon_ironwood',
            name: 'Vernon Ironwood',
            gender: 'male',
            talent: 65,
            weeklyRate: 1400,
            genres: ['western', 'crime', 'horror', 'B-movies'],
            availableFrom: 1933,
            availableTo: 1949,
            oscarPotential: 2,
            scandalRisk: 6
        },

        wallace_jasperson: {
            id: 'wallace_jasperson',
            name: 'Wallace Jasperson',
            talent: 67,
            weeklyRate: 1500,
            genres: ['western', 'crime', 'serial', 'B-movies'],
            availableFrom: 1933,
            availableTo: 1949,
            oscarPotential: 3,
            scandalRisk: 4
        },

        edmund_kirkwood: {
            id: 'edmund_kirkwood',
            name: 'Edmund Kirkwood',
            talent: 64,
            weeklyRate: 1300,
            genres: ['comedy', 'drama', 'western', 'poverty row'],
            availableFrom: 1933,
            availableTo: 1949,
            oscarPotential: 2,
            scandalRisk: 5
        },

        reuben_loxley: {
            id: 'reuben_loxley',
            name: 'Reuben Loxley',
            talent: 62,
            weeklyRate: 1200,
            genres: ['western', 'crime', 'horror', 'poverty row'],
            availableFrom: 1933,
            availableTo: 1949,
            oscarPotential: 1,
            scandalRisk: 6
        },

        // ========================================================================
        // 1950s DIRECTORS - International Masters and Epic Storytellers
        // ========================================================================

        silas_montrose: {
            id: 'silas_montrose',
            name: 'Silas Montrose',
            talent: 98,
            weeklyRate: 6000,
            genres: ['drama', 'adventure', 'war', 'thriller'],
            availableFrom: 1950,
            availableTo: 1985,
            oscarPotential: 30,
            scandalRisk: 3
        },

        amos_nightingale: {
            id: 'amos_nightingale',
            name: 'Amos Nightingale',
            talent: 96,
            weeklyRate: 8000,
            genres: ['drama', 'war', 'adventure', 'romance'],
            availableFrom: 1946,
            availableTo: 1984,
            oscarWinner: true, // Bridge on the River Kwai (1957), Lawrence of Arabia (1962)
            oscarPotential: 38,
            scandalRisk: 5
        },

        clyde_ormsby: {
            id: 'clyde_ormsby',
            name: 'Clyde Ormsby',
            talent: 94,
            weeklyRate: 7000,
            genres: ['drama', 'romance'],
            availableFrom: 1947,
            availableTo: 1969,
            oscarWinner: true, // Gentleman's Agreement (1947), On the Waterfront (1954)
            oscarPotential: 35,
            scandalRisk: 20
        },

        // ========================================================================
        // 1960s DIRECTORS - Auteurs and Genre Revolutionaries
        // ========================================================================

        rudolph_pinkerton: {
            id: 'rudolph_pinkerton',
            name: 'Rudolph Pinkerton',
            talent: 99,
            weeklyRate: 15000,
            genres: ['sci_fi', 'war', 'horror', 'drama', 'thriller', 'crime'],
            availableFrom: 1956,
            availableTo: 1999,
            oscarPotential: 28, // Criminally under-awarded
            scandalRisk: 8
        },

        conrad_quarles: {
            id: 'conrad_quarles',
            name: 'Conrad Quarles',
            talent: 93,
            weeklyRate: 12000,
            genres: ['thriller', 'horror', 'noir', 'drama', 'crime'],
            availableFrom: 1962,
            availableTo: 2002,
            oscarWinner: true, // The Pianist (2002)
            oscarPotential: 30,
            scandalRisk: 35
        },

        emil_silverton: {
            id: 'emil_silverton',
            name: 'Emil Silverton',
            talent: 94,
            weeklyRate: 10000,
            genres: ['western', 'crime', 'drama'],
            availableFrom: 1964,
            availableTo: 1984,
            oscarPotential: 20,
            scandalRisk: 4
        },

        // ========================================================================
        // 1970s DIRECTORS - New Hollywood Mavericks
        // ========================================================================

        casper_tanwood: {
            id: 'casper_tanwood',
            name: 'Casper Tanwood',
            talent: 97,
            weeklyRate: 25000,
            genres: ['crime', 'drama', 'war', 'thriller'],
            availableFrom: 1969,
            availableTo: 1997,
            oscarWinner: true, // The Godfather (1972), The Godfather Part II (1974), Apocalypse Now (1979)
            oscarPotential: 38,
            scandalRisk: 15
        },

        ferdinand_umberside: {
            id: 'ferdinand_umberside',
            name: 'Ferdinand Umberside',
            talent: 98,
            weeklyRate: 30000,
            genres: ['crime', 'drama', 'thriller', 'comedy'],
            availableFrom: 1973,
            availableTo: 2010,
            oscarWinner: true, // The Departed (2006)
            oscarPotential: 36,
            scandalRisk: 6
        },

        percival_vance: {
            id: 'percival_vance',
            name: 'Percival Vance',
            talent: 90,
            weeklyRate: 25000,
            genres: ['sci_fi', 'action', 'war', 'drama', 'thriller'],
            availableFrom: 1977,
            availableTo: 2010,
            oscarPotential: 22,
            scandalRisk: 4
        },

        barnaby_wexford: {
            id: 'barnaby_wexford',
            name: 'Barnaby Wexford',
            talent: 88,
            weeklyRate: 20000,
            genres: ['sci_fi', 'adventure', 'fantasy', 'action'],
            availableFrom: 1971,
            availableTo: 2005,
            oscarPotential: 18,
            scandalRisk: 3
        },

        ellis_yorke: {
            id: 'ellis_yorke',
            name: 'Ellis Yorke',
            talent: 92,
            weeklyRate: 15000,
            genres: ['comedy', 'drama', 'romance'],
            availableFrom: 1969,
            availableTo: 2010,
            oscarWinner: true, // Annie Hall (1977), Hannah and Her Sisters (1986)
            oscarPotential: 30,
            scandalRisk: 25
        },

        // ========================================================================
        // 1980s DIRECTORS - Blockbuster Masters
        // ========================================================================

        foster_zeller: {
            id: 'foster_zeller',
            name: 'Foster Zeller',
            talent: 98,
            weeklyRate: 100000,
            genres: ['adventure', 'sci_fi', 'war', 'drama', 'thriller', 'action'],
            availableFrom: 1975,
            availableTo: 2010,
            oscarWinner: true, // Schindler's List (1993), Saving Private Ryan (1998)
            oscarPotential: 38,
            scandalRisk: 2
        },

        grover_applewhite: {
            id: 'grover_applewhite',
            name: 'Grover Applewhite',
            talent: 92,
            weeklyRate: 80000,
            genres: ['sci_fi', 'action', 'thriller', 'adventure'],
            availableFrom: 1984,
            availableTo: 2010,
            oscarWinner: true, // Titanic (1997)
            oscarPotential: 25,
            scandalRisk: 10
        },

        hollis_birchall: {
            id: 'hollis_birchall',
            name: 'Hollis Birchall',
            talent: 87,
            weeklyRate: 50000,
            genres: ['fantasy', 'horror', 'comedy', 'drama', 'animated'],
            availableFrom: 1985,
            availableTo: 2010,
            oscarPotential: 15,
            scandalRisk: 5
        },

        // ========================================================================
        // 1990s DIRECTORS - Independent Voices
        // ========================================================================

        ives_dellamore: {
            id: 'ives_dellamore',
            name: 'Ives Dellamore',
            talent: 94,
            weeklyRate: 60000,
            genres: ['crime', 'thriller', 'western', 'drama', 'action'],
            availableFrom: 1992,
            availableTo: 2010,
            oscarWinner: true, // Screenplay Oscars
            oscarPotential: 30,
            scandalRisk: 15
        },

        jasper_eversleigh: {
            id: 'jasper_eversleigh',
            name: 'Jasper Eversleigh',
            talent: 93,
            weeklyRate: 55000,
            genres: ['thriller', 'crime', 'drama'],
            availableFrom: 1992,
            availableTo: 2010,
            oscarPotential: 28,
            scandalRisk: 6
        },

        coen_brothers: {
            id: 'coen_brothers',
            name: 'The Calloway Brothers',
            talent: 95,
            weeklyRate: 50000,
            genres: ['crime', 'comedy', 'thriller', 'drama', 'western', 'noir'],
            availableFrom: 1984,
            availableTo: 2010,
            oscarWinner: true, // Fargo (1996), No Country for Old Men (2007)
            oscarPotential: 32,
            scandalRisk: 3
        },

        // ========================================================================
        // 2000s DIRECTORS - Franchise and Prestige Innovators
        // ========================================================================

        kermit_fairmont: {
            id: 'kermit_fairmont',
            name: 'Kermit Fairmont',
            talent: 94,
            weeklyRate: 100000,
            genres: ['thriller', 'sci_fi', 'action', 'drama', 'crime'],
            availableFrom: 2000,
            availableTo: 2010,
            oscarPotential: 28,
            scandalRisk: 2
        },

        lyle_goldenberg: {
            id: 'lyle_goldenberg',
            name: 'Lyle Goldenberg',
            talent: 92,
            weeklyRate: 80000,
            genres: ['fantasy', 'adventure', 'drama', 'horror'],
            availableFrom: 1994,
            availableTo: 2010,
            oscarWinner: true, // The Lord of the Rings: The Return of the King (2003)
            oscarPotential: 30,
            scandalRisk: 3
        },

        marjorie_harrington: {
            id: 'marjorie_harrington',
            name: 'Marjorie Harrington',
            talent: 89,
            weeklyRate: 50000,
            genres: ['action', 'war', 'thriller', 'drama'],
            availableFrom: 1987,
            availableTo: 2010,
            oscarWinner: true, // The Hurt Locker (2009)
            oscarPotential: 28,
            scandalRisk: 3
        },

        mordecai_islington: {
            id: 'mordecai_islington',
            name: 'Mordecai Islington',
            talent: 92,
            weeklyRate: 55000,
            genres: ['drama', 'action', 'romance', 'western'],
            availableFrom: 1993,
            availableTo: 2010,
            oscarWinner: true, // Brokeback Mountain (2005)
            oscarPotential: 30,
            scandalRisk: 2
        }
    };

    function onBooks(talent, year, gameState) {
        let debut = talent.availableFrom;
        if (gameState.runSeed && window.GameRNG && (talent.starPower || talent.talent) < 88) {
            debut += window.GameRNG.intInRange(gameState.runSeed, 'debut:' + talent.name, -2, 2);
        }
        if (year < debut || year > talent.availableTo) return false;
        if (talent.draftRisk && (gameState.warActive || gameState.wartime) && year >= 1942 && year <= 1945) return false;
        return !(talent.huacRisk && gameState.blacklistActive);
    }

    /**
     * Get available actors for a given year
     */
    function getAvailableActors(year, gameState = {}) {
        return Object.values(ACTORS).filter(t => onBooks(t, year, gameState));
    }

    function getAvailableDirectors(year, gameState = {}) {
        return Object.values(DIRECTORS).filter(t => onBooks(t, year, gameState));
    }

    // An id can come from a save, so nothing inherited from Object.prototype counts.
    function getActorById(id) {
        return Object.hasOwn(ACTORS, id) ? ACTORS[id] : null;
    }

    function getDirectorById(id) {
        return Object.hasOwn(DIRECTORS, id) ? DIRECTORS[id] : null;
    }

    // Public API
    return {
        ACTORS,
        DIRECTORS,
        getAvailableActors,
        getAvailableDirectors,
        getActorById,
        getDirectorById
   };
})();
