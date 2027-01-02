import initialShayarisData from '../data/initial-shayaris.json';

export interface ShayariItem {
  id: number;
  slug: string;
  textHindi: string;
  textHinglish: string;
  lineCount: number;
  mood: string;
  isAdult: boolean;
  viewsCount: number;
  sharesCount: number;
  defaultBgUrl: string | null;
  categorySlug?: string;
  categoryName?: string;
  translations?: Record<string, { text: string; romanText?: string }>;
}

export interface CategoryItem {
  id: number;
  name: string;
  nameHindi: string;
  slug: string;
  isAdult: boolean;
  pexelsQuery: string;
  seoTitle: string;
  seoDesc: string;
  introText: string;
}

export const FALLBACK_CATEGORIES: CategoryItem[] = [
  {
    id: 1,
    name: '2 Line Heart Touching',
    nameHindi: '2 लाइन दिल को छूने वाली शायरी',
    slug: '2-line-heart-touching-shayari',
    isAdult: false,
    pexelsQuery: 'moody night rain aesthetic',
    seoTitle: '2 Line Heart Touching Shayari in Hindi & Hinglish | Vibears',
    seoDesc:
      'Best 2 line heart touching shayari in Hindi and Hinglish. Create HD WhatsApp status photo cards and 9:16 Instagram Reels free.',
    introText:
      'Dil ko chhoo lene wali 2-line Hindi aur Hinglish shayari — ek click mein copy karein ya apni photo par 9:16 Reel banayein.',
  },
  {
    id: 2,
    name: 'Love & Romantic',
    nameHindi: 'लव और रोमांटिक शायरी',
    slug: 'love-shayari-in-hindi-for-girlfriend',
    isAdult: false,
    pexelsQuery: 'romantic sunset couple silhouette',
    seoTitle: 'Love Shayari in Hindi & Hinglish for Girlfriend & Boyfriend | Vibears',
    seoDesc:
      'Read romantic love shayari in Hindi & Hinglish. Customize photo cards & download WhatsApp status reels instantly.',
    introText:
      'Apne pyaar ka izhaar karne ke liye sabse behtareen romantic shayari Hindi aur Hinglish dono mein.',
  },
  {
    id: 3,
    name: 'Sad & Bewafa',
    nameHindi: 'दर्द और बेवफा शायरी',
    slug: 'sad-bewafa-shayari-in-hindi',
    isAdult: false,
    pexelsQuery: 'lonely rain window dark',
    seoTitle: 'Sad & Bewafa Shayari in Hindi & Hinglish Status | Vibears',
    seoDesc:
      'Emotional sad shayari and bewafa status in Hindi & Hinglish with instant 9:16 Reel & Photo Card generator.',
    introText:
      'Toote dil aur tanhai ki gehri baatein — sad shayari status aur photo cards ke saath.',
  },
  {
    id: 4,
    name: 'Royal Attitude',
    nameHindi: 'रॉयल एटीट्यूड शायरी',
    slug: 'royal-attitude-shayari-in-hindi',
    isAdult: false,
    pexelsQuery: 'dark luxury neon car night',
    seoTitle: 'Royal Attitude Shayari in Hindi & Hinglish for Boys & Girls | Vibears',
    seoDesc:
      'Killer royal attitude shayari in Hindi & Hinglish. Make bold 9:16 status reels and Instagram posts.',
    introText:
      'Apne swag aur confidence ko dikhane ke liye royal attitude shayari Hindi aur Hinglish mein.',
  },
  {
    id: 5,
    name: 'Pati Patni & Couple',
    nameHindi: 'पति-पत्नी और कपल शायरी',
    slug: 'pati-patni-love-shayari-in-hindi',
    isAdult: false,
    pexelsQuery: 'warm cozy couple evening',
    seoTitle: 'Pati Patni Love & Funny Shayari in Hindi & Hinglish | Vibears',
    seoDesc:
      'Sweet and witty pati patni shayari in Hindi & Hinglish for WhatsApp status and anniversary cards.',
    introText:
      'Pati-patni ke pyare aur nok-jhok bhare rishte par khaas shayariyan.',
  },
  {
    id: 6,
    name: 'Boyfriend & Girlfriend',
    nameHindi: 'बॉयफ्रेंड-गर्लफ्रेंड शायरी',
    slug: 'boyfriend-girlfriend-shayari',
    isAdult: false,
    pexelsQuery: 'cute couple holding hands evening',
    seoTitle: 'Boyfriend Girlfriend Romantic Shayari in Hindi & Hinglish | Vibears',
    seoDesc:
      'Cute and romantic BF GF shayari in Hindi & Hinglish for WhatsApp status and Instagram Reels.',
    introText:
      'GF aur BF ke liye pyar bhari, cute aur dil jeet lene wali shayariyan.',
  },
  {
    id: 7,
    name: 'Dosti & Yaari',
    nameHindi: 'दोस्ती और यारी शायरी',
    slug: 'dosti-friendship-shayari',
    isAdult: false,
    pexelsQuery: 'friends sunset silhouette',
    seoTitle: 'Dosti & Friendship Shayari in Hindi & Hinglish | Vibears',
    seoDesc:
      'True friendship and yaari shayari in Hindi & Hinglish. Create WhatsApp status cards for your best friends.',
    introText:
      'Sacche doston aur yaari ke naam dil se likhi dosti shayari.',
  },
  {
    id: 8,
    name: 'Good Morning & Night',
    nameHindi: 'गुड मॉर्निंग और गुड नाइट शायरी',
    slug: 'good-morning-good-night-shayari',
    isAdult: false,
    pexelsQuery: 'sunrise coffee aesthetic',
    seoTitle: 'Good Morning & Good Night Shayari in Hindi & Hinglish | Vibears',
    seoDesc:
      'Fresh Good Morning and sweet Good Night shayari in Hindi & Hinglish for daily WhatsApp status.',
    introText:
      'Har subah aur raat ko khaas banane wali Good Morning & Good Night shayari.',
  },
  {
    id: 9,
    name: 'Motivational & Life',
    nameHindi: 'मोटिवेशनल और ज़िंदगी शायरी',
    slug: 'motivational-success-shayari',
    isAdult: false,
    pexelsQuery: 'mountain peak sunrise dark',
    seoTitle: 'Motivational & Life Success Shayari in Hindi & Hinglish | Vibears',
    seoDesc:
      'Inspiring motivational and zindagi shayari in Hindi & Hinglish for WhatsApp status and Reels.',
    introText:
      'Hausla badhane aur zindagi mein aage badhne ki prerna dene wali motivational shayari.',
  },
  {
    id: 10,
    name: 'Maa Baap & Family',
    nameHindi: 'माँ-बाप और परिवार शायरी',
    slug: 'maa-baap-family-shayari',
    isAdult: false,
    pexelsQuery: 'warm family home light',
    seoTitle: 'Maa Baap & Family Emotional Shayari in Hindi & Hinglish | Vibears',
    seoDesc:
      'Heart-touching Maa, Papa, and family shayari in Hindi & Hinglish.',
    introText:
      'Maa-baap ke pyaar aur parivaar ke rishton ko samarpit bhavuk shayari.',
  },
  {
    id: 11,
    name: 'Festival & Special Days',
    nameHindi: 'त्योहार और स्पेशल डेज़ शायरी',
    slug: 'festival-wishes-shayari',
    isAdult: false,
    pexelsQuery: 'diwali lights bokeh night',
    seoTitle: 'Festival Wishes Shayari (Diwali, Holi, Eid, Valentine) | Vibears',
    seoDesc:
      'Best festival shayari wishes in Hindi & Hinglish for Diwali, Holi, Eid, Valentine Week & New Year.',
    introText:
      'Har tyohar aur khaas mauke par bhejne ke liye shandaar wishes shayari.',
  },
  {
    id: 12,
    name: 'Breakup & Tanhai',
    nameHindi: 'ब्रेकअप और तन्हाई शायरी',
    slug: 'breakup-dard-shayari',
    isAdult: false,
    pexelsQuery: 'dark street night rain',
    seoTitle: 'Breakup & Tanhai Dard Shayari in Hindi & Hinglish | Vibears',
    seoDesc:
      'Deep breakup and tanhai shayari in Hindi & Hinglish for emotional WhatsApp status & Reels.',
    introText:
      'Judai, breakup aur tanhai ke ehsaas ko bayaan karne wali dard bhari shayari.',
  },
  {
    id: 17,
    name: 'Funny & Comedy',
    nameHindi: 'फनी और कॉमेडी शायरी',
    slug: 'funny-comedy-shayari-in-hindi',
    isAdult: false,
    pexelsQuery: 'colorful neon party aesthetic',
    seoTitle: 'Funny & Comedy Shayari in Hindi & Hinglish Jokes | Vibears',
    seoDesc:
      'Hilarious funny and comedy shayari in Hindi & Hinglish for friends, WhatsApp groups, and Instagram Reels.',
    introText:
      'Hansi-mazaak aur doston ke saath share karne ke liye sabse mazedaar funny & comedy shayari.',
  },
  {
    id: 18,
    name: 'Hindi Poems & Nazm (10 Line)',
    nameHindi: 'हिंदी कविता और नज़्म (10 लाइन)',
    slug: 'hindi-poems-kavita-shayari',
    isAdult: false,
    pexelsQuery: 'aesthetic starry night sky moon',
    seoTitle: 'Hindi Poems, Kavita & Nazm (Up to 10 Lines) in Hindi & Hinglish | Vibears',
    seoDesc:
      'Read soulful 6 to 10 line Hindi poems, kavita, and nazm in Devanagari and Hinglish. Turn poems into 9:16 Reels.',
    introText:
      'Dil ko chhoo lene wali 6 se 10 line ki khoobsurat Hindi & Hinglish poems aur nazmein.',
  },
  {
    id: 19,
    name: 'Alone & Emotional',
    nameHindi: 'अकेलापन और इमोशनल शायरी',
    slug: 'alone-emotional-shayari-in-hindi',
    isAdult: false,
    pexelsQuery: 'misty forest night alone',
    seoTitle: 'Alone & Emotional Shayari in Hindi & Hinglish Status | Vibears',
    seoDesc:
      'Deep alone and emotional shayari in Hindi & Hinglish for WhatsApp status and moody 9:16 Reels.',
    introText:
      'Akelepan aur khamosh jazbaaton ko bayaan karne wali gehri emotional shayari.',
  },
  {
    id: 20,
    name: 'Desh Bhakti & Patriotic',
    nameHindi: 'देश भक्ति शायरी',
    slug: 'desh-bhakti-patriotic-shayari',
    isAdult: false,
    pexelsQuery: 'india flag tricolor sky',
    seoTitle: 'Desh Bhakti Shayari in Hindi & Hinglish | Patriotic Status | Vibears',
    seoDesc:
      'Proud Desh Bhakti and patriotic shayari in Hindi & Hinglish for Republic Day, Independence Day & status.',
    introText:
      'Watan se mohabbat aur garv jagane wali Desh Bhakti shayari Hindi aur Hinglish mein.',
  },
  {
    id: 21,
    name: 'Birthday & Anniversary',
    nameHindi: 'जन्मदिन और सालगिरह शायरी',
    slug: 'birthday-anniversary-shayari',
    isAdult: false,
    pexelsQuery: 'birthday celebration sparklers night',
    seoTitle: 'Birthday & Anniversary Shayari Wishes in Hindi & Hinglish | Vibears',
    seoDesc:
      'Best Happy Birthday and Marriage Anniversary shayari wishes in Hindi & Hinglish with photo cards.',
    introText:
      'Apno ke Birthday aur Anniversary ko khaas banane ke liye pyaari wishes shayari.',
  },
  {
    id: 22,
    name: 'Classic Urdu & Ghalib',
    nameHindi: 'क्लासिक उर्दू और ग़ालिब शायरी',
    slug: 'classic-urdu-ghalib-shayari',
    isAdult: false,
    pexelsQuery: 'vintage library candle aesthetic',
    seoTitle: 'Classic Urdu & Mirza Ghalib Style Shayari in Hindi & Hinglish | Vibears',
    seoDesc:
      'Timeless classic Urdu sher and Ghalib-inspired shayari in Hindi & Hinglish.',
    introText:
      'Mirza Ghalib aur classic Urdu adab ke andaaz mein gehri aur lajawab shayariyan.',
  },
  {
    id: 23,
    name: 'Instagram Captions & Bio',
    nameHindi: 'इंस्टाग्राम कैप्शन और बायो शायरी',
    slug: 'instagram-captions-shayari-hindi',
    isAdult: false,
    pexelsQuery: 'aesthetic neon portrait street',
    seoTitle: 'Instagram Captions & Bio Shayari in Hindi & Hinglish | Vibears',
    seoDesc:
      'Trending 1-line and 2-line Instagram captions, reels bio, and aesthetic status in Hindi & Hinglish.',
    introText:
      'Instagram Reels aur Posts ke liye sabse trending Hindi & Hinglish captions aur bio lines.',
  },
  {
    id: 24,
    name: 'Mahadev & Bhakti',
    nameHindi: 'महादेव और भक्ति शायरी',
    slug: 'mahadev-bhakti-shayari-hindi',
    isAdult: false,
    pexelsQuery: 'himalaya mountains misty sunrise',
    seoTitle: 'Mahadev, Mahakal & Bhakti Shayari Status in Hindi & Hinglish | Vibears',
    seoDesc:
      'Powerful Mahadev, Bholenath, and Mahakal status shayari in Hindi & Hinglish for WhatsApp & Reels.',
    introText:
      'Har Har Mahadev — Bholenath aur Mahakal bhakti par dil ko chhoo lene wale status.',
  },
  {
    id: 25,
    name: 'Miss You & Yaad',
    nameHindi: 'मिस यू और याद शायरी',
    slug: 'miss-you-yaad-shayari-hindi',
    isAdult: false,
    pexelsQuery: 'rainy night window city lights',
    seoTitle: 'Miss You & Yaad Shayari in Hindi & Hinglish | Vibears',
    seoDesc:
      'Emotional Miss You and Teri Yaad shayari in Hindi & Hinglish for WhatsApp status and Reels.',
    introText:
      'Kisi khaas ki yaad aur dooriyon ke ehsaas par dil se likhi Miss You shayari.',
  },
  {
    id: 29,
    name: 'Zindagi & Haqeeqat',
    nameHindi: 'ज़िंदगी और हक़ीक़त शायरी',
    slug: 'zindagi-haqeeqat-shayari-hindi',
    isAdult: false,
    pexelsQuery: 'misty mountain dawn solitude',
    seoTitle: 'Zindagi & Haqeeqat 2 to 6 Line Shayari in Hindi & Hinglish | Vibears',
    seoDesc:
      'Deep 2 to 6 line Zindagi and Haqeeqat shayari in Hindi & Hinglish about life, truth, and experience.',
    introText:
      'Zindagi ke tajurbe aur kadvi-meethi haqeeqat par 2 se 6 line ki gehri shayariyan.',
  },
  {
    id: 30,
    name: 'Ek Tarfa Pyaar',
    nameHindi: 'एक तरफ़ा प्यार शायरी',
    slug: 'one-sided-love-shayari-hindi',
    isAdult: false,
    pexelsQuery: 'lone silhouette sunset evening',
    seoTitle: 'Ek Tarfa Pyaar (One-Sided Love) 2-6 Line Shayari in Hindi & Hinglish | Vibears',
    seoDesc:
      'Heart-touching 2 to 6 line Ek Tarfa Pyaar (one-sided love) shayari in Hindi & Hinglish.',
    introText:
      'Bina izhaar kiye dil mein chhupe ek tarfa pyaar ke jazbaat — 2 se 6 line shayari.',
  },
  {
    id: 32,
    name: 'Birthday: Wife & Husband',
    nameHindi: 'जन्मदिन शायरी (पति-पत्नी)',
    slug: 'birthday-wishes-wife-husband-hindi',
    isAdult: false,
    pexelsQuery: 'romantic birthday candle couple',
    seoTitle: 'Happy Birthday Wishes & Shayari for Wife & Husband in Hindi & Hinglish | Vibears',
    seoDesc:
      'Romantic and heart-touching Happy Birthday wishes, quotes, and shayari for Wife and Husband in Hindi & Hinglish.',
    introText:
      'Apne life partner (Husband ya Wife) ke birthday ko khaas banane ke liye romantic birthday wishes aur shayari.',
  },
  {
    id: 33,
    name: 'Birthday: GF & BF',
    nameHindi: 'जन्मदिन शायरी (GF-BF)',
    slug: 'birthday-wishes-gf-bf-hindi',
    isAdult: false,
    pexelsQuery: 'cute couple birthday celebration',
    seoTitle: 'Happy Birthday Wishes & Shayari for Girlfriend & Boyfriend in Hindi | Vibears',
    seoDesc:
      'Sweet and romantic Happy Birthday wishes, quotes, and shayari for GF and BF in Hindi & Hinglish.',
    introText:
      'Girlfriend aur Boyfriend ke liye pyaar bhari Happy Birthday wishes, quotes aur status shayari.',
  },
  {
    id: 34,
    name: 'Birthday: Brother, Sister & Friends',
    nameHindi: 'जन्मदिन शायरी (भाई-बहन-दोस्त)',
    slug: 'birthday-wishes-brother-sister-friends',
    isAdult: false,
    pexelsQuery: 'friends birthday party sparklers',
    seoTitle: 'Happy Birthday Wishes for Brother, Sister & Best Friends in Hindi | Vibears',
    seoDesc:
      'Best Happy Birthday wishes, funny quotes, and shayari for Brother, Sister, and Friends in Hindi & Hinglish.',
    introText:
      'Bhai, Behan aur Best Friends ke birthday par bhejne ke liye dil se likhi wishes aur funny quotes.',
  },
  {
    id: 37,
    name: 'Christmas Day Wishes & Shayari',
    nameHindi: 'क्रिसमस शायरी व शुभकामनाएं',
    slug: 'christmas-wishes-shayari-hindi',
    isAdult: false,
    pexelsQuery: 'christmas tree lights winter celebration',
    seoTitle: 'Merry Christmas Wishes, Quotes & Shayari in Hindi | Vibears',
    seoDesc:
      'Heartwarming Merry Christmas wishes, festive quotes, and shayari in Hindi & Hinglish for family, friends, and loved ones.',
    introText:
      'Merry Christmas! Apno, doston aur loved ones ko bhejne ke liye khushiyon bhari Christmas shayari aur festive wishes.',
  },
  {
    id: 38,
    name: 'New Year Wishes & Shayari',
    nameHindi: 'नए साल की शायरी',
    slug: 'new-year-wishes-shayari-hindi',
    isAdult: false,
    pexelsQuery: 'new year fireworks celebration midnight',
    seoTitle: 'Happy New Year Wishes, Quotes & Shayari in Hindi | Vibears',
    seoDesc:
      'Best Happy New Year wishes, inspirational quotes, and romantic shayari in Hindi & Hinglish to welcome the new year.',
    introText:
      'Naye saal ki nayi shuruwat ke liye dil ko chhoo lene wali Happy New Year shayari, quotes aur wishes.',
  },
  {
    id: 41,
    name: 'Lohri & Makar Sankranti Wishes',
    nameHindi: 'लोहड़ी व मकर संक्रांति शायरी',
    slug: 'lohri-makar-sankranti-wishes-hindi',
    isAdult: false,
    pexelsQuery: 'bonfire festival celebration warm lights',
    seoTitle: 'Happy Lohri & Makar Sankranti Wishes, Shayari in Hindi | Vibears',
    seoDesc:
      'Warm Happy Lohri and Makar Sankranti wishes, kite festival quotes, and Punjabi-Hindi shayari for family & friends.',
    introText:
      'Lohri ki aag aur Makar Sankranti ki patangon ke sang apno ko bhejne ke liye pyari festive wishes aur shayari.',
  },
  // 18+ Spicy Categories
  {
    id: 13,
    name: 'Naughty & Flirty 18+',
    nameHindi: 'नॉटी और फ्लर्टी शायरी 18+',
    slug: 'naughty-flirty-shayari-hindi',
    isAdult: true,
    pexelsQuery: 'velvet dark neon abstract',
    seoTitle: 'Naughty & Flirty 18+ Shayari in Hindi & Hinglish | SpicyShayari',
    seoDesc:
      'Bold, witty, and double-meaning 18+ naughty shayari in Hindi & Hinglish. Strictly for adults (18+).',
    introText:
      'Sirf adults (18+) ke liye — witty, flirty aur double-meaning shayariyan dark neon card studio ke saath.',
  },
  {
    id: 14,
    name: 'Double Meaning 18+',
    nameHindi: 'डबल मीनिंग शायरी 18+',
    slug: 'double-meaning-shayari-hindi',
    isAdult: true,
    pexelsQuery: 'crimson neon abstract',
    seoTitle: 'Double Meaning 18+ Shayari in Hindi & Hinglish | SpicyShayari',
    seoDesc:
      'Clever double-meaning 18+ shayari in Hindi & Hinglish for adult humor and late-night status.',
    introText:
      'Mazedaar aur teekhi double-meaning 18+ shayariyan (sirf adults ke liye).',
  },
  {
    id: 15,
    name: 'Late Night Romantic 18+',
    nameHindi: 'लेट नाइट रोमांटिक शायरी 18+',
    slug: 'late-night-romantic-18-plus',
    isAdult: true,
    pexelsQuery: 'dark bedroom neon glow',
    seoTitle: 'Late Night Romantic 18+ Shayari in Hindi & Hinglish | SpicyShayari',
    seoDesc:
      'Intimate and bold late-night romantic 18+ shayari in Hindi & Hinglish for couples.',
    introText:
      'Raat ki gehraai aur bold romance par aadharit 18+ late-night shayari.',
  },
  {
    id: 16,
    name: 'Non-Veg & Funny 18+',
    nameHindi: 'नॉन-वेज और फनी शायरी 18+',
    slug: 'non-veg-funny-shayari-hindi',
    isAdult: true,
    pexelsQuery: 'neon party dark',
    seoTitle: 'Non-Veg & Funny 18+ Shayari in Hindi & Hinglish | SpicyShayari',
    seoDesc:
      'Hilarious non-veg and adult funny shayari in Hindi & Hinglish for friends.',
    introText:
      'Doston ke group mein masti ke liye non-veg aur funny 18+ shayariyan.',
  },
  {
    id: 26,
    name: 'Hot Husband & Wife 18+',
    nameHindi: 'हॉट पति-पत्नी रोमांटिक 18+',
    slug: 'hot-husband-wife-romantic-18-plus',
    isAdult: true,
    pexelsQuery: 'velvet crimson candle dark',
    seoTitle: 'Hot Husband Wife Romantic 18+ Shayari in Hindi & Hinglish | SpicyShayari',
    seoDesc:
      'Bold, passionate, and spicy 18+ husband wife romantic shayari in Hindi & Hinglish.',
    introText:
      'Pati-patni ke beech bold, passionate aur spicy romance ke liye 18+ shayariyan.',
  },
  {
    id: 27,
    name: 'GF BF Hot & Bold 18+',
    nameHindi: 'गर्लफ्रेंड-बॉयफ्रेंड हॉट शायरी 18+',
    slug: 'gf-bf-hot-bold-shayari-18-plus',
    isAdult: true,
    pexelsQuery: 'dark neon red couple',
    seoTitle: 'GF BF Hot & Bold 18+ Shayari in Hindi & Hinglish | SpicyShayari',
    seoDesc:
      'Steamy, flirty, and bold 18+ girlfriend boyfriend shayari in Hindi & Hinglish.',
    introText:
      'GF aur BF ke liye bold, teasing aur spicy 18+ romantic shayari.',
  },
  {
    id: 28,
    name: 'Suhagraat & Honeymoon 18+',
    nameHindi: 'सुहागरात और हनीमून शायरी 18+',
    slug: 'suhagraat-honeymoon-shayari-18-plus',
    isAdult: true,
    pexelsQuery: 'rose petals candle night',
    seoTitle: 'Suhagraat & Honeymoon Romantic 18+ Shayari in Hindi & Hinglish | SpicyShayari',
    seoDesc:
      'Intimate, sensual, and romantic 18+ Suhagraat & Honeymoon shayari in Hindi & Hinglish.',
    introText:
      'Nayi shaadi, suhagraat aur honeymoon ki raat ke liye bold aur sensual 18+ shayari.',
  },
  {
    id: 31,
    name: 'Midnight Cravings 18+',
    nameHindi: 'मिडनाइट क्रेविंग्स 18+',
    slug: 'intimate-midnight-cravings-18-plus',
    isAdult: true,
    pexelsQuery: 'crimson dark neon night',
    seoTitle: 'Midnight Cravings 18+ Bold 2-6 Line Shayari in Hindi & Hinglish | SpicyShayari',
    seoDesc:
      'Sensual 2 to 6 line late-night bold & romantic 18+ shayari in Hindi & Hinglish.',
    introText:
      'Aadhi raat ke jazbaat aur bold khwahishon par 2 se 6 line ki 18+ shayariyan.',
  },
  {
    id: 35,
    name: 'Spicy Birthday: GF & BF 18+',
    nameHindi: 'स्पाइसी बर्थडे शायरी (GF-BF 18+)',
    slug: 'spicy-birthday-wishes-gf-bf-18-plus',
    isAdult: true,
    pexelsQuery: 'crimson dark neon romantic',
    seoTitle: 'Spicy & Naughty 18+ Birthday Wishes for GF & BF in Hindi & Hinglish | SpicyShayari',
    seoDesc:
      'Bold, flirty, and naughty 18+ Happy Birthday wishes & quotes for Girlfriend and Boyfriend.',
    introText:
      'GF aur BF ke birthday par thoda bold, flirty aur naughty andaaz mein 18+ birthday wishes.',
  },
  {
    id: 36,
    name: 'Hot Birthday: Husband & Wife 18+',
    nameHindi: 'हॉट बर्थडे शायरी (पति-पत्नी 18+)',
    slug: 'hot-birthday-wishes-husband-wife-18-plus',
    isAdult: true,
    pexelsQuery: 'velvet red candle night',
    seoTitle: 'Hot & Bold 18+ Birthday Wishes for Husband & Wife in Hindi | SpicyShayari',
    seoDesc:
      'Passionate, sensual, and spicy 18+ Happy Birthday wishes & shayari for Husband and Wife.',
    introText:
      'Husband aur Wife ke liye passionate, teasing aur spicy 18+ birthday wishes aur romantic quotes.',
  },
  {
    id: 39,
    name: 'Naughty Christmas Wishes 18+',
    nameHindi: 'नॉटी क्रिसमस शायरी 18+',
    slug: 'spicy-christmas-wishes-18-plus',
    isAdult: true,
    pexelsQuery: 'cozy winter night red lights',
    seoTitle: 'Naughty & Spicy 18+ Christmas Wishes & Shayari in Hindi | SpicyShayari',
    seoDesc:
      'Flirty, bold, and naughty 18+ Christmas wishes & winter romance shayari in Hindi & Hinglish for couples.',
    introText:
      'Sard Christmas night ko aur bhi garam karne ke liye flirty, naughty aur bold 18+ Christmas wishes aur shayari.',
  },
  {
    id: 40,
    name: 'Spicy New Year Wishes 18+',
    nameHindi: 'स्पाइसी न्यू ईयर शायरी 18+',
    slug: 'spicy-new-year-wishes-18-plus',
    isAdult: true,
    pexelsQuery: 'midnight party champagne dark neon',
    seoTitle: 'Spicy & Bold 18+ Happy New Year Wishes & Shayari in Hindi | SpicyShayari',
    seoDesc:
      'Sensual, flirty, and bold 18+ Happy New Year midnight wishes & shayari in Hindi & Hinglish for partners.',
    introText:
      'Midnight countdown aur naye saal ki pehli raat ke liye teasing, passionate aur bold 18+ New Year wishes.',
  },
];

export const FALLBACK_SHAYARIS: ShayariItem[] =
  initialShayarisData as ShayariItem[];
