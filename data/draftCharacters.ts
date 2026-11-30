export type DraftCharacter = {
    id: string;
    name: string;
    anime: string;
    imageUrl?: string;
    imageUrls?: string[];

    stats: {
        leadership: number;
        power: number;
        utility: number;
        speed: number;
        iq: number;
        defense: number;
    };
    rarity?: DraftRarity;

    dynamicDuos?: DynamicDuoLink[];
};

export type DraftRarity = {
    type: "Ultra";
    position: DraftPosition;
};

export type CharacterStat = keyof DraftCharacter["stats"];

export type DraftPosition =
    | "Captain"
    | "Vice Captain"
    | "Support"
    | "Scout"
    | "Strategist"
    | "Assassin"
    | "Ace"
    | "Vanguard";

export const powerPositions: PowerPosition[] = [
    "Juggernaut",
    "Guardian",
    "Battle Genius",
    "Wildcard",
    "Specialist",
    "Prodigy",
    "Apex",
    "One Man Army",
    "Decoy",
];

export type WeightedPowerPosition =
    | "Juggernaut"
    | "Guardian"
    | "Battle Genius";

export type FormulaPowerPosition =
    | "Wildcard"
    | "Specialist"
    | "Prodigy"
    | "Apex"
    | "One Man Army"
    | "Decoy";

export type PowerPosition =
    | WeightedPowerPosition
    | FormulaPowerPosition;

export type AnyDraftPosition =
    | DraftPosition
    | PowerPosition;

export type DynamicDuoTier =
    | "Linked"
    | "Iconic"
    | "Dynamic";

export type DynamicDuoLink = {
    partnerId: string;
    tier: DynamicDuoTier;

    revealImageUrl: string;
};

export const dynamicDuoTierBonuses:
    Record<DynamicDuoTier, number> = {
    Linked: 3,
    Iconic: 4,
    Dynamic: 5,
};

export const draftCharacters: DraftCharacter[] = [
    // Naruto
    {
        id: "naruto-uzumaki",
        name: "Naruto Uzumaki",
        anime: "Naruto",
        imageUrl: "/draft/naruto/naruto.png",
        stats: {
            leadership: 92,
            power: 98,
            utility: 90,
            speed: 90,
            iq: 70,
            defense: 90,
        },
        dynamicDuos: [
            {
                partnerId: "sasuke-uchiha",
                tier: "Dynamic",
                revealImageUrl: "/draft/dynamic-duos/naruto_sasuke.png",
            },
        ],
    },
    {
        id: "sasuke-uchiha",
        name: "Sasuke Uchiha",
        anime: "Naruto",
        imageUrl: "/draft/naruto/sasuke.png",
        stats: {
            leadership: 65,
            power: 95,
            utility: 82,
            speed: 96,
            iq: 82,
            defense: 82,
        },
    },
    {
        id: "kakashi-hatake",
        name: "Kakashi Hatake",
        anime: "Naruto",
        imageUrl: "/draft/naruto/kakashi.png",
        stats: {
            leadership: 94,
            power: 90,
            utility: 95,
            speed: 88,
            iq: 93,
            defense: 79,
        },
        dynamicDuos: [
            {
                partnerId: "might-guy",
                tier: "Linked",
                revealImageUrl: "/draft/dynamic-duos/kakashi_mightguy.jpg",
            },
        ],
    },
    {
        id: "itachi-uchiha",
        name: "Itachi Uchiha",
        anime: "Naruto",
        imageUrl: "/draft/naruto/itachi.png",
        stats: {
            leadership: 75,
            power: 93,
            utility: 92,
            speed: 90,
            iq: 98,
            defense: 74,
        },
    },
    {
        id: "minato-namikaze",
        name: "Minato Namikaze",
        anime: "Naruto",
        imageUrl: "/draft/naruto/minato.png",
        stats: {
            leadership: 94,
            power: 95,
            utility: 93,
            speed: 99,
            iq: 94,
            defense: 80,
        },
        rarity: {
            type: "Ultra",
            position: "Scout",
        },
    },
    {
        id: "jiraiya",
        name: "Jiraiya",
        anime: "Naruto",
        imageUrl: "/draft/naruto/jiraiya.png",
        stats: {
            leadership: 89,
            power: 93,
            utility: 95,
            speed: 81,
            iq: 90,
            defense: 85,
        },
    },
    {
        id: "tsunade",
        name: "Tsunade",
        anime: "Naruto",
        imageUrl: "/draft/naruto/tsunade.png",
        stats: {
            leadership: 89,
            power: 89,
            utility: 99,
            speed: 74,
            iq: 84,
            defense: 93,
        },
        rarity: {
            type: "Ultra",
            position: "Support",
        },
    },
    {
        id: "shikamaru-nara",
        name: "Shikamaru Nara",
        anime: "Naruto",
        imageUrl: "/draft/naruto/shikamaru.png",
        stats: {
            leadership: 78,
            power: 42,
            utility: 82,
            speed: 50,
            iq: 99,
            defense: 46,
        },
    },
    {
        id: "gaara",
        name: "Gaara",
        anime: "Naruto",
        imageUrl: "/draft/naruto/gaara.png",
        stats: {
            leadership: 84,
            power: 84,
            utility: 72,
            speed: 50,
            iq: 74,
            defense: 96,
        },
    },
    {
        id: "rock-lee",
        name: "Rock Lee",
        anime: "Naruto",
        imageUrl: "/draft/naruto/rocklee.png",
        stats: {
            leadership: 70,
            power: 82,
            utility: 18,
            speed: 87,
            iq: 42,
            defense: 76,
        },
        dynamicDuos: [
            {
                partnerId: "might-guy",
                tier: "Iconic",
                revealImageUrl: "/draft/dynamic-duos/rocklee_mightguy.avif",
            },
        ],
    },
    {
        id: "neji-hyuga",
        name: "Neji Hyuga",
        anime: "Naruto",
        imageUrl: "/draft/naruto/neji.png",
        stats: {
            leadership: 74,
            power: 78,
            utility: 76,
            speed: 78,
            iq: 82,
            defense: 74,
        },
    },
    {
        id: "might-guy",
        name: "Might Guy",
        anime: "Naruto",
        imageUrl: "/draft/naruto/guy.png",
        stats: {
            leadership: 84,
            power: 88,
            utility: 32,
            speed: 88,
            iq: 56,
            defense: 82,
        },
    },
    {
        id: "obito-uchiha",
        name: "Obito Uchiha",
        anime: "Naruto",
        imageUrl: "/draft/naruto/obito.png",
        stats: {
            leadership: 74,
            power: 93,
            utility: 93,
            speed: 85,
            iq: 95,
            defense: 86,
        },
    },
    {
        id: "madara-uchiha",
        name: "Madara Uchiha",
        anime: "Naruto",
        imageUrl: "/draft/naruto/madara.png",
        stats: {
            leadership: 92,
            power: 96,
            utility: 86,
            speed: 85,
            iq: 95,
            defense: 95,
        },
        dynamicDuos: [
            {
                partnerId: "obito-uchiha",
                tier: "Linked",
                revealImageUrl: "/draft/dynamic-duos/madara_obito.jpg",
            },
        ],
    },
    {
        id: "pain",
        name: "Pain",
        anime: "Naruto",
        imageUrl: "/draft/naruto/pain.png",
        stats: {
            leadership: 94,
            power: 92,
            utility: 88,
            speed: 85,
            iq: 87,
            defense: 81,
        },
    },
    {
        id: "hinata-hyuga",
        name: "Hinata Hyuga",
        anime: "Naruto",
        imageUrl: "/draft/naruto/hinata.png",
        stats: {
            leadership: 60,
            power: 64,
            utility: 56,
            speed: 61,
            iq: 66,
            defense: 58,
        },
    },
    {
        id: "sakura-haruno",
        name: "Sakura Haruno",
        anime: "Naruto",
        imageUrl: "/draft/naruto/sakura.png",
        stats: {
            leadership: 72,
            power: 82,
            utility: 87,
            speed: 61,
            iq: 78,
            defense: 79,
        },
    },
    {
        id: "killer-bee",
        name: "Killer Bee",
        anime: "Naruto",
        imageUrl: "/draft/naruto/killerbee.png",
        stats: {
            leadership: 62,
            power: 86,
            utility: 66,
            speed: 80,
            iq: 56,
            defense: 78,
        },
    },
    {
        id: "hashirama-senju",
        name: "Hashirama Senju",
        anime: "Naruto",
        imageUrl: "/draft/naruto/hashirama.png",
        stats: {
            leadership: 95,
            power: 91,
            utility: 81,
            speed: 76,
            iq: 82,
            defense: 92,
        },
        dynamicDuos: [
            {
                partnerId: "tobirama-senju",
                tier: "Iconic",
                revealImageUrl: "/draft/dynamic-duos/hashirama_tobirama.jpeg",
            },
        ],
    },
    {
        id: "tobirama-senju",
        name: "Tobirama Senju",
        anime: "Naruto",
        imageUrl: "/draft/naruto/tobirama.webp",
        stats: {
            leadership: 86,
            power: 88,
            utility: 87,
            speed: 89,
            iq: 92,
            defense: 78,
        },
    },
    // One Piece
    {
        id: "monkey-d-luffy",
        name: "Monkey D. Luffy",
        anime: "One Piece",
        imageUrl: "/draft/onepiece/luffy.avif",
        stats: {
            leadership: 99,
            power: 95,
            utility: 70,
            speed: 88,
            iq: 60,
            defense: 95,
        },
        rarity: {
            type: "Ultra",
            position: "Captain",
        },
        dynamicDuos: [
            {
                partnerId: "roronoa-zoro",
                tier: "Dynamic",
                revealImageUrl: "/draft/dynamic-duos/luffy_zoro.avif",
            },
            {
                partnerId: "trafalgar-law",
                tier: "Iconic",
                revealImageUrl: "/draft/dynamic-duos/luffy_law.jpg",
            },
        ],
    },
    {
        id: "roronoa-zoro",
        name: "Roronoa Zoro",
        anime: "One Piece",
        imageUrl: "/draft/onepiece/zoro.webp",
        stats: {
            leadership: 75,
            power: 94,
            utility: 25,
            speed: 86,
            iq: 50,
            defense: 90,
        },
        rarity: {
            type: "Ultra",
            position: "Vice Captain",
        },
        dynamicDuos: [
            {
                partnerId: "sanji",
                tier: "Linked",
                revealImageUrl: "/draft/dynamic-duos/zoro_sanji.webp",
            },
        ],
    },
    {
        id: "sanji",
        name: "Sanji",
        anime: "One Piece",
        imageUrl: "/draft/onepiece/sanji.avif",
        stats: {
            leadership: 70,
            power: 90,
            utility: 55,
            speed: 95,
            iq: 82,
            defense: 82,
        },
    },
    {
        id: "nami",
        name: "Nami",
        anime: "One Piece",
        imageUrl: "/draft/onepiece/nami.avif",
        stats: {
            leadership: 68,
            power: 38,
            utility: 88,
            speed: 55,
            iq: 90,
            defense: 35,
        },
    },
    {
        id: "usopp",
        name: "Usopp",
        anime: "One Piece",
        imageUrl: "/draft/onepiece/usopp.webp",
        stats: {
            leadership: 60,
            power: 55,
            utility: 90,
            speed: 65,
            iq: 82,
            defense: 50,
        },
    },
    {
        id: "nico-robin",
        name: "Nico Robin",
        anime: "One Piece",
        imageUrl: "/draft/onepiece/robin.avif",
        stats: {
            leadership: 70,
            power: 72,
            utility: 95,
            speed: 65,
            iq: 92,
            defense: 60,
        },
    },
    {
        id: "franky",
        name: "Franky",
        anime: "One Piece",
        imageUrl: "/draft/onepiece/franky.webp",
        stats: {
            leadership: 68,
            power: 82,
            utility: 78,
            speed: 50,
            iq: 78,
            defense: 88,
        },
    },
    {
        id: "brook",
        name: "Brook",
        anime: "One Piece",
        imageUrl: "/draft/onepiece/brook.jpg",
        stats: {
            leadership: 55,
            power: 78,
            utility: 75,
            speed: 88,
            iq: 72,
            defense: 55,
        },
    },
    {
        id: "jinbe",
        name: "Jinbe",
        anime: "One Piece",
        imageUrl: "/draft/onepiece/jinbe.jpeg",
        stats: {
            leadership: 88,
            power: 88,
            utility: 60,
            speed: 65,
            iq: 80,
            defense: 92,
        },
    },
    {
        id: "trafalgar-law",
        name: "Trafalgar Law",
        anime: "One Piece",
        imageUrl: "/draft/onepiece/law.webp",
        stats: {
            leadership: 82,
            power: 90,
            utility: 99,
            speed: 82,
            iq: 92,
            defense: 70,
        },
    },
    {
        id: "eustass-kid",
        name: "Eustass Kid",
        anime: "One Piece",
        imageUrl: "/draft/onepiece/kid.webp",
        stats: {
            leadership: 85,
            power: 92,
            utility: 75,
            speed: 70,
            iq: 68,
            defense: 89,
        },
    },
    {
        id: "portgas-d-ace",
        name: "Portgas D. Ace",
        anime: "One Piece",
        imageUrl: "/draft/onepiece/ace.avif",
        stats: {
            leadership: 80,
            power: 90,
            utility: 74,
            speed: 82,
            iq: 76,
            defense: 72,
        },
    },
    {
        id: "sabo",
        name: "Sabo",
        anime: "One Piece",
        imageUrl: "/draft/onepiece/sabo.png",
        stats: {
            leadership: 88,
            power: 91,
            utility: 72,
            speed: 88,
            iq: 84,
            defense: 78,
        },
    },
    {
        id: "boa-hancock",
        name: "Boa Hancock",
        anime: "One Piece",
        imageUrl: "/draft/onepiece/hancock.webp",
        stats: {
            leadership: 78,
            power: 88,
            utility: 86,
            speed: 82,
            iq: 76,
            defense: 72,
        },
    },
    {
        id: "dracule-mihawk",
        name: "Dracule Mihawk",
        anime: "One Piece",
        imageUrl: "/draft/onepiece/mihawk.jpg",
        stats: {
            leadership: 65,
            power: 97,
            utility: 30,
            speed: 92,
            iq: 85,
            defense: 82,
        },
    },
    {
        id: "shanks",
        name: "Shanks",
        anime: "One Piece",
        imageUrl: "/draft/onepiece/shanks.avif",
        stats: {
            leadership: 99,
            power: 98,
            utility: 70,
            speed: 90,
            iq: 88,
            defense: 85,
        },
    },
    {
        id: "kaido",
        name: "Kaido",
        anime: "One Piece",
        imageUrl: "/draft/onepiece/kaido.avif",
        stats: {
            leadership: 86,
            power: 99,
            utility: 85,
            speed: 81,
            iq: 70,
            defense: 99,
        },
        rarity: {
            type: "Ultra",
            position: "Vanguard",
        },
    },
    {
        id: "charlotte-linlin",
        name: "Big Mom",
        anime: "One Piece",
        imageUrl: "/draft/onepiece/bigmom.webp",
        stats: {
            leadership: 88,
            power: 98,
            utility: 78,
            speed: 60,
            iq: 55,
            defense: 98,
        },
    },
    {
        id: "gol-d-roger",
        name: "Gol D. Roger",
        anime: "One Piece",
        imageUrl: "/draft/onepiece/roger.webp",
        stats: {
            leadership: 99,
            power: 99,
            utility: 65,
            speed: 90,
            iq: 85,
            defense: 88,
        },
    },
    {
        id: "edward-newgate",
        name: "Edward Newgate",
        anime: "One Piece",
        imageUrl: "/draft/onepiece/whitebeard.webp",
        stats: {
            leadership: 97,
            power: 99,
            utility: 55,
            speed: 72,
            iq: 78,
            defense: 95,
        },
    },
    // Bleach
    {
        id: "ichigo-kurosaki",
        name: "Ichigo Kurosaki",
        anime: "Bleach",
        imageUrl: "/draft/bleach/ichigo.webp",
        stats: {
            leadership: 82,
            power: 97,
            utility: 80,
            speed: 91,
            iq: 73,
            defense: 90,
        },
        dynamicDuos: [
            {
                partnerId: "rukia-kuchiki",
                tier: "Linked",
                revealImageUrl: "/draft/dynamic-duos/ichigo_rukia.jpg",
            },
        ],
    },
    {
        id: "rukia-kuchiki",
        name: "Rukia Kuchiki",
        anime: "Bleach",
        imageUrl: "/draft/bleach/rukia.jpg",
        stats: {
            leadership: 75,
            power: 82,
            utility: 78,
            speed: 75,
            iq: 80,
            defense: 72,
        },
    },
    {
        id: "byakuya-kuchiki",
        name: "Byakuya Kuchiki",
        anime: "Bleach",
        imageUrl: "/draft/bleach/byakuya.avif",
        stats: {
            leadership: 90,
            power: 92,
            utility: 88,
            speed: 92,
            iq: 88,
            defense: 85,
        },
    },
    {
        id: "kenpachi-zaraki",
        name: "Kenpachi Zaraki",
        anime: "Bleach",
        imageUrl: "/draft/bleach/kenpachi.jpg",
        stats: {
            leadership: 65,
            power: 99,
            utility: 15,
            speed: 75,
            iq: 40,
            defense: 98,
        },
    },
    {
        id: "sosuke-aizen",
        name: "Sosuke Aizen",
        anime: "Bleach",
        imageUrl: "/draft/bleach/aizen.webp",
        stats: {
            leadership: 96,
            power: 98,
            utility: 99,
            speed: 92,
            iq: 99,
            defense: 92,
        },
        rarity: {
            type: "Ultra",
            position: "Strategist",
        },
    },
    {
        id: "kisuke-urahara",
        name: "Kisuke Urahara",
        anime: "Bleach",
        imageUrl: "/draft/bleach/kisuke.webp",
        stats: {
            leadership: 88,
            power: 90,
            utility: 98,
            speed: 88,
            iq: 98,
            defense: 82,
        },
        dynamicDuos: [
            {
                partnerId: "yoruichi-shihoin",
                tier: "Linked",
                revealImageUrl: "/draft/dynamic-duos/kisuke_yoruichi.jpeg",
            },
        ],
    },
    {
        id: "yamamoto",
        name: "Genryusai Yamamoto",
        anime: "Bleach",
        imageUrl: "/draft/bleach/yamamoto.webp",
        stats: {
            leadership: 99,
            power: 99,
            utility: 78,
            speed: 80,
            iq: 88,
            defense: 95,
        },
    },
    {
        id: "toshiro-hitsugaya",
        name: "Toshiro Hitsugaya",
        anime: "Bleach",
        imageUrl: "/draft/bleach/toshiro.png",
        stats: {
            leadership: 88,
            power: 88,
            utility: 85,
            speed: 82,
            iq: 90,
            defense: 78,
        },
    },
    {
        id: "shunsui-kyoraku",
        name: "Shunsui Kyoraku",
        anime: "Bleach",
        imageUrl: "/draft/bleach/shunsui.webp",
        stats: {
            leadership: 96,
            power: 93,
            utility: 88,
            speed: 85,
            iq: 94,
            defense: 82,
        },
    },
    {
        id: "mayuri-kurotsuchi",
        name: "Mayuri Kurotsuchi",
        anime: "Bleach",
        imageUrl: "/draft/bleach/mayuri.jpeg",
        stats: {
            leadership: 70,
            power: 82,
            utility: 99,
            speed: 65,
            iq: 99,
            defense: 72,
        },
    },
    {
        id: "yoruichi-shihoin",
        name: "Yoruichi Shihoin",
        anime: "Bleach",
        imageUrl: "/draft/bleach/yoruichi.webp",
        stats: {
            leadership: 80,
            power: 88,
            utility: 82,
            speed: 99,
            iq: 88,
            defense: 72,
        },
    },
    {
        id: "ulquiorra-cifer",
        name: "Ulquiorra Cifer",
        anime: "Bleach",
        imageUrl: "/draft/bleach/ulquiorra.jpg",
        stats: {
            leadership: 55,
            power: 94,
            utility: 75,
            speed: 88,
            iq: 86,
            defense: 88,
        },
    },
    {
        id: "grimmjow-jaegerjaquez",
        name: "Grimmjow Jaegerjaquez",
        anime: "Bleach",
        imageUrl: "/draft/bleach/grimmjow.jpeg",
        stats: {
            leadership: 45,
            power: 90,
            utility: 45,
            speed: 85,
            iq: 55,
            defense: 82,
        },
    },
    {
        id: "yhwach",
        name: "Yhwach",
        anime: "Bleach",
        imageUrl: "/draft/bleach/yhwach.webp",
        stats: {
            leadership: 98,
            power: 99,
            utility: 99,
            speed: 96,
            iq: 95,
            defense: 99,
        },
    },
    {
        id: "jugram-haschwalth",
        name: "Jugram Haschwalth",
        anime: "Bleach",
        imageUrl: "/draft/bleach/jugram.avif",
        stats: {
            leadership: 90,
            power: 95,
            utility: 85,
            speed: 82,
            iq: 90,
            defense: 88,
        },
        rarity: {
            type: "Ultra",
            position: "Vice Captain",
        },
    },
    {
        id: "uryu-ishida",
        name: "Uryu Ishida",
        anime: "Bleach",
        imageUrl: "/draft/bleach/uryu.avif",
        stats: {
            leadership: 70,
            power: 85,
            utility: 88,
            speed: 82,
            iq: 92,
            defense: 70,
        },
    },
    {
        id: "renji-abarai",
        name: "Renji Abarai",
        anime: "Bleach",
        imageUrl: "/draft/bleach/renji.webp",
        stats: {
            leadership: 75,
            power: 86,
            utility: 65,
            speed: 78,
            iq: 65,
            defense: 80,
        },
    },
    {
        id: "orihime-inoue",
        name: "Orihime Inoue",
        anime: "Bleach",
        imageUrl: "/draft/bleach/orihime.webp",
        stats: {
            leadership: 60,
            power: 45,
            utility: 95,
            speed: 50,
            iq: 70,
            defense: 90,
        },
        rarity: {
            type: "Ultra",
            position: "Support",
        },
    },
    {
        id: "gin-ichimaru",
        name: "Gin Ichimaru",
        anime: "Bleach",
        imageUrl: "/draft/bleach/gin.webp",
        stats: {
            leadership: 72,
            power: 88,
            utility: 82,
            speed: 92,
            iq: 90,
            defense: 68,
        },
    },
    {
        id: "sajin-komamura",
        name: "Sajin Komamura",
        anime: "Bleach",
        imageUrl: "/draft/bleach/komamura.webp",
        stats: {
            leadership: 88,
            power: 86,
            utility: 45,
            speed: 45,
            iq: 70,
            defense: 95,
        },
    },
    // Dragon Ball
    {
        id: "son-goku",
        name: "Son Goku",
        anime: "Dragon Ball",
        imageUrl: "/draft/dragonball/goku.webp",
        stats: {
            leadership: 80,
            power: 99,
            utility: 55,
            speed: 98,
            iq: 55,
            defense: 97,
        },
        rarity: {
            type: "Ultra",
            position: "Ace",
        },
        dynamicDuos: [
            {
                partnerId: "vegeta",
                tier: "Dynamic",
                revealImageUrl: "/draft/dynamic-duos/goku_vegeta.avif",
            },
        ],
    },
    {
        id: "vegeta",
        name: "Vegeta",
        anime: "Dragon Ball",
        imageUrl: "/draft/dragonball/vegeta.jpg",
        stats: {
            leadership: 72,
            power: 98,
            utility: 50,
            speed: 95,
            iq: 78,
            defense: 93,
        },
    },
    {
        id: "piccolo",
        name: "Piccolo",
        anime: "Dragon Ball",
        imageUrl: "/draft/dragonball/piccolo.webp",
        stats: {
            leadership: 91,
            power: 95,
            utility: 82,
            speed: 86,
            iq: 92,
            defense: 90,
        },
    },
    {
        id: "gohan",
        name: "Son Gohan",
        anime: "Dragon Ball",
        imageUrl: "/draft/dragonball/gohan.webp",
        stats: {
            leadership: 78,
            power: 96,
            utility: 72,
            speed: 88,
            iq: 90,
            defense: 85,
        },
        dynamicDuos: [
            {
                partnerId: "piccolo",
                tier: "Iconic",
                revealImageUrl: "/draft/dynamic-duos/piccolo_gohan.avif",
            },
        ],
    },
    {
        id: "future-trunks",
        name: "Future Trunks",
        anime: "Dragon Ball",
        imageUrl: "/draft/dragonball/trunks.webp",
        stats: {
            leadership: 85,
            power: 92,
            utility: 65,
            speed: 88,
            iq: 82,
            defense: 82,
        },
    },
    {
        id: "frieza",
        name: "Frieza",
        anime: "Dragon Ball",
        imageUrl: "/draft/dragonball/frieza.webp",
        stats: {
            leadership: 82,
            power: 98,
            utility: 78,
            speed: 95,
            iq: 88,
            defense: 88,
        },
    },
    {
        id: "beerus",
        name: "Beerus",
        anime: "Dragon Ball",
        imageUrl: "/draft/dragonball/beerus.webp",
        stats: {
            leadership: 75,
            power: 99,
            utility: 75,
            speed: 98,
            iq: 85,
            defense: 95,
        },
    },
    {
        id: "whis",
        name: "Whis",
        anime: "Dragon Ball",
        imageUrl: "/draft/dragonball/whis.webp",
        stats: {
            leadership: 90,
            power: 99,
            utility: 98,
            speed: 99,
            iq: 98,
            defense: 95,
        },
    },
    {
        id: "bulma",
        name: "Bulma",
        anime: "Dragon Ball",
        imageUrl: "/draft/dragonball/bulma.webp",
        stats: {
            leadership: 75,
            power: 5,
            utility: 99,
            speed: 10,
            iq: 99,
            defense: 5,
        },
    },
    {
        id: "android-17",
        name: "Android 17",
        anime: "Dragon Ball",
        imageUrl: "/draft/dragonball/android17.avif",
        stats: {
            leadership: 70,
            power: 92,
            utility: 75,
            speed: 90,
            iq: 82,
            defense: 90,
        },
        dynamicDuos: [
            {
                partnerId: "android-18",
                tier: "Dynamic",
                revealImageUrl: "/draft/dynamic-duos/android17_android18.jpg",
            },
        ],
    },
    {
        id: "android-18",
        name: "Android 18",
        anime: "Dragon Ball",
        imageUrl: "/draft/dragonball/android18.webp",
        stats: {
            leadership: 65,
            power: 88,
            utility: 65,
            speed: 88,
            iq: 78,
            defense: 88,
        },
    },
    {
        id: "cell",
        name: "Cell",
        anime: "Dragon Ball",
        imageUrl: "/draft/dragonball/cell.jpg",
        stats: {
            leadership: 78,
            power: 97,
            utility: 85,
            speed: 92,
            iq: 90,
            defense: 92,
        },
    },
    {
        id: "majin-buu",
        name: "Majin Buu",
        anime: "Dragon Ball",
        imageUrl: "/draft/dragonball/buu.webp",
        stats: {
            leadership: 30,
            power: 96,
            utility: 92,
            speed: 75,
            iq: 15,
            defense: 99,
        },
    },
    {
        id: "broly",
        name: "Broly",
        anime: "Dragon Ball",
        imageUrl: "/draft/dragonball/broly.jpg",
        stats: {
            leadership: 75,
            power: 99,
            utility: 70,
            speed: 95,
            iq: 60,
            defense: 99,
        },
    },
    {
        id: "jiren",
        name: "Jiren",
        anime: "Dragon Ball",
        imageUrl: "/draft/dragonball/jiren.webp",
        stats: {
            leadership: 80,
            power: 99,
            utility: 75,
            speed: 97,
            iq: 72,
            defense: 99,
        },
    },
    {
        id: "hit",
        name: "Hit",
        anime: "Dragon Ball",
        imageUrl: "/draft/dragonball/hit.webp",
        stats: {
            leadership: 55,
            power: 95,
            utility: 95,
            speed: 96,
            iq: 88,
            defense: 82,
        },
        rarity: {
            type: "Ultra",
            position: "Assassin",
        },
    },
    {
        id: "krillin",
        name: "Krillin",
        anime: "Dragon Ball",
        imageUrl: "/draft/dragonball/krillin.webp",
        stats: {
            leadership: 80,
            power: 60,
            utility: 65,
            speed: 68,
            iq: 78,
            defense: 55,
        },
    },
    {
        id: "master-roshi",
        name: "Master Roshi",
        anime: "Dragon Ball",
        imageUrl: "/draft/dragonball/roshi.avif",
        stats: {
            leadership: 92,
            power: 83,
            utility: 78,
            speed: 45,
            iq: 92,
            defense: 60,
        },
    },
    {
        id: "yamcha",
        name: "Yamcha",
        anime: "Dragon Ball",
        imageUrl: "/draft/dragonball/yamcha.png",
        stats: {
            leadership: 50,
            power: 80,
            utility: 35,
            speed: 75,
            iq: 50,
            defense: 78,
        },
    },
    {
        id: "tien",
        name: "Tien Shinhan",
        anime: "Dragon Ball",
        imageUrl: "/draft/dragonball/tien.webp",
        stats: {
            leadership: 72,
            power: 72,
            utility: 60,
            speed: 70,
            iq: 72,
            defense: 70,
        },
    },
    // Death Note
    {
        id: "light-yagami",
        name: "Light Yagami",
        anime: "Death Note",
        imageUrl: "/draft/deathnote/light.webp",
        stats: {
            leadership: 90,
            power: 34,
            utility: 95,
            speed: 25,
            iq: 98,
            defense: 20,
        },
    },
    {
        id: "l",
        name: "L",
        anime: "Death Note",
        imageUrl: "/draft/deathnote/l.webp",
        stats: {
            leadership: 85,
            power: 20,
            utility: 60,
            speed: 25,
            iq: 99,
            defense: 20,
        },
        rarity: {
            type: "Ultra",
            position: "Strategist",
        },
    },
    // Attack on Titan
    {
        id: "eren-yeager",
        name: "Eren Yeager",
        anime: "Attack on Titan",
        imageUrl: "/draft/aot/eren.webp",
        stats: {
            leadership: 88,
            power: 90,
            utility: 88,
            speed: 72,
            iq: 82,
            defense: 85,
        },
        dynamicDuos: [
            {
                partnerId: "mikasa-ackerman",
                tier: "Linked",
                revealImageUrl: "/draft/dynamic-duos/eren_mikasa.jpg",
            },
        ],
    },
    {
        id: "mikasa-ackerman",
        name: "Mikasa Ackerman",
        anime: "Attack on Titan",
        imageUrl: "/draft/aot/mikasa.jpg",
        stats: {
            leadership: 72,
            power: 82,
            utility: 35,
            speed: 90,
            iq: 79,
            defense: 82,
        },
    },
    {
        id: "levi-ackerman",
        name: "Levi Ackerman",
        anime: "Attack on Titan",
        imageUrl: "/draft/aot/levi.webp",
        stats: {
            leadership: 93,
            power: 85,
            utility: 45,
            speed: 95,
            iq: 90,
            defense: 78,
        },
    },
    {
        id: "armin-arlert",
        name: "Armin Arlert",
        anime: "Attack on Titan",
        imageUrl: "/draft/aot/armin.webp",
        stats: {
            leadership: 88,
            power: 90,
            utility: 85,
            speed: 40,
            iq: 95,
            defense: 90,
        },
    },
    {
        id: "erwin-smith",
        name: "Erwin Smith",
        anime: "Attack on Titan",
        imageUrl: "/draft/aot/erwin.webp",
        stats: {
            leadership: 99,
            power: 45,
            utility: 60,
            speed: 45,
            iq: 97,
            defense: 60,
        },
        rarity: {
            type: "Ultra",
            position: "Captain",
        },
        dynamicDuos: [
            {
                partnerId: "hange-zoe",
                tier: "Linked",
                revealImageUrl: "/draft/dynamic-duos/erwin_hange.jpg",
            },
            {
                partnerId: "levi-ackerman",
                tier: "Linked",
                revealImageUrl: "/draft/dynamic-duos/erwin_levi.avif",
            },
        ],
    },
    {
        id: "hange-zoe",
        name: "Hange Zoe",
        anime: "Attack on Titan",
        imageUrl: "/draft/aot/hange.webp",
        stats: {
            leadership: 85,
            power: 55,
            utility: 92,
            speed: 72,
            iq: 95,
            defense: 55,
        },
    },
    {
        id: "reiner-braun",
        name: "Reiner Braun",
        anime: "Attack on Titan",
        imageUrl: "/draft/aot/reiner.webp",
        stats: {
            leadership: 80,
            power: 82,
            utility: 50,
            speed: 55,
            iq: 70,
            defense: 95,
        },
    },
    {
        id: "annie-leonhart",
        name: "Annie Leonhart",
        anime: "Attack on Titan",
        imageUrl: "/draft/aot/annie.avif",
        stats: {
            leadership: 60,
            power: 80,
            utility: 62,
            speed: 88,
            iq: 82,
            defense: 72,
        },
    },
    {
        id: "zeke-yeager",
        name: "Zeke Yeager",
        anime: "Attack on Titan",
        imageUrl: "/draft/aot/zeke.webp",
        stats: {
            leadership: 82,
            power: 78,
            utility: 80,
            speed: 40,
            iq: 96,
            defense: 65,
        },
    },
    {
        id: "pieck-finger",
        name: "Pieck Finger",
        anime: "Attack on Titan",
        imageUrl: "/draft/aot/pieck.webp",
        stats: {
            leadership: 78,
            power: 65,
            utility: 95,
            speed: 68,
            iq: 90,
            defense: 75,
        },
        dynamicDuos: [
            {
                partnerId: "porco-galliard",
                tier: "Linked",
                revealImageUrl: "/draft/dynamic-duos/porco_pieck.webp",
            },
        ],
    },
    {
        id: "porco-galliard",
        name: "Porco Galliard",
        anime: "Attack on Titan",
        imageUrl: "/draft/aot/porco.webp",
        stats: {
            leadership: 55,
            power: 78,
            utility: 45,
            speed: 82,
            iq: 65,
            defense: 68,
        },
    },
    {
        id: "ymir",
        name: "Ymir",
        anime: "Attack on Titan",
        imageUrl: "/draft/aot/ymir.webp",
        stats: {
            leadership: 58,
            power: 70,
            utility: 50,
            speed: 78,
            iq: 68,
            defense: 60,
        },
    },
    {
        id: "jean-kirstein",
        name: "Jean Kirstein",
        anime: "Attack on Titan",
        imageUrl: "/draft/aot/jean.jpg",
        stats: {
            leadership: 82,
            power: 52,
            utility: 65,
            speed: 62,
            iq: 80,
            defense: 58,
        },
    },
    {
        id: "connie-springer",
        name: "Connie Springer",
        anime: "Attack on Titan",
        imageUrl: "/draft/aot/connie.webp",
        stats: {
            leadership: 50,
            power: 45,
            utility: 35,
            speed: 68,
            iq: 45,
            defense: 42,
        },
    },
    {
        id: "sasha-blouse",
        name: "Sasha Blouse",
        anime: "Attack on Titan",
        imageUrl: "/draft/aot/sasha.webp",
        stats: {
            leadership: 55,
            power: 48,
            utility: 55,
            speed: 72,
            iq: 58,
            defense: 45,
        },
    },
    {
        id: "falco-grice",
        name: "Falco Grice",
        anime: "Attack on Titan",
        imageUrl: "/draft/aot/falco.webp",
        stats: {
            leadership: 72,
            power: 70,
            utility: 75,
            speed: 68,
            iq: 78,
            defense: 65,
        },
    },
    {
        id: "gabi-braun",
        name: "Gabi Braun",
        anime: "Attack on Titan",
        imageUrl: "/draft/aot/gabi.webp",
        stats: {
            leadership: 68,
            power: 55,
            utility: 80,
            speed: 60,
            iq: 70,
            defense: 45,
        },
    },
    {
        id: "bertholdt-hoover",
        name: "Bertholdt Hoover",
        anime: "Attack on Titan",
        imageUrl: "/draft/aot/bertholdt.webp",
        stats: {
            leadership: 45,
            power: 90,
            utility: 70,
            speed: 45,
            iq: 72,
            defense: 90,
        },
        dynamicDuos: [
            {
                partnerId: "reiner-braun",
                tier: "Linked",
                revealImageUrl: "/draft/dynamic-duos/reiner_bertholdt.png",
            },
        ],
    },
    // Fullmetal Alchemist: Brotherhood
    {
        id: "edward-elric",
        name: "Edward Elric",
        anime: "Fullmetal Alchemist: Brotherhood",
        imageUrl: "/draft/fmab/edward.webp",
        stats: {
            leadership: 88,
            power: 82,
            utility: 95,
            speed: 82,
            iq: 92,
            defense: 72,
        },
        dynamicDuos: [
            {
                partnerId: "alphonse-elric",
                tier: "Iconic",
                revealImageUrl: "/draft/dynamic-duos/edward_alphonse.avif",
            },
        ],
    },
    {
        id: "alphonse-elric",
        name: "Alphonse Elric",
        anime: "Fullmetal Alchemist: Brotherhood",
        imageUrl: "/draft/fmab/alphonse.webp",
        stats: {
            leadership: 82,
            power: 80,
            utility: 88,
            speed: 65,
            iq: 85,
            defense: 95,
        },
    },
    {
        id: "roy-mustang",
        name: "Roy Mustang",
        anime: "Fullmetal Alchemist: Brotherhood",
        imageUrl: "/draft/fmab/mustang.webp",
        stats: {
            leadership: 95,
            power: 92,
            utility: 90,
            speed: 82,
            iq: 95,
            defense: 70,
        },
        dynamicDuos: [
            {
                partnerId: "riza-hawkeye",
                tier: "Linked",
                revealImageUrl: "/draft/dynamic-duos/roy_riza.jpg",
            },
        ],
    },
    {
        id: "riza-hawkeye",
        name: "Riza Hawkeye",
        anime: "Fullmetal Alchemist: Brotherhood",
        imageUrl: "/draft/fmab/riza.webp",
        stats: {
            leadership: 78,
            power: 72,
            utility: 75,
            speed: 78,
            iq: 88,
            defense: 65,
        },
    },
    {
        id: "alex-louis-armstrong",
        name: "Alex Louis Armstrong",
        anime: "Fullmetal Alchemist: Brotherhood",
        imageUrl: "/draft/fmab/armstrong.webp",
        stats: {
            leadership: 80,
            power: 82,
            utility: 65,
            speed: 55,
            iq: 70,
            defense: 88,
        },
    },
    {
        id: "olivier-armstrong",
        name: "Olivier Mira Armstrong",
        anime: "Fullmetal Alchemist: Brotherhood",
        imageUrl: "/draft/fmab/olivier.webp",
        stats: {
            leadership: 98,
            power: 78,
            utility: 72,
            speed: 72,
            iq: 92,
            defense: 85,
        },
    },
    {
        id: "maes-hughes",
        name: "Maes Hughes",
        anime: "Fullmetal Alchemist: Brotherhood",
        imageUrl: "/draft/fmab/hughes.webp",
        stats: {
            leadership: 90,
            power: 35,
            utility: 75,
            speed: 45,
            iq: 88,
            defense: 40,
        },
    },
    {
        id: "scar",
        name: "Scar",
        anime: "Fullmetal Alchemist: Brotherhood",
        imageUrl: "/draft/fmab/scar.avif",
        stats: {
            leadership: 72,
            power: 88,
            utility: 72,
            speed: 82,
            iq: 75,
            defense: 80,
        },
    },
    {
        id: "izumi-curtis",
        name: "Izumi Curtis",
        anime: "Fullmetal Alchemist: Brotherhood",
        imageUrl: "/draft/fmab/izumi.webp",
        stats: {
            leadership: 82,
            power: 88,
            utility: 85,
            speed: 78,
            iq: 88,
            defense: 82,
        },
    },
    {
        id: "van-hohenheim",
        name: "Van Hohenheim",
        anime: "Fullmetal Alchemist: Brotherhood",
        imageUrl: "/draft/fmab/hohenheim.webp",
        stats: {
            leadership: 88,
            power: 92,
            utility: 98,
            speed: 70,
            iq: 95,
            defense: 88,
        },
    },
    {
        id: "king-bradley",
        name: "King Bradley",
        anime: "Fullmetal Alchemist: Brotherhood",
        imageUrl: "/draft/fmab/bradley.webp",
        stats: {
            leadership: 92,
            power: 92,
            utility: 75,
            speed: 95,
            iq: 90,
            defense: 85,
        },
    },
    {
        id: "envy",
        name: "Envy",
        anime: "Fullmetal Alchemist: Brotherhood",
        imageUrl: "/draft/fmab/envy.webp",
        stats: {
            leadership: 45,
            power: 78,
            utility: 88,
            speed: 72,
            iq: 68,
            defense: 78,
        },
    },
    {
        id: "greed-ling",
        name: "Greed (Ling Yao)",
        anime: "Fullmetal Alchemist: Brotherhood",
        imageUrl: "/draft/fmab/greed.webp",
        stats: {
            leadership: 82,
            power: 85,
            utility: 82,
            speed: 82,
            iq: 82,
            defense: 92,
        },
    },
    {
        id: "ling-yao",
        name: "Ling Yao",
        anime: "Fullmetal Alchemist: Brotherhood",
        imageUrl: "/draft/fmab/ling.webp",
        stats: {
            leadership: 90,
            power: 78,
            utility: 75,
            speed: 85,
            iq: 85,
            defense: 70,
        },
    },
    // My Hero Academia
    {
        id: "izuku-midoriya",
        name: "Izuku Midoriya",
        anime: "My Hero Academia",
        imageUrl: "/draft/mha/deku.webp",
        stats: {
            leadership: 88,
            power: 93,
            utility: 88,
            speed: 88,
            iq: 93,
            defense: 85,
        },
        dynamicDuos: [
            {
                partnerId: "all-might",
                tier: "Iconic",
                revealImageUrl: "/draft/dynamic-duos/deku_allmight",
            },
        ],
    },
    {
        id: "katsuki-bakugo",
        name: "Katsuki Bakugo",
        anime: "My Hero Academia",
        imageUrl: "/draft/mha/bakugo.avif",
        stats: {
            leadership: 72,
            power: 93,
            utility: 82,
            speed: 92,
            iq: 82,
            defense: 78,
        },
    },
    {
        id: "shoto-todoroki",
        name: "Shoto Todoroki",
        anime: "My Hero Academia",
        imageUrl: "/draft/mha/todoroki.avif",
        stats: {
            leadership: 75,
            power: 92,
            utility: 88,
            speed: 80,
            iq: 85,
            defense: 85,
        },
    },
    {
        id: "all-might",
        name: "All Might",
        anime: "My Hero Academia",
        imageUrl: "/draft/mha/allmight.jpg",
        stats: {
            leadership: 99,
            power: 93,
            utility: 60,
            speed: 90,
            iq: 82,
            defense: 97,
        },
    },
    {
        id: "shota-aizawa",
        name: "Shota Aizawa",
        anime: "My Hero Academia",
        imageUrl: "/draft/mha/aizawa.avif",
        stats: {
            leadership: 88,
            power: 72,
            utility: 98,
            speed: 85,
            iq: 92,
            defense: 70,
        },
    },
    {
        id: "hawks",
        name: "Hawks",
        anime: "My Hero Academia",
        imageUrl: "/draft/mha/hawks.avif",
        stats: {
            leadership: 85,
            power: 85,
            utility: 90,
            speed: 99,
            iq: 88,
            defense: 68,
        },
        rarity: {
            type: "Ultra",
            position: "Scout",
        },
    },
    {
        id: "endeavor",
        name: "Endeavor",
        anime: "My Hero Academia",
        imageUrl: "/draft/mha/endeavor.webp",
        stats: {
            leadership: 90,
            power: 93,
            utility: 72,
            speed: 78,
            iq: 82,
            defense: 92,
        },
    },
    {
        id: "all-for-one",
        name: "All For One",
        anime: "My Hero Academia",
        imageUrl: "/draft/mha/allforone.avif",
        stats: {
            leadership: 95,
            power: 98,
            utility: 99,
            speed: 85,
            iq: 95,
            defense: 92,
        },
    },
    {
        id: "tomura-shigaraki",
        name: "Tomura Shigaraki",
        anime: "My Hero Academia",
        imageUrl: "/draft/mha/shigaraki.avif",
        stats: {
            leadership: 85,
            power: 95,
            utility: 92,
            speed: 82,
            iq: 85,
            defense: 88,
        },
    },
    {
        id: "mirio-togata",
        name: "Mirio Togata",
        anime: "My Hero Academia",
        imageUrl: "/draft/mha/mirio.webp",
        stats: {
            leadership: 92,
            power: 88,
            utility: 92,
            speed: 90,
            iq: 85,
            defense: 82,
        },
    },
    {
        id: "tamaki-amajiki",
        name: "Tamaki Amajiki",
        anime: "My Hero Academia",
        imageUrl: "/draft/mha/tamaki.webp",
        stats: {
            leadership: 45,
            power: 88,
            utility: 95,
            speed: 75,
            iq: 80,
            defense: 82,
        },
    },
    {
        id: "nejire-hado",
        name: "Nejire Hado",
        anime: "My Hero Academia",
        imageUrl: "/draft/mha/nejire.webp",
        stats: {
            leadership: 65,
            power: 88,
            utility: 78,
            speed: 85,
            iq: 72,
            defense: 78,
        },
    },
    {
        id: "tenya-iida",
        name: "Tenya Iida",
        anime: "My Hero Academia",
        imageUrl: "/draft/mha/tenya.avif",
        stats: {
            leadership: 90,
            power: 72,
            utility: 60,
            speed: 95,
            iq: 85,
            defense: 72,
        },
    },
    {
        id: "ochaco-uraraka",
        name: "Ochaco Uraraka",
        anime: "My Hero Academia",
        imageUrl: "/draft/mha/uraraka.avif",
        stats: {
            leadership: 72,
            power: 65,
            utility: 88,
            speed: 72,
            iq: 75,
            defense: 65,
        },
    },
    {
        id: "tsuyu-asui",
        name: "Tsuyu Asui",
        anime: "My Hero Academia",
        imageUrl: "/draft/mha/tsuyu.jpg",
        stats: {
            leadership: 75,
            power: 65,
            utility: 85,
            speed: 82,
            iq: 80,
            defense: 68,
        },
    },
    {
        id: "eijiro-kirishima",
        name: "Eijiro Kirishima",
        anime: "My Hero Academia",
        imageUrl: "/draft/mha/eijiro.webp",
        stats: {
            leadership: 82,
            power: 82,
            utility: 40,
            speed: 60,
            iq: 55,
            defense: 95,
        },
    },
    {
        id: "momo-yaoyorozu",
        name: "Momo Yaoyorozu",
        anime: "My Hero Academia",
        imageUrl: "/draft/mha/momo.avif",
        stats: {
            leadership: 82,
            power: 50,
            utility: 99,
            speed: 55,
            iq: 95,
            defense: 50,
        },
    },
    {
        id: "dabi",
        name: "Dabi",
        anime: "My Hero Academia",
        imageUrl: "/draft/mha/dabi.jpeg",
        stats: {
            leadership: 60,
            power: 92,
            utility: 80,
            speed: 82,
            iq: 80,
            defense: 62,
        },
    },
    {
        id: "himiko-toga",
        name: "Himiko Toga",
        anime: "My Hero Academia",
        imageUrl: "/draft/mha/toga.avif",
        stats: {
            leadership: 35,
            power: 72,
            utility: 95,
            speed: 88,
            iq: 72,
            defense: 50,
        },
    },
    {
        id: "stain",
        name: "Hero Killer Stain",
        anime: "My Hero Academia",
        imageUrl: "/draft/mha/stain.jpg",
        stats: {
            leadership: 70,
            power: 82,
            utility: 90,
            speed: 90,
            iq: 82,
            defense: 72,
        },
    },
    // One Punch Man
    {
        id: "saitama",
        name: "Saitama",
        anime: "One Punch Man",
        imageUrl: "/draft/opm/saitama.avif",
        stats: {
            leadership: 65,
            power: 99,
            utility: 25,
            speed: 99,
            iq: 45,
            defense: 99,
        },
        rarity: {
            type: "Ultra",
            position: "Ace",
        },
        dynamicDuos: [
            {
                partnerId: "genos",
                tier: "Linked",
                revealImageUrl: "/draft/dynamic-duos/saitama_genos.avif",
            },
        ],
    },
    {
        id: "genos",
        name: "Genos",
        anime: "One Punch Man",
        imageUrl: "/draft/opm/genos.webp",
        stats: {
            leadership: 72,
            power: 90,
            utility: 82,
            speed: 88,
            iq: 80,
            defense: 78,
        },
    },
    {
        id: "blast",
        name: "Blast",
        anime: "One Punch Man",
        imageUrl: "/draft/opm/blast.jpg",
        stats: {
            leadership: 95,
            power: 96,
            utility: 95,
            speed: 98,
            iq: 92,
            defense: 95,
        },
    },
    {
        id: "tatsumaki",
        name: "Tatsumaki",
        anime: "One Punch Man",
        imageUrl: "/draft/opm/tatsumaki.webp",
        stats: {
            leadership: 45,
            power: 97,
            utility: 95,
            speed: 85,
            iq: 84,
            defense: 91,
        },
    },
    {
        id: "silver-fang",
        name: "Silver Fang",
        anime: "One Punch Man",
        imageUrl: "/draft/opm/bang.jpg",
        stats: {
            leadership: 92,
            power: 92,
            utility: 72,
            speed: 88,
            iq: 90,
            defense: 88,
        },
    },
    {
        id: "garou",
        name: "Garou",
        anime: "One Punch Man",
        imageUrl: "/draft/opm/garou.avif",
        stats: {
            leadership: 75,
            power: 98,
            utility: 78,
            speed: 95,
            iq: 88,
            defense: 92,
        },
    },
    {
        id: "king",
        name: "King",
        anime: "One Punch Man",
        imageUrl: "/draft/opm/king.avif",
        stats: {
            leadership: 95,
            power: 5,
            utility: 35,
            speed: 5,
            iq: 82,
            defense: 10,
        },
    },
    {
        id: "atomic-samurai",
        name: "Atomic Samurai",
        anime: "One Punch Man",
        imageUrl: "/draft/opm/atomicsamurai.png",
        stats: {
            leadership: 75,
            power: 94,
            utility: 40,
            speed: 92,
            iq: 75,
            defense: 75,
        },
    },
    {
        id: "child-emperor",
        name: "Child Emperor",
        anime: "One Punch Man",
        imageUrl: "/draft/opm/childemperor.webp",
        stats: {
            leadership: 82,
            power: 68,
            utility: 98,
            speed: 50,
            iq: 99,
            defense: 62,
        },
    },
    {
        id: "metal-knight",
        name: "Metal Knight",
        anime: "One Punch Man",
        imageUrl: "/draft/opm/metalknight.webp",
        stats: {
            leadership: 60,
            power: 92,
            utility: 99,
            speed: 25,
            iq: 97,
            defense: 95,
        },
    },
    {
        id: "watchdog-man",
        name: "Watchdog Man",
        anime: "One Punch Man",
        imageUrl: "/draft/opm/watchdogman.jpg",
        stats: {
            leadership: 15,
            power: 91,
            utility: 70,
            speed: 95,
            iq: 70,
            defense: 92,
        },
    },
    {
        id: "speed-o-sound-sonic",
        name: "Speed-o'-Sound Sonic",
        anime: "One Punch Man",
        imageUrl: "/draft/opm/sonic.webp",
        stats: {
            leadership: 25,
            power: 82,
            utility: 35,
            speed: 98,
            iq: 72,
            defense: 58,
        },
    },
    // Demon Slayer
    {
        id: "tanjiro-kamado",
        name: "Tanjiro Kamado",
        anime: "Demon Slayer",
        imageUrl: "/draft/demonslayer/tanjiro.jpg",
        stats: {
            leadership: 82,
            power: 82,
            utility: 70,
            speed: 80,
            iq: 78,
            defense: 78,
        },
        dynamicDuos: [
            {
                partnerId: "nezuko-kamado",
                tier: "Linked",
                revealImageUrl: "/draft/dynamic-duos/tanjiro_nezuko.webp",
            },
        ],
    },
    {
        id: "nezuko-kamado",
        name: "Nezuko Kamado",
        anime: "Demon Slayer",
        imageUrl: "/draft/demonslayer/nezuko.avif",
        stats: {
            leadership: 35,
            power: 82,
            utility: 75,
            speed: 78,
            iq: 55,
            defense: 82,
        },
    },
    {
        id: "zenitsu-agatsuma",
        name: "Zenitsu Agatsuma",
        anime: "Demon Slayer",
        imageUrl: "/draft/demonslayer/zenitsu.webp",
        stats: {
            leadership: 35,
            power: 78,
            utility: 35,
            speed: 94,
            iq: 55,
            defense: 55,
        },
    },
    {
        id: "inosuke-hashibira",
        name: "Inosuke Hashibira",
        anime: "Demon Slayer",
        imageUrl: "/draft/demonslayer/inosuke.webp",
        stats: {
            leadership: 45,
            power: 78,
            utility: 45,
            speed: 82,
            iq: 40,
            defense: 72,
        },
    },
    {
        id: "giyu-tomioka",
        name: "Giyu Tomioka",
        anime: "Demon Slayer",
        imageUrl: "/draft/demonslayer/giyu.jpeg",
        stats: {
            leadership: 75,
            power: 88,
            utility: 65,
            speed: 86,
            iq: 78,
            defense: 85
        }
    },
    {
        id: "kyojuro-rengoku",
        name: "Kyojuro Rengoku",
        anime: "Demon Slayer",
        imageUrl: "/draft/demonslayer/rengoku.avif",
        stats: {
            leadership: 92,
            power: 88,
            utility: 55,
            speed: 84,
            iq: 75,
            defense: 82
        }
    },
    {
        id: "tengen-uzui",
        name: "Tengen Uzui",
        anime: "Demon Slayer",
        imageUrl: "/draft/demonslayer/uzui.webp",
        stats: {
            leadership: 78,
            power: 86,
            utility: 72,
            speed: 92,
            iq: 82,
            defense: 78
        }
    },
    {
        id: "muichiro-tokito",
        name: "Muichiro Tokito",
        anime: "Demon Slayer",
        imageUrl: "/draft/demonslayer/muichiro.jpg",
        stats: {
            leadership: 55,
            power: 88,
            utility: 60,
            speed: 90,
            iq: 82,
            defense: 75
        }
    },
    {
        id: "shinobu-kocho",
        name: "Shinobu Kocho",
        anime: "Demon Slayer",
        imageUrl: "/draft/demonslayer/shinobu.jpg",
        stats: {
            leadership: 78,
            power: 65,
            utility: 92,
            speed: 92,
            iq: 90,
            defense: 55
        }
    },
    {
        id: "mitsuri-kanroji",
        name: "Mitsuri Kanroji",
        anime: "Demon Slayer",
        imageUrl: "/draft/demonslayer/mitsuri.avif",
        stats: {
            leadership: 70,
            power: 86,
            utility: 58,
            speed: 84,
            iq: 68,
            defense: 78
        },
        dynamicDuos: [
            {
                partnerId: "obanai-iguro",
                tier: "Linked",
                revealImageUrl: "/draft/dynamic-duos/obanai_mitsuri.jpg",
            },
        ],
    },
    {
        id: "obanai-iguro",
        name: "Obanai Iguro",
        anime: "Demon Slayer",
        imageUrl: "/draft/demonslayer/obanai.jpg",
        stats: {
            leadership: 72,
            power: 86,
            utility: 65,
            speed: 90,
            iq: 82,
            defense: 72
        }
    },
    {
        id: "sanemi-shinazugawa",
        name: "Sanemi Shinazugawa",
        anime: "Demon Slayer",
        imageUrl: "/draft/demonslayer/sanemi.webp",
        stats: {
            leadership: 72,
            power: 90,
            utility: 58,
            speed: 88,
            iq: 75,
            defense: 85
        }
    },
    {
        id: "gyomei-himejima",
        name: "Gyomei Himejima",
        anime: "Demon Slayer",
        imageUrl: "/draft/demonslayer/gyomei.webp",
        stats: {
            leadership: 88,
            power: 92,
            utility: 62,
            speed: 76,
            iq: 82,
            defense: 92
        }
    },
    {
        id: "kanae-kocho",
        name: "Kanae Kocho",
        anime: "Demon Slayer",
        imageUrl: "/draft/demonslayer/kanae.webp",
        stats: {
            leadership: 80,
            power: 76,
            utility: 88,
            speed: 82,
            iq: 84,
            defense: 65
        }
    },
    {
        id: "kanao-tsuyuri",
        name: "Kanao Tsuyuri",
        anime: "Demon Slayer",
        imageUrl: "/draft/demonslayer/kanao.webp",
        stats: {
            leadership: 55,
            power: 76,
            utility: 62,
            speed: 84,
            iq: 75,
            defense: 68
        }
    },
    {
        id: "muzan-kibutsuji",
        name: "Muzan Kibutsuji",
        anime: "Demon Slayer",
        imageUrl: "/draft/demonslayer/muzan.avif",
        stats: {
            leadership: 82,
            power: 94,
            utility: 90,
            speed: 88,
            iq: 88,
            defense: 96
        }
    },
    {
        id: "kokushibo",
        name: "Kokushibo",
        anime: "Demon Slayer",
        imageUrl: "/draft/demonslayer/kokushibo.jpg",
        stats: {
            leadership: 75,
            power: 95,
            utility: 75,
            speed: 97,
            iq: 90,
            defense: 92
        }
    },
    {
        id: "doma",
        name: "Doma",
        anime: "Demon Slayer",
        imageUrl: "/draft/demonslayer/doma.webp",
        stats: {
            leadership: 70,
            power: 90,
            utility: 92,
            speed: 91,
            iq: 85,
            defense: 85
        }
    },
    {
        id: "akaza",
        name: "Akaza",
        anime: "Demon Slayer",
        imageUrl: "/draft/demonslayer/akaza.webp",
        stats: {
            leadership: 55,
            power: 91,
            utility: 65,
            speed: 92,
            iq: 78,
            defense: 90
        }
    },
    {
        id: "rui",
        name: "Rui",
        anime: "Demon Slayer",
        imageUrl: "/draft/demonslayer/rui.avif",
        stats: {
            leadership: 55,
            power: 70,
            utility: 82,
            speed: 65,
            iq: 68,
            defense: 62
        }
    },
    // Hunter x Hunter
    {
        id: "gon-freecss",
        name: "Gon Freecss",
        anime: "Hunter x Hunter",
        imageUrl: "/draft/hxh/gon.webp",
        stats: {
            leadership: 85,
            power: 90,
            utility: 45,
            speed: 82,
            iq: 65,
            defense: 85
        },
        dynamicDuos: [
            {
                partnerId: "killua-zoldyck",
                tier: "Dynamic",
                revealImageUrl: "/draft/dynamic-duos/gon_killua.jpg",
            },
        ],
    },
    {
        id: "killua-zoldyck",
        name: "Killua Zoldyck",
        anime: "Hunter x Hunter",
        imageUrl: "/draft/hxh/killua.jpg",
        stats: {
            leadership: 65,
            power: 88,
            utility: 72,
            speed: 98,
            iq: 85,
            defense: 78
        },
        rarity: {
            type: "Ultra",
            position: "Assassin",
        },
    },
    {
        id: "kurapika",
        name: "Kurapika",
        anime: "Hunter x Hunter",
        imageUrl: "/draft/hxh/kurapika.avif",
        stats: {
            leadership: 88,
            power: 85,
            utility: 95,
            speed: 82,
            iq: 95,
            defense: 82
        }
    },
    {
        id: "leorio",
        name: "Leorio Paradinight",
        anime: "Hunter x Hunter",
        imageUrl: "/draft/hxh/leorio.webp",
        stats: {
            leadership: 82,
            power: 55,
            utility: 82,
            speed: 50,
            iq: 75,
            defense: 65
        }
    },
    {
        id: "hisoka",
        name: "Hisoka",
        anime: "Hunter x Hunter",
        imageUrl: "/draft/hxh/hisoka.jpg",
        stats: {
            leadership: 40,
            power: 92,
            utility: 90,
            speed: 95,
            iq: 92,
            defense: 78
        }
    },
    {
        id: "chrollo-lucilfer",
        name: "Chrollo Lucilfer",
        anime: "Hunter x Hunter",
        imageUrl: "/draft/hxh/chrollo.jpg",
        stats: {
            leadership: 98,
            power: 90,
            utility: 99,
            speed: 88,
            iq: 98,
            defense: 82
        }
    },
    {
        id: "isaac-netero",
        name: "Isaac Netero",
        anime: "Hunter x Hunter",
        imageUrl: "/draft/hxh/netero.webp",
        stats: {
            leadership: 99,
            power: 97,
            utility: 75,
            speed: 95,
            iq: 92,
            defense: 92
        }
    },
    {
        id: "meruem",
        name: "Meruem",
        anime: "Hunter x Hunter",
        imageUrl: "/draft/hxh/mereum.jpg",
        stats: {
            leadership: 95,
            power: 97,
            utility: 88,
            speed: 95,
            iq: 99,
            defense: 98
        }
    },
    {
        id: "neferpitou",
        name: "Neferpitou",
        anime: "Hunter x Hunter",
        imageUrl: "/draft/hxh/neferpitou.webp",
        stats: {
            leadership: 65,
            power: 96,
            utility: 92,
            speed: 95,
            iq: 88,
            defense: 90
        }
    },
    {
        id: "shaiapouf",
        name: "Shaiapouf",
        anime: "Hunter x Hunter",
        imageUrl: "/draft/hxh/shaiapouf.webp",
        stats: {
            leadership: 82,
            power: 82,
            utility: 98,
            speed: 90,
            iq: 96,
            defense: 72
        }
    },
    {
        id: "menthuthuyoupi",
        name: "Menthuthuyoupi",
        anime: "Hunter x Hunter",
        imageUrl: "/draft/hxh/youpi.webp",
        stats: {
            leadership: 35,
            power: 98,
            utility: 45,
            speed: 70,
            iq: 45,
            defense: 99
        }
    },
    {
        id: "biscuit-krueger",
        name: "Biscuit Krueger",
        anime: "Hunter x Hunter",
        imageUrl: "/draft/hxh/bisky.webp",
        stats: {
            leadership: 88,
            power: 88,
            utility: 92,
            speed: 85,
            iq: 90,
            defense: 82
        }
    },
    {
        id: "ging-freecss",
        name: "Ging Freecss",
        anime: "Hunter x Hunter",
        imageUrl: "/draft/hxh/ging.webp",
        stats: {
            leadership: 78,
            power: 92,
            utility: 95,
            speed: 88,
            iq: 99,
            defense: 78
        }
    },
    {
        id: "silva-zoldyck",
        name: "Silva Zoldyck",
        anime: "Hunter x Hunter",
        imageUrl: "/draft/hxh/silva.webp",
        stats: {
            leadership: 90,
            power: 95,
            utility: 72,
            speed: 94,
            iq: 88,
            defense: 90
        }
    },
    {
        id: "zeno-zoldyck",
        name: "Zeno Zoldyck",
        anime: "Hunter x Hunter",
        imageUrl: "/draft/hxh/zeno.webp",
        stats: {
            leadership: 88,
            power: 88,
            utility: 82,
            speed: 88,
            iq: 95,
            defense: 82
        },
        dynamicDuos: [
            {
                partnerId: "silva-zoldyck",
                tier: "Linked",
                revealImageUrl: "/draft/dynamic-duos/zeno_silva.webp",
            },
        ],
    },
    {
        id: "illumi-zoldyck",
        name: "Illumi Zoldyck",
        anime: "Hunter x Hunter",
        imageUrl: "/draft/hxh/illumi.jpg",
        stats: {
            leadership: 65,
            power: 88,
            utility: 95,
            speed: 88,
            iq: 92,
            defense: 75
        }
    },
    {
        id: "kite",
        name: "Kite",
        anime: "Hunter x Hunter",
        imageUrl: "/draft/hxh/kite.webp",
        stats: {
            leadership: 82,
            power: 85,
            utility: 82,
            speed: 82,
            iq: 85,
            defense: 78
        }
    },
    {
        id: "feitan",
        name: "Feitan",
        anime: "Hunter x Hunter",
        imageUrl: "/draft/hxh/feitan.jpg",
        stats: {
            leadership: 35,
            power: 90,
            utility: 55,
            speed: 97,
            iq: 78,
            defense: 72
        }
    },
    {
        id: "machi",
        name: "Machi Komacine",
        anime: "Hunter x Hunter",
        imageUrl: "/draft/hxh/machi.jpg",
        stats: {
            leadership: 55,
            power: 82,
            utility: 88,
            speed: 88,
            iq: 82,
            defense: 75
        }
    },
    {
        id: "knuckle-bine",
        name: "Knuckle Bine",
        anime: "Hunter x Hunter",
        imageUrl: "/draft/hxh/knuckle.jpg",
        stats: {
            leadership: 78,
            power: 82,
            utility: 88,
            speed: 75,
            iq: 82,
            defense: 82
        }
    },
    // Jujutsu Kaisen
    {
        id: "yuji-itadori",
        name: "Yuji Itadori",
        anime: "Jujutsu Kaisen",
        imageUrl: "/draft/jjk/yuji.jpg",
        stats: {
            leadership: 82,
            power: 90,
            utility: 45,
            speed: 88,
            iq: 68,
            defense: 90
        },
        dynamicDuos: [
            {
                partnerId: "aoi-todo",
                tier: "Dynamic",
                revealImageUrl: "/draft/dynamic-duos/yuji_todo.webp",
            },
        ],
    },
    {
        id: "megumi-fushiguro",
        name: "Megumi Fushiguro",
        anime: "Jujutsu Kaisen",
        imageUrl: "/draft/jjk/megumi.webp",
        stats: {
            leadership: 78,
            power: 82,
            utility: 90,
            speed: 78,
            iq: 88,
            defense: 72
        }
    },
    {
        id: "nobara-kugisaki",
        name: "Nobara Kugisaki",
        anime: "Jujutsu Kaisen",
        imageUrl: "/draft/jjk/nobara.webp",
        stats: {
            leadership: 68,
            power: 75,
            utility: 82,
            speed: 72,
            iq: 72,
            defense: 65
        }
    },
    {
        id: "satoru-gojo",
        name: "Satoru Gojo",
        anime: "Jujutsu Kaisen",
        imageUrl: "/draft/jjk/gojo.jpg",
        stats: {
            leadership: 97,
            power: 99,
            utility: 99,
            speed: 99,
            iq: 96,
            defense: 99
        },
        dynamicDuos: [
            {
                partnerId: "suguru-geto",
                tier: "Iconic",
                revealImageUrl: "/draft/dynamic-duos/gojo_geto.avif",
            },
        ],
    },
    {
        id: "ryomen-sukuna",
        name: "Ryomen Sukuna",
        anime: "Jujutsu Kaisen",
        imageUrl: "/draft/jjk/sukuna.jpg",
        stats: {
            leadership: 75,
            power: 99,
            utility: 98,
            speed: 99,
            iq: 97,
            defense: 99
        }
    },
    {
        id: "yuta-okkotsu",
        name: "Yuta Okkotsu",
        anime: "Jujutsu Kaisen",
        imageUrl: "/draft/jjk/yuta.jpg",
        stats: {
            leadership: 80,
            power: 96,
            utility: 99,
            speed: 90,
            iq: 87,
            defense: 92
        }
    },
    {
        id: "suguru-geto",
        name: "Suguru Geto",
        anime: "Jujutsu Kaisen",
        imageUrl: "/draft/jjk/geto.png",
        stats: {
            leadership: 92,
            power: 90,
            utility: 95,
            speed: 80,
            iq: 95,
            defense: 82
        }
    },
    {
        id: "toji-fushiguro",
        name: "Toji Fushiguro",
        anime: "Jujutsu Kaisen",
        imageUrl: "/draft/jjk/toji.webp",
        stats: {
            leadership: 45,
            power: 94,
            utility: 70,
            speed: 95,
            iq: 92,
            defense: 88
        }
    },
    {
        id: "maki-zenin",
        name: "Maki Zenin",
        anime: "Jujutsu Kaisen",
        imageUrl: "/draft/jjk/maki.webp",
        stats: {
            leadership: 82,
            power: 94,
            utility: 60,
            speed: 95,
            iq: 85,
            defense: 85
        }
    },
    {
        id: "kinji-hakari",
        name: "Kinji Hakari",
        anime: "Jujutsu Kaisen",
        imageUrl: "/draft/jjk/hakari.avif",
        stats: {
            leadership: 45,
            power: 95,
            utility: 85,
            speed: 85,
            iq: 75,
            defense: 95
        }
    },
    {
        id: "aoi-todo",
        name: "Aoi Todo",
        anime: "Jujutsu Kaisen",
        imageUrl: "/draft/jjk/todo.webp",
        stats: {
            leadership: 85,
            power: 83,
            utility: 95,
            speed: 82,
            iq: 99,
            defense: 88
        }
    },
    {
        id: "kento-nanami",
        name: "Kento Nanami",
        anime: "Jujutsu Kaisen",
        imageUrl: "/draft/jjk/nanami.avif",
        stats: {
            leadership: 80,
            power: 82,
            utility: 75,
            speed: 72,
            iq: 85,
            defense: 82
        }
    },
    {
        id: "mahito",
        name: "Mahito",
        anime: "Jujutsu Kaisen",
        imageUrl: "/draft/jjk/mahito.webp",
        stats: {
            leadership: 25,
            power: 86,
            utility: 85,
            speed: 82,
            iq: 88,
            defense: 90
        }
    },
    {
        id: "jogo",
        name: "Jogo",
        anime: "Jujutsu Kaisen",
        imageUrl: "/draft/jjk/jogo.webp",
        stats: {
            leadership: 45,
            power: 95,
            utility: 82,
            speed: 80,
            iq: 68,
            defense: 82
        }
    },
    {
        id: "choso",
        name: "Choso",
        anime: "Jujutsu Kaisen",
        imageUrl: "/draft/jjk/choso.avif",
        stats: {
            leadership: 72,
            power: 86,
            utility: 82,
            speed: 82,
            iq: 78,
            defense: 83
        }
    },
    {
        id: "mei-mei",
        name: "Mei Mei",
        anime: "Jujutsu Kaisen",
        imageUrl: "/draft/jjk/meimei.webp",
        stats: {
            leadership: 70,
            power: 78,
            utility: 88,
            speed: 80,
            iq: 88,
            defense: 72
        }
    },
    {
        id: "utahime-iori",
        name: "Utahime Iori",
        anime: "Jujutsu Kaisen",
        imageUrl: "/draft/jjk/utahime.jpeg",
        stats: {
            leadership: 82,
            power: 45,
            utility: 88,
            speed: 55,
            iq: 82,
            defense: 55
        }
    },
    {
        id: "panda",
        name: "Panda",
        anime: "Jujutsu Kaisen",
        imageUrl: "/draft/jjk/panda.jpg",
        stats: {
            leadership: 75,
            power: 75,
            utility: 50,
            speed: 65,
            iq: 68,
            defense: 82
        }
    },
    {
        id: "toge-inumaki",
        name: "Toge Inumaki",
        anime: "Jujutsu Kaisen",
        imageUrl: "/draft/jjk/inumaki.jpg",
        stats: {
            leadership: 30,
            power: 70,
            utility: 90,
            speed: 72,
            iq: 72,
            defense: 65
        }
    },
    // Misc.
    {
        id: "johan-liebert",
        name: "Johan Liebert",
        anime: "Monster",
        imageUrl: "/draft/misc/johan.webp",
        stats: {
            leadership: 99,
            power: 10,
            utility: 95,
            speed: 35,
            iq: 99,
            defense: 20,
        },
    },
    {
        id: "mob",
        name: "Shigeo Kageyama",
        anime: "Mob Psycho 100",
        imageUrl: "/draft/misc/mob.jpg",
        stats: {
            leadership: 65,
            power: 98,
            utility: 90,
            speed: 75,
            iq: 65,
            defense: 95
        }
    },
    {
        id: "kirito",
        name: "Kirito",
        anime: "Sword Art Online",
        imageUrl: "/draft/misc/kirito.webp",
        stats: {
            leadership: 82,
            power: 90,
            utility: 70,
            speed: 90,
            iq: 82,
            defense: 82
        }
    },
    {
        id: "ken-kaneki",
        name: "Ken Kaneki",
        anime: "Tokyo Ghoul",
        imageUrl: "/draft/misc/kaneki.webp",
        stats: {
            leadership: 80,
            power: 92,
            utility: 72,
            speed: 88,
            iq: 82,
            defense: 90
        }
    },
    {
        id: "lelouch-lamperouge",
        name: "Lelouch Lamperouge",
        anime: "Code Geass",
        imageUrl: "/draft/misc/lelouch.jpg",
        stats: {
            leadership: 99,
            power: 15,
            utility: 99,
            speed: 30,
            iq: 99,
            defense: 20
        },
        rarity: {
            type: "Ultra",
            position: "Strategist",
        },
    },
    {
        id: "korosensei",
        name: "Korosensei",
        anime: "Assassination Classroom",
        imageUrl: "/draft/misc/korosensei.jpg",
        stats: {
            leadership: 98,
            power: 95,
            utility: 99,
            speed: 99,
            iq: 95,
            defense: 90
        }
    },
    {
        id: "spike-spiegel",
        name: "Spike Spiegel",
        anime: "Cowboy Bebop",
        imageUrl: "/draft/misc/spike.jpg",
        stats: {
            leadership: 70,
            power: 75,
            utility: 60,
            speed: 90,
            iq: 85,
            defense: 65
        }
    },
    {
        id: "senku-ishigami",
        name: "Senku Ishigami",
        anime: "Dr. Stone",
        imageUrl: "/draft/misc/senku.jpg",
        stats: {
            leadership: 92,
            power: 5,
            utility: 95,
            speed: 20,
            iq: 99,
            defense: 15
        }
    },
    {
        id: "kusuo-saiki",
        name: "Kusuo Saiki",
        anime: "The Disastrous Life of Saiki K.",
        imageUrl: "https://cdn.myanimelist.net/images/characters/12/337932.webp",
        stats: {
            leadership: 65,
            power: 99,
            utility: 99,
            speed: 99,
            iq: 90,
            defense: 99
        },
        dynamicDuos: [
            {
                partnerId: "riki-nendou",
                tier: "Dynamic",
                revealImageUrl: "/draft/dynamic-duos/saiki_nendou.avif",
            },
        ],
    },
    {
        id: "yusuke-urameshi",
        name: "Yusuke Urameshi",
        anime: "Yu Yu Hakusho",
        imageUrl: "/draft/misc/yusuke.webp",
        stats: {
            leadership: 88,
            power: 95,
            utility: 50,
            speed: 88,
            iq: 72,
            defense: 92
        }
    },
    {
        id: "kiyotaka-ayanokoji",
        name: "Kiyotaka Ayanokoji",
        anime: "Classroom of the Elite",
        imageUrl: "/draft/misc/ayanokoji.png",
        stats: {
            leadership: 80,
            power: 70,
            utility: 40,
            speed: 60,
            iq: 99,
            defense: 50
        }
    },
    {
        id: "rudeus-greyrat",
        name: "Rudeus Greyrat",
        anime: "Mushoku Tensei",
        imageUrl: "/draft/misc/rudeus.webp",
        stats: {
            leadership: 88,
            power: 94,
            utility: 99,
            speed: 82,
            iq: 97,
            defense: 78,
        },
    },
    {
        id: "jin-mori",
        name: "Jin Mori",
        anime: "The God of High School",
        imageUrl: "/draft/misc/jinmori.jpg",
        stats: {
            leadership: 85,
            power: 99,
            utility: 88,
            speed: 99,
            iq: 72,
            defense: 98,
        },
    },
    {
        id: "sailor-moon",
        name: "Usagi Tsukino",
        anime: "Sailor Moon",
        imageUrl: "/draft/misc/usagi.avif",
        stats: {
            leadership: 99,
            power: 99,
            utility: 99,
            speed: 92,
            iq: 72,
            defense: 99,
        },
    },
    {
        id: "anos-voldigoad",
        name: "Anos Voldigoad",
        anime: "The Misfit of Demon King Academy",
        imageUrl: "/draft/misc/anos.jpg",
        stats: {
            leadership: 99,
            power: 99,
            utility: 99,
            speed: 98,
            iq: 95,
            defense: 99,
        },
    },
    {
        id: "baki-hanma",
        name: "Baki Hanma",
        anime: "Baki",
        imageUrl: "/draft/misc/baki.avif",
        stats: {
            leadership: 68,
            power: 85,
            utility: 55,
            speed: 96,
            iq: 90,
            defense: 95,
        },
    },
    {
        id: "yujiro-hanma",
        name: "Yujiro Hanma",
        anime: "Baki",
        imageUrl: "/draft/misc/yujiro.jpg",
        stats: {
            leadership: 75,
            power: 92,
            utility: 67,
            speed: 89,
            iq: 95,
            defense: 98,
        },
    },
    {
        id: "kafka-hibino",
        name: "Kafka Hibino",
        anime: "Kaiju No. 8",
        imageUrl: "/draft/misc/kafka.png",
        stats: {
            leadership: 91,
            power: 98,
            utility: 91,
            speed: 93,
            iq: 88,
            defense: 99,
        },
    },
    {
        id: "ri-shin",
        name: "Ri Shin",
        anime: "Kingdom",
        imageUrl: "/draft/misc/shin.webp",
        stats: {
            leadership: 99,
            power: 82,
            utility: 58,
            speed: 80,
            iq: 81,
            defense: 89,
        },
    },
    {
        id: "aoteru-misumi",
        name: "Aoteru Misumi",
        anime: "Nippon Sangoku",
        imageUrl: "/draft/misc/aoteru.jpg",
        stats: {
            leadership: 97,
            power: 45,
            utility: 77,
            speed: 40,
            iq: 99,
            defense: 40,
        },
    },
    {
        id: "riki-nendou",
        name: "Riki Nendou",
        anime: "The Disastrous Life of Saiki K.",
        imageUrls: [
            "/draft/nendou/nendou.webp",
            "/draft/nendou/nendou2.jpg",
            "/draft/nendou/nendou3.jpg",
            "/draft/nendou/nendou4.jpg",
            "/draft/nendou/nendou5.jpg",
            "/draft/nendou/nendou6.jpg",
            "/draft/nendou/nendou7.webp",
            "/draft/nendou/nendou8.jpg",
            "/draft/nendou/nendou9.jpg",
            "/draft/nendou/nendou10.jpg",
        ],
        stats: {
            leadership: 1,
            power: 1,
            utility: 1,
            speed: 1,
            iq: 1,
            defense: 1,
        },
    },
    {
        id: "rudo",
        name: "Rudo",
        anime: "Gachiakuta",
        imageUrl: "/draft/misc/rudo.jpg",
        stats: {
            leadership: 74,
            power: 87,
            utility: 97,
            speed: 81,
            iq: 79,
            defense: 84,
        },
    },
    // 7 Deadly Sins
    {
        id: "meliodas",
        name: "Meliodas",
        anime: "Seven Deadly Sins",
        imageUrl: "/draft/7ds/meliodas.webp",
        stats: {
            leadership: 92,
            power: 98,
            utility: 88,
            speed: 95,
            iq: 85,
            defense: 92
        },
        dynamicDuos: [
            {
                partnerId: "ban",
                tier: "Linked",
                revealImageUrl: "/draft/dynamic-duos/meliodas_ban.avif",
            },
            {
                partnerId: "elizabeth-liones",
                tier: "Linked",
                revealImageUrl: "/draft/dynamic-duos/meliodas_elizabeth.jpeg",
            },
        ],
    },
    {
        id: "ban",
        name: "Ban",
        anime: "Seven Deadly Sins",
        imageUrl: "/draft/7ds/ban.jpg",
        stats: {
            leadership: 78,
            power: 92,
            utility: 85,
            speed: 92,
            iq: 78,
            defense: 95
        }
    },
    {
        id: "king-7ds",
        name: "King",
        anime: "Seven Deadly Sins",
        imageUrl: "/draft/7ds/king.jpg",
        stats: {
            leadership: 72,
            power: 90,
            utility: 95,
            speed: 82,
            iq: 82,
            defense: 75
        },
        dynamicDuos: [
            {
                partnerId: "diane",
                tier: "Linked",
                revealImageUrl: "/draft/dynamic-duos/diane_king.webp",
            },
        ],
    },
    {
        id: "diane",
        name: "Diane",
        anime: "Seven Deadly Sins",
        imageUrl: "/draft/7ds/diane.webp",
        stats: {
            leadership: 68,
            power: 88,
            utility: 75,
            speed: 55,
            iq: 60,
            defense: 92
        }
    },
    {
        id: "gowther",
        name: "Gowther",
        anime: "Seven Deadly Sins",
        imageUrl: "/draft/7ds/gowther.jpg",
        stats: {
            leadership: 70,
            power: 72,
            utility: 96,
            speed: 70,
            iq: 95,
            defense: 55
        }
    },
    {
        id: "merlin",
        name: "Merlin",
        anime: "Seven Deadly Sins",
        imageUrl: "/draft/7ds/merlin.jpg",
        stats: {
            leadership: 85,
            power: 90,
            utility: 98,
            speed: 78,
            iq: 98,
            defense: 72
        }
    },
    {
        id: "escanor",
        name: "Escanor",
        anime: "Seven Deadly Sins",
        imageUrl: "/draft/7ds/escanor.jpg",
        stats: {
            leadership: 88,
            power: 99,
            utility: 75,
            speed: 60,
            iq: 75,
            defense: 99
        }
    },
    {
        id: "elizabeth-liones",
        name: "Elizabeth Liones",
        anime: "Seven Deadly Sins",
        imageUrl: "/draft/7ds/elizabeth.png",
        stats: {
            leadership: 82,
            power: 82,
            utility: 95,
            speed: 72,
            iq: 82,
            defense: 82
        }
    },
    {
        id: "zeldris",
        name: "Zeldris",
        anime: "Seven Deadly Sins",
        imageUrl: "/draft/7ds/zeldris.jpg",
        stats: {
            leadership: 88,
            power: 95,
            utility: 82,
            speed: 92,
            iq: 88,
            defense: 88
        }
    },
    {
        id: "estarossa",
        name: "Estarossa",
        anime: "Seven Deadly Sins",
        imageUrl: "/draft/7ds/estarossa.webp",
        stats: {
            leadership: 65,
            power: 94,
            utility: 72,
            speed: 82,
            iq: 68,
            defense: 92
        }
    },
    {
        id: "mael",
        name: "Mael",
        anime: "Seven Deadly Sins",
        imageUrl: "/draft/7ds/mael.webp",
        stats: {
            leadership: 85,
            power: 97,
            utility: 88,
            speed: 90,
            iq: 85,
            defense: 92
        }
    },
    {
        id: "chandler",
        name: "Chandler",
        anime: "Seven Deadly Sins",
        imageUrl: "/draft/7ds/chandler.webp",
        stats: {
            leadership: 72,
            power: 95,
            utility: 90,
            speed: 82,
            iq: 88,
            defense: 88
        }
    },
    {
        id: "cusack",
        name: "Cusack",
        anime: "Seven Deadly Sins",
        imageUrl: "/draft/7ds/cusack.webp",
        stats: {
            leadership: 78,
            power: 94,
            utility: 88,
            speed: 82,
            iq: 92,
            defense: 85
        }
    },
    {
        id: "demon-king",
        name: "Demon King",
        anime: "Seven Deadly Sins",
        imageUrl: "/draft/7ds/demonking.webp",
        stats: {
            leadership: 95,
            power: 99,
            utility: 95,
            speed: 88,
            iq: 92,
            defense: 99
        }
    },
    // Chainsaw Man
    {
        id: "denji",
        name: "Denji",
        anime: "Chainsaw Man",
        imageUrl: "/draft/chainsawman/denji.webp",
        stats: {
            leadership: 55,
            power: 92,
            utility: 65,
            speed: 82,
            iq: 40,
            defense: 92
        },
        dynamicDuos: [
            {
                partnerId: "beam",
                tier: "Dynamic",
                revealImageUrl: "/draft/dynamic-duos/denji_beam.jpg",
            },
        ],

    },
    {
        id: "makima",
        name: "Makima",
        anime: "Chainsaw Man",
        imageUrl: "/draft/chainsawman/makima.webp",
        stats: {
            leadership: 95,
            power: 97,
            utility: 98,
            speed: 82,
            iq: 98,
            defense: 95
        }
    },
    {
        id: "aki-hayakawa",
        name: "Aki Hayakawa",
        anime: "Chainsaw Man",
        imageUrl: "/draft/chainsawman/aki.webp",
        stats: {
            leadership: 88,
            power: 80,
            utility: 90,
            speed: 78,
            iq: 88,
            defense: 72
        }
    },
    {
        id: "power",
        name: "Power",
        anime: "Chainsaw Man",
        imageUrl: "/draft/chainsawman/power.webp",
        stats: {
            leadership: 35,
            power: 85,
            utility: 65,
            speed: 72,
            iq: 30,
            defense: 78
        }
    },
    {
        id: "kishibe",
        name: "Kishibe",
        anime: "Chainsaw Man",
        imageUrl: "/draft/chainsawman/kishibe.webp",
        stats: {
            leadership: 92,
            power: 82,
            utility: 82,
            speed: 88,
            iq: 90,
            defense: 78
        }
    },
    {
        id: "reze",
        name: "Reze",
        anime: "Chainsaw Man",
        imageUrl: "/draft/chainsawman/reze.jpg",
        stats: {
            leadership: 45,
            power: 90,
            utility: 82,
            speed: 92,
            iq: 78,
            defense: 82
        }
    },
    {
        id: "quanxi",
        name: "Quanxi",
        anime: "Chainsaw Man",
        imageUrl: "/draft/chainsawman/quanxi.png",
        stats: {
            leadership: 68,
            power: 92,
            utility: 75,
            speed: 99,
            iq: 82,
            defense: 82
        }
    },
    {
        id: "angel-devil",
        name: "Angel Devil",
        anime: "Chainsaw Man",
        imageUrl: "/draft/chainsawman/angel.jpg",
        stats: {
            leadership: 40,
            power: 82,
            utility: 95,
            speed: 68,
            iq: 78,
            defense: 55
        }
    },
    {
        id: "kobeni",
        name: "Kobeni Higashiyama",
        anime: "Chainsaw Man",
        imageUrl: "/draft/chainsawman/kobeni.webp",
        stats: {
            leadership: 25,
            power: 55,
            utility: 40,
            speed: 70,
            iq: 65,
            defense: 45
        }
    },
    {
        id: "beam",
        name: "Beam",
        anime: "Chainsaw Man",
        imageUrl: "/draft/chainsawman/beam.webp",
        stats: {
            leadership: 20,
            power: 75,
            utility: 50,
            speed: 85,
            iq: 20,
            defense: 72
        }
    },
    // Black Clover
    {
        id: "asta",
        name: "Asta",
        anime: "Black Clover",
        imageUrl: "/draft/blackclover/asta.avif",
        stats: {
            leadership: 92,
            power: 97,
            utility: 82,
            speed: 90,
            iq: 65,
            defense: 95
        },
        dynamicDuos: [
            {
                partnerId: "yuno",
                tier: "Iconic",
                revealImageUrl: "/draft/dynamic-duos/asta_yuno.jpg",
            },
            {
                partnerId: "yami-sukehiro",
                tier: "Linked",
                revealImageUrl: "/draft/dynamic-duos/asta_yami.avif",
            },
        ],
    },
    {
        id: "yuno",
        name: "Yuno",
        anime: "Black Clover",
        imageUrl: "/draft/blackclover/yuno.webp",
        stats: {
            leadership: 88,
            power: 96,
            utility: 90,
            speed: 95,
            iq: 88,
            defense: 85
        }
    },
    {
        id: "noelle-silva",
        name: "Noelle Silva",
        anime: "Black Clover",
        imageUrl: "/draft/blackclover/noelle.jpeg",
        stats: {
            leadership: 82,
            power: 92,
            utility: 85,
            speed: 82,
            iq: 80,
            defense: 88
        }
    },
    {
        id: "yami-sukehiro",
        name: "Yami Sukehiro",
        anime: "Black Clover",
        imageUrl: "/draft/blackclover/yami.jpg",
        stats: {
            leadership: 98,
            power: 95,
            utility: 75,
            speed: 85,
            iq: 85,
            defense: 90
        }
    },
    {
        id: "julius-novachrono",
        name: "Julius Novachrono",
        anime: "Black Clover",
        imageUrl: "/draft/blackclover/julius.png",
        stats: {
            leadership: 99,
            power: 97,
            utility: 99,
            speed: 95,
            iq: 95,
            defense: 88
        }
    },
    {
        id: "mereoleona-vermillion",
        name: "Mereoleona Vermillion",
        anime: "Black Clover",
        imageUrl: "/draft/blackclover/mereoleona.webp",
        stats: {
            leadership: 90,
            power: 98,
            utility: 55,
            speed: 90,
            iq: 75,
            defense: 95
        }
    },
    {
        id: "fuegoleon-vermillion",
        name: "Fuegoleon Vermillion",
        anime: "Black Clover",
        imageUrl: "/draft/blackclover/fuegoleon.jpeg",
        stats: {
            leadership: 98,
            power: 92,
            utility: 82,
            speed: 82,
            iq: 90,
            defense: 88
        }
    },
    {
        id: "nacht-faust",
        name: "Nacht Faust",
        anime: "Black Clover",
        imageUrl: "/draft/blackclover/nacht.jpg",
        stats: {
            leadership: 82,
            power: 93,
            utility: 95,
            speed: 88,
            iq: 95,
            defense: 72
        }
    },
    {
        id: "luck-voltia",
        name: "Luck Voltia",
        anime: "Black Clover",
        imageUrl: "/draft/blackclover/luck.jpg",
        stats: {
            leadership: 45,
            power: 90,
            utility: 50,
            speed: 98,
            iq: 60,
            defense: 72
        },
        dynamicDuos: [
            {
                partnerId: "magna",
                tier: "Linked",
                revealImageUrl: "/draft/dynamic-duos/magna_luck.webp",
            },
        ],
    },
    {
        id: "finral-roulacase",
        name: "Finral Roulacase",
        anime: "Black Clover",
        imageUrl: "/draft/blackclover/finral.jpg",
        stats: {
            leadership: 72,
            power: 35,
            utility: 99,
            speed: 82,
            iq: 82,
            defense: 35
        }
    },
    {
        id: "vanessa-enoteca",
        name: "Vanessa Enoteca",
        anime: "Black Clover",
        imageUrl: "/draft/blackclover/vanessa.jpg",
        stats: {
            leadership: 65,
            power: 55,
            utility: 95,
            speed: 72,
            iq: 75,
            defense: 60
        }
    },
    {
        id: "charmy-pappitson",
        name: "Charmy Pappitson",
        anime: "Black Clover",
        imageUrl: "/draft/blackclover/charmy.jpg",
        stats: {
            leadership: 35,
            power: 82,
            utility: 95,
            speed: 60,
            iq: 50,
            defense: 82
        }
    },
    {
        id: "william-vangeance",
        name: "William Vangeance",
        anime: "Black Clover",
        imageUrl: "/draft/blackclover/william.jpg",
        stats: {
            leadership: 95,
            power: 88,
            utility: 92,
            speed: 72,
            iq: 90,
            defense: 82
        }
    },
    {
        id: "dorothy-unsworth",
        name: "Dorothy Unsworth",
        anime: "Black Clover",
        imageUrl: "/draft/blackclover/dorothy.jpg",
        stats: {
            leadership: 72,
            power: 90,
            utility: 98,
            speed: 65,
            iq: 85,
            defense: 75
        }
    },
    {
        id: "patry",
        name: "Patry",
        anime: "Black Clover",
        imageUrl: "/draft/blackclover/patry.jpg",
        stats: {
            leadership: 88,
            power: 92,
            utility: 85,
            speed: 92,
            iq: 82,
            defense: 78
        }
    },
    {
        id: "magna",
        name: "Magna",
        anime: "Black Clover",
        imageUrl: "/draft/blackclover/magna.jpg",
        stats: {
            leadership: 65,
            power: 83,
            utility: 85,
            speed: 84,
            iq: 79,
            defense: 78
        }
    },
    // Fairy Tail
    {
        id: "natsu-dragneel",
        name: "Natsu Dragneel",
        anime: "Fairy Tail",
        imageUrl: "/draft/fairytail/natsu.webp",
        stats: {
            leadership: 93,
            power: 96,
            utility: 75,
            speed: 88,
            iq: 75,
            defense: 92
        },
        dynamicDuos: [
            {
                partnerId: "lucy-heartfilia",
                tier: "Linked",
                revealImageUrl: "/draft/dynamic-duos/natsu_lucy.jpeg",
            },
            {
                partnerId: "gray-fullbuster",
                tier: "Linked",
                revealImageUrl: "/draft/dynamic-duos/natsu_gray.jpg",
            },
        ],
    },
    {
        id: "lucy-heartfilia",
        name: "Lucy Heartfilia",
        anime: "Fairy Tail",
        imageUrl: "/draft/fairytail/lucy.avif",
        stats: {
            leadership: 78,
            power: 75,
            utility: 95,
            speed: 68,
            iq: 82,
            defense: 68
        }
    },
    {
        id: "gray-fullbuster",
        name: "Gray Fullbuster",
        anime: "Fairy Tail",
        imageUrl: "/draft/fairytail/gray.jpg",
        stats: {
            leadership: 82,
            power: 90,
            utility: 82,
            speed: 82,
            iq: 85,
            defense: 82
        }
    },
    {
        id: "erza-scarlet",
        name: "Erza Scarlet",
        anime: "Fairy Tail",
        imageUrl: "/draft/fairytail/erza.webp",
        stats: {
            leadership: 98,
            power: 95,
            utility: 92,
            speed: 85,
            iq: 82,
            defense: 95
        },
        dynamicDuos: [
            {
                partnerId: "jellal-fernandes",
                tier: "Linked",
                revealImageUrl: "/draft/dynamic-duos/erza_jellal.jpg",
            },
        ],

    },
    {
        id: "wendy-marvell",
        name: "Wendy Marvell",
        anime: "Fairy Tail",
        imageUrl: "/draft/fairytail/wendy.webp",
        stats: {
            leadership: 72,
            power: 82,
            utility: 95,
            speed: 82,
            iq: 78,
            defense: 72
        }
    },
    {
        id: "gajeel-redfox",
        name: "Gajeel Redfox",
        anime: "Fairy Tail",
        imageUrl: "/draft/fairytail/gajeel.webp",
        stats: {
            leadership: 75,
            power: 90,
            utility: 65,
            speed: 75,
            iq: 68,
            defense: 92
        }
    },
    {
        id: "laxus-dreyar",
        name: "Laxus Dreyar",
        anime: "Fairy Tail",
        imageUrl: "/draft/fairytail/laxus.jpg",
        stats: {
            leadership: 92,
            power: 95,
            utility: 70,
            speed: 88,
            iq: 75,
            defense: 92
        }
    },
    {
        id: "mirajane-strauss",
        name: "Mirajane Strauss",
        anime: "Fairy Tail",
        imageUrl: "/draft/fairytail/mirajane.webp",
        stats: {
            leadership: 85,
            power: 92,
            utility: 75,
            speed: 82,
            iq: 78,
            defense: 82
        }
    },
    {
        id: "jellal-fernandes",
        name: "Jellal Fernandes",
        anime: "Fairy Tail",
        imageUrl: "/draft/fairytail/jellal.webp",
        stats: {
            leadership: 88,
            power: 94,
            utility: 88,
            speed: 92,
            iq: 88,
            defense: 82
        }
    },
    {
        id: "makarov-dreyar",
        name: "Makarov Dreyar",
        anime: "Fairy Tail",
        imageUrl: "/draft/fairytail/makarov.webp",
        stats: {
            leadership: 99,
            power: 88,
            utility: 82,
            speed: 55,
            iq: 88,
            defense: 85
        }
    },
    {
        id: "gildarts-clive",
        name: "Gildarts Clive",
        anime: "Fairy Tail",
        imageUrl: "/draft/fairytail/clive.jpeg",
        stats: {
            leadership: 90,
            power: 99,
            utility: 75,
            speed: 82,
            iq: 78,
            defense: 95
        }
    },
    {
        id: "zeref-dragneel",
        name: "Zeref Dragneel",
        anime: "Fairy Tail",
        imageUrl: "/draft/fairytail/zeref.jpeg",
        stats: {
            leadership: 95,
            power: 99,
            utility: 99,
            speed: 82,
            iq: 99,
            defense: 92
        }
    },
    {
        id: "acnologia",
        name: "Acnologia",
        anime: "Fairy Tail",
        imageUrl: "/draft/fairytail/acnologia.webp",
        stats: {
            leadership: 55,
            power: 99,
            utility: 72,
            speed: 95,
            iq: 72,
            defense: 99
        }
    },
    {
        id: "august",
        name: "August",
        anime: "Fairy Tail",
        imageUrl: "/draft/fairytail/august.webp",
        stats: {
            leadership: 88,
            power: 98,
            utility: 98,
            speed: 82,
            iq: 95,
            defense: 90
        }
    },
    {
        id: "irene-belserion",
        name: "Irene Belserion",
        anime: "Fairy Tail",
        imageUrl: "/draft/fairytail/irene.webp",
        stats: {
            leadership: 90,
            power: 97,
            utility: 98,
            speed: 85,
            iq: 92,
            defense: 90
        }
    },
    {
        id: "dimaria-yesta",
        name: "Dimaria Yesta",
        anime: "Fairy Tail",
        imageUrl: "/draft/fairytail/dimaria.webp",
        stats: {
            leadership: 55,
            power: 92,
            utility: 95,
            speed: 90,
            iq: 72,
            defense: 75
        }
    },
    {
        id: "ultear-milkovich",
        name: "Ultear Milkovich",
        anime: "Fairy Tail",
        imageUrl: "/draft/fairytail/ultear.webp",
        stats: {
            leadership: 78,
            power: 88,
            utility: 95,
            speed: 82,
            iq: 92,
            defense: 72
        }
    },
    {
        id: "cana-alberona",
        name: "Cana Alberona",
        anime: "Fairy Tail",
        imageUrl: "/draft/fairytail/cana.webp",
        stats: {
            leadership: 72,
            power: 72,
            utility: 88,
            speed: 60,
            iq: 75,
            defense: 60
        }
    },
    {
        id: "mavis-vermillion",
        name: "Mavis Vermillion",
        anime: "Fairy Tail",
        imageUrl: "/draft/fairytail/mavis.webp",
        stats: {
            leadership: 99,
            power: 45,
            utility: 98,
            speed: 25,
            iq: 99,
            defense: 35
        }
    },
    {
        id: "sting-eucliffe",
        name: "Sting Eucliffe",
        anime: "Fairy Tail",
        imageUrl: "/draft/fairytail/sting.jpg",
        stats: {
            leadership: 82,
            power: 90,
            utility: 72,
            speed: 88,
            iq: 72,
            defense: 82
        }
    },
    // Fate
    {
        id: "artoria-pendragon",
        name: "Saber",
        anime: "Fate",
        imageUrl: "/draft/fate/saber.avif",
        stats: {
            leadership: 98,
            power: 95,
            utility: 82,
            speed: 88,
            iq: 82,
            defense: 95
        },
        dynamicDuos: [
            {
                partnerId: "shirou-emiya",
                tier: "Linked",
                revealImageUrl: "/draft/dynamic-duos/saber_shirou.jpeg",
            },
            {
                partnerId: "kiritsugu-emiya",
                tier: "Linked",
                revealImageUrl: "/draft/dynamic-duos/saber_kiritsugu.jpg",
            },
        ],
    },
    {
        id: "shirou-emiya",
        name: "Shirou Emiya",
        anime: "Fate",
        imageUrl: "/draft/fate/emiya.jpg",
        stats: {
            leadership: 85,
            power: 82,
            utility: 88,
            speed: 75,
            iq: 80,
            defense: 82
        }
    },
    {
        id: "gilgamesh",
        name: "Gilgamesh",
        anime: "Fate",
        imageUrl: "/draft/fate/gilgamesh.webp",
        stats: {
            leadership: 92,
            power: 95,
            utility: 99,
            speed: 88,
            iq: 95,
            defense: 90
        }
    },
    {
        id: "kiritsugu-emiya",
        name: "Kiritsugu Emiya",
        anime: "Fate",
        imageUrl: "/draft/fate/kiritsugu.png",
        stats: {
            leadership: 78,
            power: 82,
            utility: 92,
            speed: 88,
            iq: 95,
            defense: 72
        }
    },
    // Fire Force
    {
        id: "shinra-kusakabe",
        name: "Shinra Kusakabe",
        anime: "Fire Force",
        imageUrl: "/draft/fireforce/shinra.jpg",
        stats: {
            leadership: 82,
            power: 97,
            utility: 82,
            speed: 99,
            iq: 75,
            defense: 88
        },
        dynamicDuos: [
            {
                partnerId: "arthur-boyle",
                tier: "Linked",
                revealImageUrl: "/draft/dynamic-duos/shinra_arthur.webp",
            },
        ],
    },
    {
        id: "arthur-boyle",
        name: "Arthur Boyle",
        anime: "Fire Force",
        imageUrl: "/draft/fireforce/arthur.png",
        stats: {
            leadership: 40,
            power: 97,
            utility: 35,
            speed: 88,
            iq: 20,
            defense: 90
        }
    },
    {
        id: "benimaru-shinmon",
        name: "Benimaru Shinmon",
        anime: "Fire Force",
        imageUrl: "/draft/fireforce/benimaru.jpg",
        stats: {
            leadership: 95,
            power: 99,
            utility: 85,
            speed: 92,
            iq: 88,
            defense: 95
        }
    },
    {
        id: "joker",
        name: "Joker",
        anime: "Fire Force",
        imageUrl: "/draft/fireforce/joker.jpg",
        stats: {
            leadership: 72,
            power: 92,
            utility: 90,
            speed: 95,
            iq: 95,
            defense: 82
        }
    },
    {
        id: "sho-kusakabe",
        name: "Sho Kusakabe",
        anime: "Fire Force",
        imageUrl: "/draft/fireforce/sho.jpg",
        stats: {
            leadership: 45,
            power: 95,
            utility: 82,
            speed: 99,
            iq: 78,
            defense: 85
        }
    },
    {
        id: "akitaru-obi",
        name: "Akitaru Obi",
        anime: "Fire Force",
        imageUrl: "/draft/fireforce/obi.webp",
        stats: {
            leadership: 99,
            power: 72,
            utility: 55,
            speed: 55,
            iq: 82,
            defense: 90
        }
    },
    {
        id: "princess-hibana",
        name: "Princess Hibana",
        anime: "Fire Force",
        imageUrl: "/draft/fireforce/hibana.webp",
        stats: {
            leadership: 82,
            power: 82,
            utility: 95,
            speed: 68,
            iq: 90,
            defense: 65
        }
    },
    {
        id: "maki-oze",
        name: "Maki Oze",
        anime: "Fire Force",
        imageUrl: "/draft/fireforce/maki.jpg",
        stats: {
            leadership: 82,
            power: 88,
            utility: 85,
            speed: 75,
            iq: 75,
            defense: 88
        }
    },
    {
        id: "takehisa-hinawa",
        name: "Takehisa Hinawa",
        anime: "Fire Force",
        imageUrl: "/draft/fireforce/hinawa.webp",
        stats: {
            leadership: 90,
            power: 85,
            utility: 88,
            speed: 75,
            iq: 95,
            defense: 82
        }
    },
    {
        id: "charon",
        name: "Charon",
        anime: "Fire Force",
        imageUrl: "/draft/fireforce/charon.webp",
        stats: {
            leadership: 55,
            power: 97,
            utility: 65,
            speed: 75,
            iq: 60,
            defense: 99
        }
    },
    {
        id: "haumea",
        name: "Haumea",
        anime: "Fire Force",
        imageUrl: "/draft/fireforce/haumea.webp",
        stats: {
            leadership: 82,
            power: 90,
            utility: 99,
            speed: 82,
            iq: 95,
            defense: 75
        }
    },
    {
        id: "kurono",
        name: "Kurono",
        anime: "Fire Force",
        imageUrl: "/draft/fireforce/kurono.jpg",
        stats: {
            leadership: 30,
            power: 96,
            utility: 72,
            speed: 92,
            iq: 82,
            defense: 82
        }
    },
    {
        id: "leonard-burns",
        name: "Leonard Burns",
        anime: "Fire Force",
        imageUrl: "/draft/fireforce/burns.webp",
        stats: {
            leadership: 95,
            power: 95,
            utility: 72,
            speed: 75,
            iq: 82,
            defense: 95
        }
    },
    {
        id: "dragon",
        name: "Dragon",
        anime: "Fire Force",
        imageUrl: "/draft/fireforce/dragon.webp",
        stats: {
            leadership: 80,
            power: 99,
            utility: 85,
            speed: 88,
            iq: 55,
            defense: 99
        }
    },
    {
        id: "evangelist",
        name: "The Evangelist",
        anime: "Fire Force",
        imageUrl: "/draft/fireforce/evangelist.webp",
        stats: {
            leadership: 99,
            power: 99,
            utility: 99,
            speed: 90,
            iq: 99,
            defense: 95
        }
    },
    // Gintama
    {
        id: "gintoki-sakata",
        name: "Gintoki Sakata",
        anime: "Gintama",
        imageUrl: "/draft/gintama/gintoki.jpeg",
        stats: {
            leadership: 92,
            power: 85,
            utility: 75,
            speed: 82,
            iq: 86,
            defense: 79
        }
    },
    {
        id: "kagura",
        name: "Kagura",
        anime: "Gintama",
        imageUrl: "/draft/gintama/kagura.jpg",
        stats: {
            leadership: 65,
            power: 90,
            utility: 45,
            speed: 82,
            iq: 55,
            defense: 90
        }
    },
    {
        id: "shinpachi-shimura",
        name: "Shinpachi Shimura",
        anime: "Gintama",
        imageUrl: "/draft/gintama/shinpachi.webp",
        stats: {
            leadership: 75,
            power: 50,
            utility: 45,
            speed: 55,
            iq: 72,
            defense: 50
        }
    },
    // Vinland Saga
    {
        id: "thorfinn",
        name: "Thorfinn",
        anime: "Vinland Saga",
        imageUrl: "/draft/vinlandsaga/thorfinn.jpg",
        stats: {
            leadership: 55,
            power: 82,
            utility: 45,
            speed: 85,
            iq: 78,
            defense: 72
        }
    },
    {
        id: "askeladd",
        name: "Askeladd",
        anime: "Vinland Saga",
        imageUrl: "/draft/vinlandsaga/askeladd.webp",
        stats: {
            leadership: 98,
            power: 78,
            utility: 75,
            speed: 82,
            iq: 98,
            defense: 72
        }
    },
    // Solo Leveling
    {
        id: "sung-jinwoo",
        name: "Sung Jin-Woo",
        anime: "Solo Leveling",
        imageUrl: "/draft/sololeveling/jinwoo.png",
        stats: {
            leadership: 98,
            power: 99,
            utility: 99,
            speed: 99,
            iq: 92,
            defense: 98,
        },
        dynamicDuos: [
            {
                partnerId: "igris",
                tier: "Linked",
                revealImageUrl: "/draft/dynamic-duos/jinwoo_igris.webp",
            },
        ],
    },
    {
        id: "cha-haein",
        name: "Cha Hae-In",
        anime: "Solo Leveling",
        imageUrl: "/draft/sololeveling/chahaein.webp",
        stats: {
            leadership: 75,
            power: 88,
            utility: 65,
            speed: 90,
            iq: 78,
            defense: 80,
        },
    },
    {
        id: "go-gunhee",
        name: "Go Gun-Hee",
        anime: "Solo Leveling",
        imageUrl: "/draft/sololeveling/gogunhee.webp",
        stats: {
            leadership: 95,
            power: 82,
            utility: 75,
            speed: 40,
            iq: 90,
            defense: 72,
        },
    },
    {
        id: "beru",
        name: "Beru",
        anime: "Solo Leveling",
        imageUrl: "/draft/sololeveling/beru.jpg",
        stats: {
            leadership: 70,
            power: 95,
            utility: 82,
            speed: 95,
            iq: 82,
            defense: 90,
        },
    },
    {
        id: "igris",
        name: "Igris",
        anime: "Solo Leveling",
        imageUrl: "/draft/sololeveling/igris.webp",
        stats: {
            leadership: 85,
            power: 92,
            utility: 70,
            speed: 88,
            iq: 80,
            defense: 92,
        },
    },
    // Frieren
    {
        id: "frieren",
        name: "Frieren",
        anime: "Frieren: Beyond Journey's End",
        imageUrl: "/draft/frieren/frieren.webp",
        stats: {
            leadership: 75,
            power: 97,
            utility: 99,
            speed: 88,
            iq: 99,
            defense: 88,
        },
        dynamicDuos: [
            {
                partnerId: "fern",
                tier: "Linked",
                revealImageUrl: "/draft/dynamic-duos/frieren_fern.png",
            },
        ],
    },
    {
        id: "fern",
        name: "Fern",
        anime: "Frieren: Beyond Journey's End",
        imageUrl: "/draft/frieren/fern.png",
        stats: {
            leadership: 72,
            power: 90,
            utility: 88,
            speed: 92,
            iq: 88,
            defense: 78,
        },
    },
    {
        id: "stark",
        name: "Stark",
        anime: "Frieren: Beyond Journey's End",
        imageUrl: "/draft/frieren/stark.jpg",
        stats: {
            leadership: 68,
            power: 88,
            utility: 35,
            speed: 72,
            iq: 55,
            defense: 95,
        },
    },
    {
        id: "himmel",
        name: "Himmel",
        anime: "Frieren: Beyond Journey's End",
        imageUrl: "/draft/frieren/himmel.avif",
        stats: {
            leadership: 99,
            power: 88,
            utility: 75,
            speed: 90,
            iq: 88,
            defense: 82,
        },
    },
    // Jojo's Bizarre Adventures
    {
        id: "jotaro-kujo",
        name: "Jotaro Kujo",
        anime: "JoJo's Bizarre Adventure",
        imageUrl: "/draft/jojo/jotaro.webp",
        stats: {
            leadership: 88,
            power: 96,
            utility: 92,
            speed: 95,
            iq: 92,
            defense: 92,
        },
    },
    {
        id: "dio-brando",
        name: "DIO",
        anime: "JoJo's Bizarre Adventure",
        imageUrl: "/draft/jojo/dio.jpg",
        stats: {
            leadership: 92,
            power: 97,
            utility: 95,
            speed: 95,
            iq: 88,
            defense: 95,
        },
    },
    {
        id: "joseph-joestar",
        name: "Joseph Joestar",
        anime: "JoJo's Bizarre Adventure",
        imageUrl: "/draft/jojo/joseph.jpg",
        stats: {
            leadership: 90,
            power: 72,
            utility: 95,
            speed: 75,
            iq: 99,
            defense: 72,
        },
    },
    {
        id: "josuke-higashikata",
        name: "Josuke Higashikata",
        anime: "JoJo's Bizarre Adventure",
        imageUrl: "/draft/jojo/josuke.webp",
        stats: {
            leadership: 85,
            power: 88,
            utility: 95,
            speed: 82,
            iq: 78,
            defense: 90,
        },
        rarity: {
            type: "Ultra",
            position: "Support"
        }
    },
    {
        id: "giorno-giovanna",
        name: "Giorno Giovanna",
        anime: "JoJo's Bizarre Adventure",
        imageUrl: "/draft/jojo/giorno.webp",
        stats: {
            leadership: 98,
            power: 95,
            utility: 99,
            speed: 90,
            iq: 95,
            defense: 92,
        },
    },
    {
        id: "jolyne-cujoh",
        name: "Jolyne Cujoh",
        anime: "JoJo's Bizarre Adventure",
        imageUrl: "/draft/jojo/jolyne.webp",
        stats: {
            leadership: 88,
            power: 88,
            utility: 92,
            speed: 88,
            iq: 85,
            defense: 82,
        },
    },
    {
        id: "johnny-joestar",
        name: "Johnny Joestar",
        anime: "JoJo's Bizarre Adventure",
        imageUrl: "/draft/jojo/johnny.webp",
        stats: {
            leadership: 82,
            power: 98,
            utility: 95,
            speed: 82,
            iq: 88,
            defense: 85,
        },
        dynamicDuos: [
            {
                partnerId: "gyro-zeppeli",
                tier: "Linked",
                revealImageUrl: "/draft/dynamic-duos/johnny_gyro.jpeg",
            },
        ],
    },
    {
        id: "gyro-zeppeli",
        name: "Gyro Zeppeli",
        anime: "JoJo's Bizarre Adventure",
        imageUrl: "/draft/jojo/gyro.jpg",
        stats: {
            leadership: 92,
            power: 88,
            utility: 98,
            speed: 82,
            iq: 95,
            defense: 82,
        },
    },
    {
        id: "kira-yoshikage",
        name: "Yoshikage Kira",
        anime: "JoJo's Bizarre Adventure",
        imageUrl: "/draft/jojo/kira.avif",
        stats: {
            leadership: 70,
            power: 92,
            utility: 98,
            speed: 82,
            iq: 95,
            defense: 82,
        },
    },
    {
        id: "diavolo",
        name: "Diavolo",
        anime: "JoJo's Bizarre Adventure",
        imageUrl: "/draft/jojo/diavolo.jpg",
        stats: {
            leadership: 82,
            power: 95,
            utility: 98,
            speed: 95,
            iq: 90,
            defense: 88,
        },
    },
    {
        id: "enrico-pucci",
        name: "Enrico Pucci",
        anime: "JoJo's Bizarre Adventure",
        imageUrl: "/draft/jojo/enrico.jpg",
        stats: {
            leadership: 95,
            power: 95,
            utility: 99,
            speed: 99,
            iq: 95,
            defense: 88,
        },
    },
    {
        id: "risotto-nero",
        name: "Risotto Nero",
        anime: "JoJo's Bizarre Adventure",
        imageUrl: "/draft/jojo/risotto.png",
        stats: {
            leadership: 82,
            power: 88,
            utility: 98,
            speed: 92,
            iq: 88,
            defense: 72,
        },
    },
    {
        id: "bruno-bucciarati",
        name: "Bruno Bucciarati",
        anime: "JoJo's Bizarre Adventure",
        imageUrl: "/draft/jojo/bruno.jpg",
        stats: {
            leadership: 99,
            power: 88,
            utility: 95,
            speed: 85,
            iq: 90,
            defense: 85,
        },
    },
    // Highschool DXD
    {
        id: "issei-hyoudou",
        name: "Issei Hyoudou",
        anime: "High School DxD",
        imageUrl: "/draft/highschooldxd/issei.jpg",
        stats: {
            leadership: 80,
            power: 95,
            utility: 82,
            speed: 82,
            iq: 60,
            defense: 95,
        },
    },
    {
        id: "rias-gremory",
        name: "Rias Gremory",
        anime: "High School DxD",
        imageUrl: "/draft/highschooldxd/rias.webp",
        stats: {
            leadership: 96,
            power: 90,
            utility: 92,
            speed: 75,
            iq: 88,
            defense: 82,
        },
        dynamicDuos: [
            {
                partnerId: "issei-hyoudou",
                tier: "Linked",
                revealImageUrl: "/draft/dynamic-duos/rias_issei.jpg",
            },
            {
                partnerId: "akeno-himejima",
                tier: "Iconic",
                revealImageUrl: "/draft/dynamic-duos/rias_akeno.jpeg",
            },
        ],
    },
    {
        id: "akeno-himejima",
        name: "Akeno Himejima",
        anime: "High School DxD",
        imageUrl: "/draft/highschooldxd/akeno.jpg",
        stats: {
            leadership: 72,
            power: 92,
            utility: 90,
            speed: 82,
            iq: 82,
            defense: 78,
        },
    },
    // Tokyo Revengers
    {
        id: "takemichi-hanagaki",
        name: "Takemichi Hanagaki",
        anime: "Tokyo Revengers",
        imageUrl: "/draft/tokyorevengers/takemichi.webp",
        stats: {
            leadership: 90,
            power: 35,
            utility: 20,
            speed: 50,
            iq: 69,
            defense: 85,
        },
    },
    {
        id: "manjiro-sano",
        name: "Mikey",
        anime: "Tokyo Revengers",
        imageUrl: "/draft/tokyorevengers/mikey.jpg",
        stats: {
            leadership: 95,
            power: 80,
            utility: 20,
            speed: 70,
            iq: 75,
            defense: 80,
        },
        dynamicDuos: [
            {
                partnerId: "ken-ryuguji",
                tier: "Linked",
                revealImageUrl: "/draft/dynamic-duos/mikey_draken.jpg",
            },
        ],
    },
    {
        id: "ken-ryuguji",
        name: "Draken",
        anime: "Tokyo Revengers",
        imageUrl: "/draft/tokyorevengers/draken.avif",
        stats: {
            leadership: 95,
            power: 78,
            utility: 55,
            speed: 72,
            iq: 78,
            defense: 85,
        },
    },
    // Blue Lock
    {
        id: "isagi-yoichi",
        name: "Isagi Yoichi",
        anime: "Blue Lock",
        imageUrl: "/draft/bluelock/isagi.jpg",
        stats: {
            leadership: 80,
            power: 45,
            utility: 88,
            speed: 70,
            iq: 98,
            defense: 40,
        },
    },
    {
        id: "jinpachi-ego",
        name: "Jinpachi Ego",
        anime: "Blue Lock",
        imageUrl: "/draft/bluelock/ego.webp",
        stats: {
            leadership: 99,
            power: 5,
            utility: 50,
            speed: 5,
            iq: 99,
            defense: 10,
        },
    },
    {
        id: "rin-itoshi",
        name: "Rin Itoshi",
        anime: "Blue Lock",
        imageUrl: "/draft/bluelock/rin.jpg",
        stats: {
            leadership: 75,
            power: 72,
            utility: 82,
            speed: 88,
            iq: 95,
            defense: 65,
        },
    },
    // ReZero
    {
        id: "subaru-natsuki",
        name: "Subaru Natsuki",
        anime: "Re:Zero",
        imageUrl: "/draft/rezero/subaru.webp",
        stats: {
            leadership: 98,
            power: 15,
            utility: 90,
            speed: 35,
            iq: 88,
            defense: 95,
        },
    },
    {
        id: "reinhard-van-astrea",
        name: "Reinhard van Astrea",
        anime: "Re:Zero",
        imageUrl: "/draft/rezero/reinhard.webp",
        stats: {
            leadership: 99,
            power: 99,
            utility: 95,
            speed: 99,
            iq: 90,
            defense: 99,
        },
    },
    {
        id: "rem",
        name: "Rem",
        anime: "Re:Zero",
        imageUrl: "/draft/rezero/rem.webp",
        stats: {
            leadership: 78,
            power: 88,
            utility: 72,
            speed: 82,
            iq: 75,
            defense: 88,
        },
        dynamicDuos: [
            {
                partnerId: "ram",
                tier: "Linked",
                revealImageUrl: "/draft/dynamic-duos/ram_rem.webp",
            },
        ],
    },
    {
        id: "ram",
        name: "Ram",
        anime: "Re:Zero",
        imageUrl: "/draft/rezero/ram.webp",
        stats: {
            leadership: 85,
            power: 82,
            utility: 82,
            speed: 80,
            iq: 88,
            defense: 75,
        },
    },
    // Overlord
    {
        id: "ainz-ooal-gown",
        name: "Ainz Ooal Gown",
        anime: "Overlord",
        imageUrl: "/draft/overlord/ainz.jpg",
        stats: {
            leadership: 99,
            power: 99,
            utility: 99,
            speed: 85,
            iq: 98,
            defense: 98,
        },
        dynamicDuos: [
            {
                partnerId: "albedo",
                tier: "Linked",
                revealImageUrl: "/draft/dynamic-duos/ainz_albedo.webp",
            },
        ],
    },
    {
        id: "albedo",
        name: "Albedo",
        anime: "Overlord",
        imageUrl: "/draft/overlord/albedo.png",
        stats: {
            leadership: 92,
            power: 95,
            utility: 82,
            speed: 82,
            iq: 90,
            defense: 98,
        },
        rarity: {
            type: "Ultra",
            position: "Vanguard",
        },
    },
    // That Time I Got Reincarnated as a Slime
    {
        id: "rimuru-tempest",
        name: "Rimuru Tempest",
        anime: "That Time I Got Reincarnated as a Slime",
        imageUrl: "/draft/slime/rimuru.avif",
        stats: {
            leadership: 99,
            power: 99,
            utility: 99,
            speed: 95,
            iq: 98,
            defense: 98,
        },
    },
    {
        id: "diablo",
        name: "Diablo",
        anime: "That Time I Got Reincarnated as a Slime",
        imageUrl: "/draft/slime/diablo.webp",
        stats: {
            leadership: 95,
            power: 98,
            utility: 98,
            speed: 95,
            iq: 99,
            defense: 95,
        },
    },
    // No Game No Life
    {
        id: "sora",
        name: "Sora",
        anime: "No Game No Life",
        imageUrl: "/draft/ngnl/sora.webp",
        stats: {
            leadership: 95,
            power: 10,
            utility: 95,
            speed: 30,
            iq: 99,
            defense: 15,
        },
        dynamicDuos: [
            {
                partnerId: "shiro",
                tier: "Linked",
                revealImageUrl: "/draft/dynamic-duos/sora_shiro.webp",
            },
        ],
    },
    {
        id: "shiro",
        name: "Shiro",
        anime: "No Game No Life",
        imageUrl: "/draft/ngnl/shiro.jpg",
        stats: {
            leadership: 70,
            power: 5,
            utility: 95,
            speed: 20,
            iq: 99,
            defense: 10,
        },
    },
    // Evangelion
    {
        id: "shinji-ikari",
        name: "Shinji Ikari",
        anime: "Neon Genesis Evangelion",
        imageUrl: "/draft/evangelion/shinji.jpg",
        stats: {
            leadership: 60,
            power: 83,
            utility: 65,
            speed: 72,
            iq: 72,
            defense: 82,
        },
    },
    {
        id: "asuka-langley",
        name: "Asuka Langley",
        anime: "Neon Genesis Evangelion",
        imageUrl: "/draft/evangelion/asuka.webp",
        stats: {
            leadership: 82,
            power: 85,
            utility: 55,
            speed: 78,
            iq: 78,
            defense: 82,
        },
    },
    {
        id: "rei-ayanami",
        name: "Rei Ayanami",
        anime: "Neon Genesis Evangelion",
        imageUrl: "/draft/evangelion/rei.jpeg",
        stats: {
            leadership: 65,
            power: 88,
            utility: 82,
            speed: 72,
            iq: 82,
            defense: 88,
        },
    },
    // Berserk
    {
        id: "guts",
        name: "Guts",
        anime: "Berserk",
        imageUrl: "/draft/berserk/guts.avif",
        stats: {
            leadership: 85,
            power: 95,
            utility: 55,
            speed: 85,
            iq: 82,
            defense: 95,
        },
        dynamicDuos: [
            {
                partnerId: "griffith",
                tier: "Dynamic",
                revealImageUrl: "/draft/dynamic-duos/guts_griffith.png",
            },
        ],
    },
    {
        id: "griffith",
        name: "Griffith",
        anime: "Berserk",
        imageUrl: "/draft/berserk/griffith.jpeg",
        stats: {
            leadership: 99,
            power: 97,
            utility: 99,
            speed: 92,
            iq: 99,
            defense: 90,
        },
    },
    // Hell's Paradise
    {
        id: "gabimaru",
        name: "Gabimaru",
        anime: "Hell's Paradise",
        imageUrl: "/draft/hellsparadise/gabimaru.jpg",
        stats: {
            leadership: 73,
            power: 84,
            utility: 86,
            speed: 93,
            iq: 84,
            defense: 99,
        },
        dynamicDuos: [
            {
                partnerId: "yamada-asaemon-sagiri",
                tier: "Linked",
                revealImageUrl: "/draft/dynamic-duos/gabimaru_sagiri.avif",
            },
        ],
    },
    {
        id: "yamada-asaemon-sagiri",
        name: "Yamada Asaemon Sagiri",
        anime: "Hell's Paradise",
        imageUrl: "/draft/hellsparadise/sagiri.jpg",
        stats: {
            leadership: 88,
            power: 83,
            utility: 78,
            speed: 85,
            iq: 88,
            defense: 82,
        },
    },
    // Cyberpunk Edgerunners
    {
        id: "david-martinez",
        name: "David Martinez",
        anime: "Cyberpunk: Edgerunners",
        imageUrl: "/draft/cyberpunk/david.jpg",
        stats: {
            leadership: 88,
            power: 88,
            utility: 78,
            speed: 94,
            iq: 75,
            defense: 88,
        },
        dynamicDuos: [
            {
                partnerId: "lucy-kushinada",
                tier: "Linked",
                revealImageUrl: "/draft/dynamic-duos/david_lucy.avif",
            },
        ],
    },
    {
        id: "lucy-kushinada",
        name: "Lucy",
        anime: "Cyberpunk: Edgerunners",
        imageUrl: "/draft/cyberpunk/lucy.webp",
        stats: {
            leadership: 72,
            power: 72,
            utility: 97,
            speed: 88,
            iq: 94,
            defense: 65,
        },
    },
    {
        id: "rebecca",
        name: "Rebecca",
        anime: "Cyberpunk: Edgerunners",
        imageUrl: "/draft/cyberpunk/rebecca.png",
        stats: {
            leadership: 62,
            power: 80,
            utility: 55,
            speed: 82,
            iq: 65,
            defense: 72,
        },
    },
    {
        id: "adam-smasher",
        name: "Adam Smasher",
        anime: "Cyberpunk: Edgerunners",
        imageUrl: "/draft/cyberpunk/adamsmasher.png",
        stats: {
            leadership: 72,
            power: 96,
            utility: 88,
            speed: 90,
            iq: 82,
            defense: 98,
        },
    },
    // Soul Eater
    {
        id: "maka-albarn",
        name: "Maka Albarn",
        anime: "Soul Eater",
        imageUrl: "/draft/souleater/maka.webp",
        stats: {
            leadership: 88,
            power: 86,
            utility: 92,
            speed: 86,
            iq: 92,
            defense: 82,
        },
        dynamicDuos: [
            {
                partnerId: "soul-evans",
                tier: "Dynamic",
                revealImageUrl: "/draft/dynamic-duos/soul_maka.jpg",
            },
        ],
    },
    {
        id: "soul-evans",
        name: "Soul Evans",
        anime: "Soul Eater",
        imageUrl: "/draft/souleater/soul.webp",
        stats: {
            leadership: 70,
            power: 84,
            utility: 92,
            speed: 80,
            iq: 78,
            defense: 85,
        },
    },
    {
        id: "black-star",
        name: "Black☆Star",
        anime: "Soul Eater",
        imageUrl: "/draft/souleater/blackstar.webp",
        stats: {
            leadership: 82,
            power: 94,
            utility: 72,
            speed: 97,
            iq: 65,
            defense: 92,
        },
        dynamicDuos: [
            {
                partnerId: "tsubaki-nakatsukasa",
                tier: "Linked",
                revealImageUrl: "/draft/dynamic-duos/blackstar_tsubaki.webp",
            },
        ],
    },
    {
        id: "tsubaki-nakatsukasa",
        name: "Tsubaki Nakatsukasa",
        anime: "Soul Eater",
        imageUrl: "/draft/souleater/tsubaki.jpg",
        stats: {
            leadership: 78,
            power: 82,
            utility: 96,
            speed: 86,
            iq: 84,
            defense: 82,
        },
    },
    {
        id: "death-the-kid",
        name: "Death the Kid",
        anime: "Soul Eater",
        imageUrl: "/draft/souleater/kid.avif",
        stats: {
            leadership: 90,
            power: 94,
            utility: 92,
            speed: 92,
            iq: 90,
            defense: 90,
        },
        dynamicDuos: [
            {
                partnerId: "liz-thompson",
                tier: "Linked",
                revealImageUrl: "/draft/dynamic-duos/death_twins.webp",
            },
            {
                partnerId: "patty-thompson",
                tier: "Linked",
                revealImageUrl: "/draft/dynamic-duos/death_twins.webp",
            },
        ],

    },
    {
        id: "liz-thompson",
        name: "Liz Thompson",
        anime: "Soul Eater",
        imageUrl: "/draft/souleater/liz.webp",
        stats: {
            leadership: 75,
            power: 74,
            utility: 82,
            speed: 76,
            iq: 80,
            defense: 72,
        },
        dynamicDuos: [
            {
                partnerId: "patty-thompson",
                tier: "Linked",
                revealImageUrl: "/draft/dynamic-duos/death_twins.webp",
            },
        ],
    },
    {
        id: "patty-thompson",
        name: "Patty Thompson",
        anime: "Soul Eater",
        imageUrl: "/draft/souleater/patty.jpg",
        stats: {
            leadership: 45,
            power: 76,
            utility: 82,
            speed: 78,
            iq: 55,
            defense: 74,
        },
    },
    {
        id: "asura",
        name: "Asura",
        anime: "Soul Eater",
        imageUrl: "/draft/souleater/asura.jpg",
        stats: {
            leadership: 72,
            power: 98,
            utility: 96,
            speed: 94,
            iq: 88,
            defense: 98,
        },
    },
    // Blue Exorcist
    {
        id: "rin-okumura",
        name: "Rin Okumura",
        anime: "Blue Exorcist",
        imageUrl: "/draft/blueexorcist/rin.jpg",
        stats: {
            leadership: 88,
            power: 95,
            utility: 88,
            speed: 93,
            iq: 72,
            defense: 96,
        },
        dynamicDuos: [
            {
                partnerId: "yukio-okumura",
                tier: "Linked",
                revealImageUrl: "/draft/dynamic-duos/rin_yukio.jpg",
            },
        ],
    },
    {
        id: "yukio-okumura",
        name: "Yukio Okumura",
        anime: "Blue Exorcist",
        imageUrl: "/draft/blueexorcist/yukio.webp",
        stats: {
            leadership: 91,
            power: 84,
            utility: 92,
            speed: 85,
            iq: 96,
            defense: 82,
        },
    },
    // Dandadan
    {
        id: "okarun",
        name: "Okarun",
        anime: "Dandadan",
        imageUrl: "/draft/dandadan/okarun.webp",
        stats: {
            leadership: 69,
            power: 84,
            utility: 77,
            speed: 93,
            iq: 84,
            defense: 84,
        },
        dynamicDuos: [
            {
                partnerId: "momo-ayase",
                tier: "Linked",
                revealImageUrl: "/draft/dynamic-duos/momo_okarun.avif",
            },
        ],
    },
    {
        id: "momo-ayase",
        name: "Momo Ayase",
        anime: "Dandadan",
        imageUrl: "/draft/dandadan/momo.jpg",
        stats: {
            leadership: 80,
            power: 84,
            utility: 90,
            speed: 70,
            iq: 84,
            defense: 78,
        },
    },
    {
        id: "aira-shiratori",
        name: "Aira Shiratori",
        anime: "Dandadan",
        imageUrl: "/draft/dandadan/aira.webp",
        stats: {
            leadership: 62,
            power: 84,
            utility: 85,
            speed: 85,
            iq: 76,
            defense: 82,
        },
    },
    {
        id: "seiko-ayase",
        name: "Seiko Ayase",
        anime: "Dandadan",
        imageUrl: "/draft/dandadan/seiko.jpg",
        stats: {
            leadership: 86,
            power: 80,
            utility: 93,
            speed: 88,
            iq: 95,
            defense: 84,
        },
    },
    // Spy X Family
    {
        id: "loid-forger",
        name: "Loid Forger",
        anime: "Spy x Family",
        imageUrl: "/draft/spyxfamily/loid.jpg",
        stats: {
            leadership: 94,
            power: 78,
            utility: 75,
            speed: 80,
            iq: 94,
            defense: 73,
        },
    },
    {
        id: "anya-forger",
        name: "Anya Forger",
        anime: "Spy x Family",
        imageUrl: "/draft/spyxfamily/anya.webp",
        stats: {
            leadership: 40,
            power: 8,
            utility: 99,
            speed: 20,
            iq: 58,
            defense: 8,
        },
    },
    {
        id: "yor-forger",
        name: "Yor Forger",
        anime: "Spy x Family",
        imageUrl: "/draft/spyxfamily/yor.jpg",
        stats: {
            leadership: 69,
            power: 85,
            utility: 65,
            speed: 83,
            iq: 70,
            defense: 77,
        },
    },
    // Akame ga Kill!
    {
        id: "akame",
        name: "Akame",
        anime: "Akame ga Kill!",
        imageUrl: "/draft/akamegakill/akame.webp",
        stats: {
            leadership: 82,
            power: 94,
            utility: 92,
            speed: 98,
            iq: 88,
            defense: 84,
        },
    },
    {
        id: "tatsumi",
        name: "Tatsumi",
        anime: "Akame ga Kill!",
        imageUrl: "/draft/akamegakill/tatsumi.jpg",
        stats: {
            leadership: 90,
            power: 97,
            utility: 88,
            speed: 95,
            iq: 82,
            defense: 98,
        },
    },
    {
        id: "esdeath",
        name: "Esdeath",
        anime: "Akame ga Kill!",
        imageUrl: "/draft/akamegakill/esdeath.webp",
        stats: {
            leadership: 98,
            power: 95,
            utility: 98,
            speed: 95,
            iq: 95,
            defense: 90,
        },
    },
    // Gurren Lagann
    {
        id: "simon-gurren-lagann",
        name: "Simon",
        anime: "Gurren Lagann",
        imageUrl: "/draft/gurrenlagann/simon.webp",
        stats: {
            leadership: 95,
            power: 99,
            utility: 96,
            speed: 99,
            iq: 88,
            defense: 99,
        },
        rarity: {
            type: "Ultra",
            position: "Ace",
        },
        dynamicDuos: [
            {
                partnerId: "kamina",
                tier: "Iconic",
                revealImageUrl: "/draft/dynamic-duos/simon_kamina.webp",
            },
        ],
    },
    {
        id: "kamina",
        name: "Kamina",
        anime: "Gurren Lagann",
        imageUrl: "/draft/gurrenlagann/kamina.jpg",
        stats: {
            leadership: 99,
            power: 88,
            utility: 65,
            speed: 82,
            iq: 72,
            defense: 88,
        },
    },
];