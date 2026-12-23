import { PackingItem, ItemStatus, TripData } from '../App';

export function getPackingItems(): PackingItem[] {
  return [
    // ===== ESSENTIALS =====

    // Dokumente
    { id: 'passport', name: 'Reisepass', category: 'Dokumente', status: 'pending', activities: [], weather: 'all' },
    { id: 'drivers-license', name: 'Führerschein', category: 'Dokumente', status: 'pending', activities: [], weather: 'all' },
    { id: 'tickets', name: 'Reisedokumente/Tickets', category: 'Dokumente', status: 'pending', activities: [], weather: 'all' },
    { id: 'insurance', name: 'Versicherungskarte', category: 'Dokumente', status: 'pending', activities: [], weather: 'all' },
    { id: 'vaccination', name: 'Impfausweis', category: 'Dokumente', status: 'pending', activities: [], weather: 'all' },
    { id: 'wallet', name: 'Portemonnaie', category: 'Dokumente', status: 'pending', activities: [], weather: 'all' },
    { id: 'house-key', name: 'Hausschlüssel', category: 'Dokumente', status: 'pending', activities: [], weather: 'all' },
    { id: 'credit-cards', name: 'Kreditkarten', category: 'Dokumente', status: 'pending', activities: [], weather: 'all' },
    { id: 'emergency-contacts', name: 'Notfallkontakte', category: 'Dokumente', status: 'pending', activities: [], weather: 'all' },
    { id: 'notebook', name: 'Notizbuch', category: 'Dokumente', status: 'pending', activities: [], weather: 'all' },
    { id: 'travel-guide', name: 'Reiseführer/Karten', category: 'Dokumente', status: 'pending', activities: [], weather: 'all' },
    { id: 'vouchers', name: 'Gutscheine', category: 'Dokumente', status: 'pending', activities: [], weather: 'all' },

    // Kleidung - Basis
    { id: 'underwear', name: 'Unterwäsche', category: 'Kleidung', status: 'pending', activities: [], weather: 'all' },
    { id: 'bras', name: 'BHs', category: 'Kleidung', status: 'pending', activities: [], weather: 'all', gender: 'female' },
    { id: 'socks', name: 'Socken', category: 'Kleidung', status: 'pending', activities: [], weather: 'all' },
    { id: 'tshirts', name: 'T-Shirts', category: 'Kleidung', status: 'pending', activities: [], weather: 'all' },
    { id: 'pants', name: 'Hosen', category: 'Kleidung', status: 'pending', activities: [], weather: 'all' },
    { id: 'sweatshirt', name: 'Sweatshirt/Hoodie', category: 'Kleidung', status: 'pending', activities: [], weather: 'all' },
    { id: 'light-jacket', name: 'Leichte Jacke', category: 'Kleidung', status: 'pending', activities: [], weather: 'all' },
    { id: 'jacket', name: 'Jacke', category: 'Kleidung', status: 'pending', activities: [], weather: 'all' },
    { id: 'pullover', name: 'Pullover', category: 'Kleidung', status: 'pending', activities: [], weather: 'all' },
    { id: 'dress-skirt', name: 'Rock/Kleid', category: 'Kleidung', status: 'pending', activities: [], weather: 'all', gender: 'female' },
    { id: 'belt', name: 'Gürtel', category: 'Kleidung', status: 'pending', activities: [], weather: 'all' },
    { id: 'sleepwear', name: 'Schlafanzug', category: 'Kleidung', status: 'pending', activities: [], weather: 'all' },
    { id: 'shoes', name: 'Schuhe', category: 'Kleidung', status: 'pending', activities: [], weather: 'all' },
    { id: 'slippers', name: 'Hausschuhe', category: 'Kleidung', status: 'pending', activities: [], weather: 'all' },
    { id: 'elegant-outfit', name: 'Elegante Kleidung', category: 'Kleidung', status: 'pending', activities: [], weather: 'all' },
    { id: 'swimsuit', name: 'Badehose/Badeanzug', category: 'Kleidung', status: 'pending', activities: [], weather: 'all' },
    { id: 'rain-jacket', name: 'Regenjacke', category: 'Kleidung', status: 'pending', activities: [], weather: 'all' },

    // Necessaire
    { id: 'toothbrush', name: 'Zahnbürste', category: 'Necessaire', status: 'pending', activities: [], weather: 'all' },
    { id: 'toothpaste', name: 'Zahnpasta', category: 'Necessaire', status: 'pending', activities: [], weather: 'all' },
    { id: 'mouthwash', name: 'Mundspülung', category: 'Necessaire', status: 'pending', activities: [], weather: 'all' },
    { id: 'dental-floss', name: 'Zahnseide', category: 'Necessaire', status: 'pending', activities: [], weather: 'all' },
    { id: 'hairbrush', name: 'Haarbürste', category: 'Necessaire', status: 'pending', activities: [], weather: 'all' },
    { id: 'shampoo', name: 'Shampoo', category: 'Necessaire', status: 'pending', activities: [], weather: 'all' },
    { id: 'conditioner', name: 'Conditioner', category: 'Necessaire', status: 'pending', activities: [], weather: 'all' },
    { id: 'soap', name: 'Duschgel', category: 'Necessaire', status: 'pending', activities: [], weather: 'all' },
    { id: 'body-lotion', name: 'Body Lotion', category: 'Necessaire', status: 'pending', activities: [], weather: 'all' },
    { id: 'deodorant', name: 'Deo', category: 'Necessaire', status: 'pending', activities: [], weather: 'all' },
    { id: 'face-cleanser', name: 'Gesichtsreiniger', category: 'Necessaire', status: 'pending', activities: [], weather: 'all' },
    { id: 'day-cream', name: 'Tagescreme', category: 'Necessaire', status: 'pending', activities: [], weather: 'all' },
    { id: 'lip-balm', name: 'Lippenpflege', category: 'Necessaire', status: 'pending', activities: [], weather: 'all' },
    { id: 'tampons', name: 'Tampons/Binden', category: 'Necessaire', status: 'pending', activities: [], weather: 'all', gender: 'female' },
    { id: 'tissues', name: 'Taschentücher', category: 'Necessaire', status: 'pending', activities: [], weather: 'all' },
    { id: 'sunscreen', name: 'Sonnencreme', category: 'Necessaire', status: 'pending', activities: [], weather: 'warm' },
    { id: 'aftersun', name: 'Aftersun', category: 'Necessaire', status: 'pending', activities: [], weather: 'warm' },
    { id: 'perfume', name: 'Parfüm', category: 'Necessaire', status: 'pending', activities: [], weather: 'all' },
    { id: 'cotton-swabs', name: 'Wattestäbchen', category: 'Necessaire', status: 'pending', activities: [], weather: 'all' },
    { id: 'cotton-pads', name: 'Wattepads', category: 'Necessaire', status: 'pending', activities: [], weather: 'all', gender: 'female' },
    { id: 'tweezers', name: 'Pinzette', category: 'Necessaire', status: 'pending', activities: [], weather: 'all' },
    { id: 'jewelry', name: 'Schmuck/Ohrringe', category: 'Necessaire', status: 'pending', activities: [], weather: 'all', gender: 'female' },
    { id: 'wedding-ring', name: 'Ehering', category: 'Necessaire', status: 'pending', activities: [], weather: 'all' },
    { id: 'hand-cream', name: 'Handcreme', category: 'Necessaire', status: 'pending', activities: [], weather: 'all' },
    { id: 'hair-ties', name: 'Haargummi', category: 'Necessaire', status: 'pending', activities: [], weather: 'all', gender: 'female' },
    { id: 'hair-clips', name: 'Haarklammern', category: 'Necessaire', status: 'pending', activities: [], weather: 'all', gender: 'female' },
    { id: 'razor', name: 'Rasierer', category: 'Necessaire', status: 'pending', activities: [], weather: 'all', gender: 'male' },
    { id: 'aftershave', name: 'Aftershave/Rasierwasser', category: 'Necessaire', status: 'pending', activities: [], weather: 'all', gender: 'male' },
    { id: 'makeup', name: 'Make-up', category: 'Necessaire', status: 'pending', activities: [], weather: 'all', gender: 'female' },
    { id: 'mascara', name: 'Wimperntusche/Mascara', category: 'Necessaire', status: 'pending', activities: [], weather: 'all', gender: 'female' },
    { id: 'lipstick', name: 'Lippenstift', category: 'Necessaire', status: 'pending', activities: [], weather: 'all', gender: 'female' },
    { id: 'nail-scissors', name: 'Nagelschere', category: 'Necessaire', status: 'pending', activities: [], weather: 'all' },
    { id: 'nail-clipper', name: 'Nagelklipser', category: 'Necessaire', status: 'pending', activities: [], weather: 'all', gender: 'male' },
    { id: 'nail-file', name: 'Nagelfeile', category: 'Necessaire', status: 'pending', activities: [], weather: 'all' },
    { id: 'nail-polish', name: 'Nagellack/-entferner', category: 'Necessaire', status: 'pending', activities: [], weather: 'all', gender: 'female' },
    { id: 'lady-razor', name: 'Damenrasierer/Enthaarungscreme', category: 'Necessaire', status: 'pending', activities: [], weather: 'all', gender: 'female' },
    { id: 'hairspray', name: 'Haarspray/-gel', category: 'Necessaire', status: 'pending', activities: [], weather: 'all', gender: 'male' },
    { id: 'hairdryer', name: 'Föhn', category: 'Necessaire', status: 'pending', activities: [], weather: 'all' },
    { id: 'glasses', name: 'Brille', category: 'Necessaire', status: 'pending', activities: [], weather: 'all' },
    { id: 'contact-lenses', name: 'Kontaktlinsen', category: 'Necessaire', status: 'pending', activities: [], weather: 'all' },
    { id: 'contact-solution', name: 'Kontaktlinsen-Pflegemittel', category: 'Necessaire', status: 'pending', activities: [], weather: 'all' },
    { id: 'contact-case', name: 'Kontaktlinsendose', category: 'Necessaire', status: 'pending', activities: [], weather: 'all' },
    { id: 'contact-lenses-spare', name: 'Ersatzlinsen', category: 'Necessaire', status: 'pending', activities: [], weather: 'all' },
    { id: 'towel', name: 'Handtuch', category: 'Necessaire', status: 'pending', activities: [], weather: 'all' },

    // Technik
    { id: 'phone', name: 'Handy', category: 'Technik', status: 'pending', activities: [], weather: 'all' },
    { id: 'phone-charger', name: 'Handy-Ladegerät', category: 'Technik', status: 'pending', activities: [], weather: 'all' },
    { id: 'usb-c-cable', name: 'USB-C Kabel', category: 'Technik', status: 'pending', activities: [], weather: 'all' },
    { id: 'headphones', name: 'Kopfhörer', category: 'Technik', status: 'pending', activities: [], weather: 'all' },
    { id: 'power-bank', name: 'Powerbank', category: 'Technik', status: 'pending', activities: [], weather: 'all', linkKey: 'powerbank' },
    { id: 'adapter', name: 'Adapter Ausland', category: 'Technik', status: 'pending', activities: [], weather: 'all' },
    { id: 'power-strip', name: 'Steckerleiste', category: 'Technik', status: 'pending', activities: [], weather: 'all' },
    { id: 'batteries', name: 'Batterien', category: 'Technik', status: 'pending', activities: [], weather: 'all' },
    { id: 'tablet', name: 'Tablet', category: 'Technik', status: 'pending', activities: [], weather: 'all' },
    { id: 'camera', name: 'Kamera', category: 'Technik', status: 'pending', activities: ['city'], weather: 'all' },
    { id: 'camera-accessories', name: 'Kamera-Zubehör', category: 'Technik', status: 'pending', activities: ['city'], weather: 'all' },
    { id: 'gopro', name: 'GoPro', category: 'Technik', status: 'pending', activities: [], weather: 'all' },
    { id: 'usb-stick', name: 'USB-Stick', category: 'Technik', status: 'pending', activities: [], weather: 'all' },
    { id: 'chromecast', name: 'Chromecast', category: 'Unterhaltung', status: 'pending', activities: [], weather: 'all' },
    { id: 'bluetooth-speaker', name: 'Bluetooth-Lautsprecher', category: 'Technik', status: 'pending', activities: [], weather: 'all' },
    { id: 'smarttags', name: 'SmartTags', category: 'Technik', status: 'pending', activities: [], weather: 'all' },
    { id: 'car-charger', name: 'Auto-Ladegerät', category: 'Auto/Roadtrip', status: 'pending', activities: [], weather: 'all', transport: 'car' },
    { id: 'phone-holder', name: 'Handyhalterung Auto', category: 'Auto/Roadtrip', status: 'pending', activities: [], weather: 'all', transport: 'car' },

    // Medikamente & Gesundheit
    { id: 'med-bandaid', name: 'Pflaster', category: 'Medikamente', status: 'pending', activities: [], weather: 'all' },
    { id: 'med-disinfectant', name: 'Desinfektionsmittel', category: 'Medikamente', status: 'pending', activities: [], weather: 'all' },
    { id: 'med-painkillers', name: 'Schmerzmittel', category: 'Medikamente', status: 'pending', activities: [], weather: 'all' },
    { id: 'med-diarrhea', name: 'Durchfallmittel', category: 'Medikamente', status: 'pending', activities: [], weather: 'all' },
    { id: 'med-mosquito-gel', name: 'Mückenstich-Gel', category: 'Medikamente', status: 'pending', activities: [], weather: 'all' },
    { id: 'med-blister-plaster', name: 'Blasenpflaster', category: 'Medikamente', status: 'pending', activities: [], weather: 'all', linkKey: 'blister-plaster' },
    { id: 'med-personal', name: 'Persönliche Medikamente', category: 'Medikamente', status: 'pending', activities: [], weather: 'all' },
    { id: 'med-mask', name: 'Masken', category: 'Medikamente', status: 'pending', activities: [], weather: 'all' },
    { id: 'med-nasal-spray', name: 'Nasenspray / Meersalzspray', category: 'Medikamente', status: 'pending', activities: [], weather: 'all', transport: 'plane' },

    // ===== WETTER =====

    // Winter
    { id: 'winter-jacket', name: 'Winterjacke', category: 'Winter', status: 'pending', activities: [], weather: 'cold' },
    { id: 'sweater', name: 'Pullover', category: 'Winter', status: 'pending', activities: [], weather: 'cold' },
    { id: 'scarf', name: 'Schal', category: 'Winter', status: 'pending', activities: [], weather: 'cold' },
    { id: 'gloves', name: 'Handschuhe', category: 'Winter', status: 'pending', activities: [], weather: 'cold' },
    { id: 'hat', name: 'Mütze', category: 'Winter', status: 'pending', activities: [], weather: 'cold' },

    // Sommer
    { id: 'shorts', name: 'Shorts', category: 'Sommer', status: 'pending', activities: [], weather: 'warm' },
    { id: 'lip-sunscreen', name: 'Sonnenschutz Lippen', category: 'Sommer', status: 'pending', activities: [], weather: 'warm' },
    { id: 'sun-hat', name: 'Sonnenhut', category: 'Sommer', status: 'pending', activities: [], weather: 'warm' },
    { id: 'uv-shirt', name: 'UV-Shirt', category: 'Sommer', status: 'pending', activities: [], weather: 'warm' },
    { id: 'hand-fan', name: 'Fächer (Abkühlung)', category: 'Sommer', status: 'pending', activities: [], weather: 'warm' },

    // ===== AKTIVITÄTEN =====

    // Business
    { id: 'suit', name: 'Anzug', category: 'Business', status: 'pending', activities: ['business'], weather: 'all', gender: 'male' },
    { id: 'tie', name: 'Krawatte', category: 'Business', status: 'pending', activities: ['business'], weather: 'all', gender: 'male' },
    { id: 'dress-shoes', name: 'Businessschuhe', category: 'Business', status: 'pending', activities: ['business'], weather: 'all', gender: 'male' },
    { id: 'business-outfit-f', name: 'Arbeitskleidung', category: 'Business', status: 'pending', activities: ['business'], weather: 'all', gender: 'female' },
    { id: 'business-heels', name: 'Business-Schuhe/Pumps', category: 'Business', status: 'pending', activities: ['business'], weather: 'all', gender: 'female' },
    { id: 'laptop', name: 'Laptop', category: 'Business', status: 'pending', activities: ['business'], weather: 'all' },
    { id: 'laptop-charger', name: 'Laptop-Ladegerät', category: 'Technik', status: 'pending', activities: ['business'], weather: 'all' },

    // Ski
    { id: 'ski-jacket', name: 'Skijacke', category: 'Ski', status: 'pending', activities: ['winter'], weather: 'cold' },
    { id: 'ski-pants', name: 'Skihose', category: 'Ski', status: 'pending', activities: ['winter'], weather: 'cold' },
    { id: 'ski-functional-underwear', name: 'Funktionsunterwäsche', category: 'Ski', status: 'pending', activities: ['winter'], weather: 'cold' },
    { id: 'goggles', name: 'Skibrille', category: 'Ski', status: 'pending', activities: ['winter'], weather: 'cold' },

    // Strand
    { id: 'beach-towel', name: 'Strandtuch/Badetuch', category: 'Strand', status: 'pending', activities: ['beach'], weather: 'warm' },
    { id: 'beach-shoes', name: 'Strandschuhe', category: 'Strand', status: 'pending', activities: ['beach'], weather: 'warm' },
    { id: 'flip-flops', name: 'Flip-Flops', category: 'Strand', status: 'pending', activities: ['beach'], weather: 'warm' },
    { id: 'beach-bag', name: 'Strandtasche', category: 'Strand', status: 'pending', activities: ['beach'], weather: 'warm' },
    { id: 'snorkel', name: 'Schnorchel', category: 'Strand', status: 'pending', activities: ['beach'], weather: 'warm' },
    { id: 'diving-mask', name: 'Taucherbrille', category: 'Strand', status: 'pending', activities: ['beach'], weather: 'warm' },
    { id: 'beach-cover', name: 'Pareo/Strandüberwurf', category: 'Strand', status: 'pending', activities: ['beach'], weather: 'warm', gender: 'female' },
    { id: 'bikini', name: 'Bikini (extra)', category: 'Strand', status: 'pending', activities: ['beach'], weather: 'warm', gender: 'female' },
    { id: 'swim-trunks-extra', name: 'Extra Badehose', category: 'Strand', status: 'pending', activities: ['beach'], weather: 'warm', gender: 'male' },

    // Outdoor
    { id: 'outdoor-shoes', name: 'Outdoor-Schuhe', category: 'Outdoor', status: 'pending', activities: ['outdoor'], weather: 'all' },
    { id: 'outdoor-pants', name: 'Outdoor-Hose', category: 'Outdoor', status: 'pending', activities: ['outdoor'], weather: 'all' },
    { id: 'backpack', name: 'Rucksack', category: 'Outdoor', status: 'pending', activities: ['outdoor'], weather: 'all' },
    { id: 'water-bottle', name: 'Trinkflasche', category: 'Outdoor', status: 'pending', activities: ['outdoor', 'sports'], weather: 'all', linkKey: 'water-bottle' },
    { id: 'binoculars', name: 'Fernglas', category: 'Outdoor', status: 'pending', activities: ['outdoor'], weather: 'all' },
    { id: 'insect-repellent', name: 'Insektenschutz', category: 'Necessaire', status: 'pending', activities: [], weather: 'warm' },

    // Sport
    { id: 'sports-shoes', name: 'Sportschuhe', category: 'Sport', status: 'pending', activities: ['sports'], weather: 'all' },
    { id: 'sports-clothes', name: 'Sportkleidung', category: 'Sport', status: 'pending', activities: ['sports'], weather: 'all' },

    // Wellness
    { id: 'wellness-bathrobe', name: 'Bademantel', category: 'Wellness', status: 'pending', activities: ['wellness'], weather: 'all' },
    { id: 'wellness-slippers', name: 'Badeschuhe/Schlappen', category: 'Wellness', status: 'pending', activities: ['wellness'], weather: 'all' },
    { id: 'wellness-towel', name: 'Saunatuch', category: 'Wellness', status: 'pending', activities: ['wellness'], weather: 'all' },
    { id: 'wellness-skincare', name: 'Gesichtsmaske/Pflege', category: 'Wellness', status: 'pending', activities: ['wellness'], weather: 'all' },
    { id: 'wellness-book', name: 'Buch/Magazin', category: 'Wellness', status: 'pending', activities: ['wellness'], weather: 'all' },

    // Feier / Hochzeit
    { id: 'celebration-suit', name: 'Anzug (festlich)', category: 'Feier', status: 'pending', activities: ['celebration'], weather: 'all', gender: 'male' },
    { id: 'celebration-tie', name: 'Krawatte / Fliege', category: 'Feier', status: 'pending', activities: ['celebration'], weather: 'all', gender: 'male' },
    { id: 'celebration-shoes-m', name: 'Elegante Schuhe', category: 'Feier', status: 'pending', activities: ['celebration'], weather: 'all', gender: 'male' },
    { id: 'celebration-dress', name: 'Abendkleid', category: 'Feier', status: 'pending', activities: ['celebration'], weather: 'all', gender: 'female' },
    { id: 'celebration-outfit-f', name: 'Festliches Outfit', category: 'Feier', status: 'pending', activities: ['celebration'], weather: 'all', gender: 'female' },
    { id: 'celebration-heels', name: 'Pumps / Festliche Schuhe', category: 'Feier', status: 'pending', activities: ['celebration'], weather: 'all', gender: 'female' },
    { id: 'celebration-card', name: 'Glückwunschkarte', category: 'Feier', status: 'pending', activities: ['celebration'], weather: 'all' },
    { id: 'celebration-gift-wrap', name: 'Geschenkpapier', category: 'Feier', status: 'pending', activities: ['celebration'], weather: 'all' },
    { id: 'celebration-gift', name: 'Geschenk', category: 'Feier', status: 'pending', activities: ['celebration'], weather: 'all' },

    // Romantik <3
    { id: 'romance-massage-oil', name: 'Massageöl', category: 'Romantik', status: 'pending', activities: ['romance'], weather: 'all' },
    { id: 'romance-champagne', name: 'Sekt/Wein zum Anstossen', category: 'Romantik', status: 'pending', activities: ['romance'], weather: 'all' },
    { id: 'romance-underwear', name: 'Schöne Unterwäsche', category: 'Romantik', status: 'pending', activities: ['romance'], weather: 'all' },

    // Musik / Saxophon
    { id: 'saxophone', name: 'Saxophon', category: 'Musik', status: 'pending', activities: ['music'], weather: 'all' },
    { id: 'saxophone-stand', name: 'Saxophon-Ständer', category: 'Musik', status: 'pending', activities: ['music'], weather: 'all' },
    { id: 'sheet-music', name: 'Noten', category: 'Musik', status: 'pending', activities: ['music'], weather: 'all' },
    { id: 'music-stand', name: 'Notenständer', category: 'Musik', status: 'pending', activities: ['music'], weather: 'all' },
    { id: 'reed', name: 'Blätter (Reeds)', category: 'Musik', status: 'pending', activities: ['music'], weather: 'all' },
    { id: 'mouthpiece', name: 'Mundstück', category: 'Musik', status: 'pending', activities: ['music'], weather: 'all' },
    { id: 'swab', name: 'Wischer', category: 'Musik', status: 'pending', activities: ['music'], weather: 'all' },
    { id: 'cork-grease', name: 'Korkfett', category: 'Musik', status: 'pending', activities: ['music'], weather: 'all' },
    { id: 'concert-clothes', name: 'Konzertkleidung', category: 'Musik', status: 'pending', activities: ['music'], weather: 'all' },

    // Motorrad
    { id: 'motorcycle-jacket', name: 'Motorradjacke', category: 'Motorrad', status: 'pending', activities: [], weather: 'all', transport: 'motorcycle' },
    { id: 'motorcycle-functional-underwear', name: 'Funktionsunterwäsche', category: 'Motorrad', status: 'pending', activities: [], weather: 'all', transport: 'motorcycle' },
    { id: 'motorcycle-pants', name: 'Motorradhose', category: 'Motorrad', status: 'pending', activities: [], weather: 'all', transport: 'motorcycle' },
    { id: 'motorcycle-gloves', name: 'Motorradhandschuhe', category: 'Motorrad', status: 'pending', activities: [], weather: 'all', transport: 'motorcycle' },
    { id: 'motorcycle-boots', name: 'Motorradstiefel', category: 'Motorrad', status: 'pending', activities: [], weather: 'all', transport: 'motorcycle' },
    { id: 'motorcycle-helmet', name: 'Helm', category: 'Motorrad', status: 'pending', activities: [], weather: 'all', transport: 'motorcycle' },
    { id: 'motorcycle-protectors', name: 'Protektoren', category: 'Motorrad', status: 'pending', activities: [], weather: 'all', transport: 'motorcycle' },
    { id: 'motorcycle-rain', name: 'Regenkombi', category: 'Motorrad', status: 'pending', activities: [], weather: 'all', transport: 'motorcycle' },
    { id: 'motorcycle-first-aid', name: 'Kleine Verbandsapotheke', category: 'Motorrad', status: 'pending', activities: [], weather: 'all', transport: 'motorcycle' },
    { id: 'motorcycle-microfiber', name: 'Mikrofasertuch', category: 'Motorrad', status: 'pending', activities: [], weather: 'all', transport: 'motorcycle' },
    { id: 'motorcycle-tire-gauge', name: 'Reifendruckmesser', category: 'Motorrad', status: 'pending', activities: [], weather: 'all', transport: 'motorcycle' },
    { id: 'motorcycle-sunglasses', name: 'Sonnenbrille', category: 'Motorrad', status: 'pending', activities: [], weather: 'all', transport: 'motorcycle' },
    { id: 'motorcycle-visor-spray', name: 'Anti-Beschlag-Spray (Visier)', category: 'Motorrad', status: 'pending', activities: [], weather: 'all', transport: 'motorcycle' },
    { id: 'motorcycle-helmet-cleaner', name: 'Helm-Reiniger', category: 'Motorrad', status: 'pending', activities: [], weather: 'all', transport: 'motorcycle' },
    { id: 'motorcycle-buff', name: 'Buff / Multifunktionstuch', category: 'Motorrad', status: 'pending', activities: [], weather: 'all', transport: 'motorcycle' },
    { id: 'motorcycle-helmet-lock', name: 'Helmschloss', category: 'Motorrad', status: 'pending', activities: [], weather: 'all', transport: 'motorcycle' },
    { id: 'motorcycle-phone-rain-cover', name: 'Regenhülle Handy', category: 'Motorrad', status: 'pending', activities: [], weather: 'all', transport: 'motorcycle' },
    { id: 'motorcycle-eye-drops', name: 'Augentropfen', category: 'Motorrad', status: 'pending', activities: [], weather: 'all', transport: 'motorcycle' },
    { id: 'motorcycle-visor-repellent', name: 'Visier-Wasserabperlspray', category: 'Motorrad', status: 'pending', activities: [], weather: 'all', transport: 'motorcycle' },
    { id: 'motorcycle-chain-spray', name: 'Kettenspray', category: 'Motorrad', status: 'pending', activities: [], weather: 'all', transport: 'motorcycle' },
    { id: 'motorcycle-luggage-bag', name: 'Gepäck-/Hecktasche', category: 'Motorrad', status: 'pending', activities: [], weather: 'all', transport: 'motorcycle' },
    { id: 'motorcycle-velcro-straps', name: 'Klettbänder', category: 'Motorrad', status: 'pending', activities: [], weather: 'all', transport: 'motorcycle' },

    // Auto/Roadtrip
    { id: 'roadtrip-snacks', name: 'Snacks/Proviant', category: 'Auto/Roadtrip', status: 'pending', activities: [], weather: 'all', transport: 'car' },
    { id: 'roadtrip-cooler', name: 'Kühlbox', category: 'Auto/Roadtrip', status: 'pending', activities: [], weather: 'all', transport: 'car' },
    { id: 'roadtrip-blanket', name: 'Decke', category: 'Auto/Roadtrip', status: 'pending', activities: [], weather: 'all', transport: 'car' },
    { id: 'roadtrip-entertainment', name: 'Unterhaltung (Hörbücher, Musik)', category: 'Auto/Roadtrip', status: 'pending', activities: [], weather: 'all', transport: 'car' },

    // Camper
    { id: 'camper-chairs', name: 'Campingstühle', category: 'Camper', status: 'pending', activities: [], weather: 'all', transport: 'camper' },
    { id: 'camper-table', name: 'Campingtisch', category: 'Camper', status: 'pending', activities: [], weather: 'all', transport: 'camper' },
    { id: 'camper-stove', name: 'Gaskocher', category: 'Camper', status: 'pending', activities: [], weather: 'all', transport: 'camper' },
    { id: 'camper-gas', name: 'Gaskartuschen', category: 'Camper', status: 'pending', activities: [], weather: 'all', transport: 'camper' },
    { id: 'camper-dishes', name: 'Campinggeschirr & Besteck', category: 'Camper', status: 'pending', activities: [], weather: 'all', transport: 'camper' },
    { id: 'camper-water-hose', name: 'Frischwasserschlauch', category: 'Camper', status: 'pending', activities: [], weather: 'all', transport: 'camper' },
    { id: 'camper-power-cable', name: 'Stromkabel (CEE)', category: 'Camper', status: 'pending', activities: [], weather: 'all', transport: 'camper' },
    { id: 'camper-leveling', name: 'Auffahrkeile', category: 'Camper', status: 'pending', activities: [], weather: 'all', transport: 'camper' },
    { id: 'camper-toilet-chemicals', name: 'Sanitärflüssigkeit (WC)', category: 'Camper', status: 'pending', activities: [], weather: 'all', transport: 'camper' },
    { id: 'camper-awning', name: 'Markise / Vorzelt', category: 'Camper', status: 'pending', activities: [], weather: 'all', transport: 'camper' },

    // Flugzeug
    { id: 'plane-luggage-tags', name: 'Luggage-Tags/Kofferanhänger', category: 'Flugzeug', status: 'pending', activities: [], weather: 'all', transport: 'plane' },
    { id: 'plane-carry-on', name: 'Handgepäck-Tasche', category: 'Flugzeug', status: 'pending', activities: [], weather: 'all', transport: 'plane' },
    { id: 'plane-liquids-bag', name: 'Flüssigkeiten-Beutel (100 ml)', category: 'Flugzeug', status: 'pending', activities: [], weather: 'all', transport: 'plane' },
    { id: 'plane-neck-pillow', name: 'Nackenkissen', category: 'Flugzeug', status: 'pending', activities: [], weather: 'all', transport: 'plane' },
    { id: 'plane-ear-plugs', name: 'Ohrstöpsel/Noise-Cancelling', category: 'Flugzeug', status: 'pending', activities: [], weather: 'all', transport: 'plane' },
    { id: 'plane-eye-mask', name: 'Schlafmaske', category: 'Flugzeug', status: 'pending', activities: [], weather: 'all', transport: 'plane' },
    { id: 'plane-snacks', name: 'Snacks für den Flug', category: 'Flugzeug', status: 'pending', activities: [], weather: 'all', transport: 'plane' },
    { id: 'plane-jack-adapter', name: 'Klinkenstecker-Adapter (Kopfhörer)', category: 'Flugzeug', status: 'pending', activities: [], weather: 'all', transport: 'plane' },

    // Zug
    { id: 'train-ticket', name: 'Zugticket / Reservierung', category: 'Zug', status: 'pending', activities: [], weather: 'all', transport: 'train' },
    { id: 'train-ga-halbtax', name: 'GA / Halbtax-Abo', category: 'Zug', status: 'pending', activities: [], weather: 'all', transport: 'train' },
    { id: 'train-snacks', name: 'Snacks & Getränke', category: 'Zug', status: 'pending', activities: [], weather: 'all', transport: 'train' },
    { id: 'train-neck-pillow', name: 'Nackenkissen', category: 'Zug', status: 'pending', activities: [], weather: 'all', transport: 'train' },
    { id: 'train-ear-plugs', name: 'Kopfhörer / Ohrstöpsel', category: 'Zug', status: 'pending', activities: [], weather: 'all', transport: 'train' },
    { id: 'train-entertainment', name: 'Buch / E-Reader', category: 'Zug', status: 'pending', activities: [], weather: 'all', transport: 'train', linkKey: 'ebook' },
    { id: 'train-powerbank', name: 'Powerbank', category: 'Zug', status: 'pending', activities: [], weather: 'all', transport: 'train', linkKey: 'powerbank' },
    { id: 'train-eye-mask', name: 'Schlafmaske (Nachtzug)', category: 'Zug', status: 'pending', activities: [], weather: 'all', transport: 'train' },
    { id: 'train-blanket', name: 'Reisedecke (Nachtzug)', category: 'Zug', status: 'pending', activities: [], weather: 'all', transport: 'train' },
    { id: 'train-luggage-lock', name: 'Kofferschloss', category: 'Zug', status: 'pending', activities: [], weather: 'all', transport: 'train', linkKey: 'luggage-lock' },

    // Zu Fuss
    { id: 'foot-hiking-boots', name: 'Wanderschuhe', category: 'Zu Fuss', status: 'pending', activities: [], weather: 'all', transport: 'foot' },
    { id: 'foot-backpack', name: 'Wanderrucksack', category: 'Zu Fuss', status: 'pending', activities: [], weather: 'all', transport: 'foot' },
    { id: 'foot-poles', name: 'Wanderstöcke', category: 'Zu Fuss', status: 'pending', activities: [], weather: 'all', transport: 'foot' },
    { id: 'foot-water', name: 'Trinkflasche / Trinksystem', category: 'Zu Fuss', status: 'pending', activities: [], weather: 'all', transport: 'foot', linkKey: 'water-bottle' },
    { id: 'foot-blister', name: 'Blasenpflaster', category: 'Zu Fuss', status: 'pending', activities: [], weather: 'all', transport: 'foot', linkKey: 'blister-plaster' },
    { id: 'foot-rain-poncho', name: 'Regenponcho', category: 'Zu Fuss', status: 'pending', activities: [], weather: 'all', transport: 'foot' },
    { id: 'foot-map', name: 'Wanderkarte / GPS', category: 'Zu Fuss', status: 'pending', activities: [], weather: 'all', transport: 'foot' },
    { id: 'foot-snacks', name: 'Energieriegel / Snacks', category: 'Zu Fuss', status: 'pending', activities: [], weather: 'all', transport: 'foot' },
    { id: 'foot-rain-cover', name: 'Rucksack-Regenhülle', category: 'Zu Fuss', status: 'pending', activities: [], weather: 'all', transport: 'foot' },

    // ===== EXTRAS =====

    // Sonstiges
    { id: 'misc-umbrella', name: 'Regenschirm', category: 'Sonstiges', status: 'pending', activities: [], weather: 'all' },
    { id: 'misc-sunglasses', name: 'Sonnenbrille', category: 'Sonstiges', status: 'pending', activities: [], weather: 'warm' },
    { id: 'misc-bag', name: 'Tasche/Rucksack', category: 'Sonstiges', status: 'pending', activities: [], weather: 'all' },
    { id: 'misc-handbag', name: 'Handtasche', category: 'Sonstiges', status: 'pending', activities: [], weather: 'all', gender: 'female' },
    { id: 'misc-detergent', name: 'Waschmittel', category: 'Sonstiges', status: 'pending', activities: [], weather: 'all' },
    { id: 'misc-laundry-bag', name: 'Wäschesack', category: 'Sonstiges', status: 'pending', activities: [], weather: 'all' },
    { id: 'misc-clothespins', name: 'Wäscheklammern', category: 'Sonstiges', status: 'pending', activities: [], weather: 'all' },
    { id: 'misc-knife', name: 'Taschenmesser', category: 'Sonstiges', status: 'pending', activities: [], weather: 'all' },
    { id: 'misc-flashlight', name: 'Taschenlampe', category: 'Sonstiges', status: 'pending', activities: [], weather: 'all' },
    { id: 'misc-lock', name: 'Kofferschloss', category: 'Sonstiges', status: 'pending', activities: [], weather: 'all', linkKey: 'luggage-lock' },
    { id: 'misc-scale', name: 'Kofferwaage', category: 'Flugzeug', status: 'pending', activities: [], weather: 'all', transport: 'plane' },
    { id: 'misc-bags', name: 'Plastiksäcke', category: 'Sonstiges', status: 'pending', activities: [], weather: 'all' },
    { id: 'misc-watch', name: 'Uhr', category: 'Sonstiges', status: 'pending', activities: [], weather: 'all' },
    { id: 'misc-phone-stand', name: 'Handyständer', category: 'Sonstiges', status: 'pending', activities: [], weather: 'all' },
    { id: 'misc-sewing-kit', name: 'Nähzeug', category: 'Sonstiges', status: 'pending', activities: [], weather: 'all' },
    { id: 'misc-shopping-bag', name: 'Einkaufstasche (faltbar)', category: 'Sonstiges', status: 'pending', activities: [], weather: 'all' },
    { id: 'misc-gifts', name: 'Geschenke', category: 'Sonstiges', status: 'pending', activities: [], weather: 'all' },
    { id: 'misc-zip-bags', name: 'Zip-Beutel', category: 'Sonstiges', status: 'pending', activities: [], weather: 'all' },

    // Lebensmittel
    { id: 'food-snacks', name: 'Snacks', category: 'Lebensmittel', status: 'pending', activities: [], weather: 'all' },
    { id: 'food-drinks', name: 'Getränke/Wasser', category: 'Lebensmittel', status: 'pending', activities: [], weather: 'all' },
    { id: 'food-ricola', name: 'Ricola', category: 'Lebensmittel', status: 'pending', activities: [], weather: 'all' },
    { id: 'food-chocolate', name: 'Schokolade', category: 'Lebensmittel', status: 'pending', activities: [], weather: 'all' },

    // Schreibwaren
    { id: 'stationery-scissors', name: 'Schere', category: 'Schreibwaren', status: 'pending', activities: [], weather: 'all' },
    { id: 'stationery-paper', name: 'Papier', category: 'Schreibwaren', status: 'pending', activities: [], weather: 'all' },
    { id: 'stationery-glue', name: 'Kleber', category: 'Schreibwaren', status: 'pending', activities: [], weather: 'all' },
    { id: 'stationery-pens', name: 'Stifte', category: 'Schreibwaren', status: 'pending', activities: [], weather: 'all' },

    { id: 'suggestion-book', name: 'Buch/E-Reader', category: 'Unterhaltung', status: 'pending', activities: [], weather: 'all', linkKey: 'ebook' },
    { id: 'suggestion-games', name: 'Spiele', category: 'Unterhaltung', status: 'pending', activities: [], weather: 'all' },
    { id: 'entertainment-switch', name: 'Nintendo Switch', category: 'Unterhaltung', status: 'pending', activities: [], weather: 'all' },
    { id: 'entertainment-jasskarten', name: 'Jasskarten', category: 'Unterhaltung', status: 'pending', activities: [], weather: 'all' },
    { id: 'suggestion-pillow', name: 'Reisekissen', category: 'Sonstiges', status: 'pending', activities: [], weather: 'all' },
    { id: 'suggestion-sleeping-bag', name: 'Schlafsack', category: 'Outdoor', status: 'pending', activities: ['outdoor'], weather: 'all' },
    { id: 'suggestion-mat', name: 'Isomatte', category: 'Outdoor', status: 'pending', activities: ['outdoor'], weather: 'all' },

    // To Do's vor der Abreise
    { id: 'todo-esim', name: 'eSIM / Roaming aktivieren', category: 'To Do\'s', status: 'pending', activities: [], weather: 'all' },
    { id: 'todo-weather', name: 'Wetter prüfen', category: 'To Do\'s', status: 'pending', activities: [], weather: 'all' },
    { id: 'todo-trash', name: 'Müll rausbringen', category: 'To Do\'s', status: 'pending', activities: [], weather: 'all' },
    { id: 'todo-plants', name: 'Pflanzen giessen', category: 'To Do\'s', status: 'pending', activities: [], weather: 'all' },
    { id: 'todo-lights', name: 'Lampen automatisieren', category: 'To Do\'s', status: 'pending', activities: [], weather: 'all' },
    { id: 'todo-alarm', name: 'Alarm konfigurieren / Automatisierungen prüfen', category: 'To Do\'s', status: 'pending', activities: [], weather: 'all' },
    { id: 'todo-cash', name: 'Bargeld holen', category: 'To Do\'s', status: 'pending', activities: [], weather: 'all' },
    { id: 'todo-windows', name: 'Fenster schliessen', category: 'To Do\'s', status: 'pending', activities: [], weather: 'all' },
    { id: 'todo-fridge', name: 'Kühlschrank aufräumen', category: 'To Do\'s', status: 'pending', activities: [], weather: 'all' },
    { id: 'todo-mail', name: 'Post umleiten', category: 'To Do\'s', status: 'pending', activities: [], weather: 'all' },
    { id: 'todo-keys', name: 'Wohnungshüter organisieren', category: 'To Do\'s', status: 'pending', activities: [], weather: 'all' },
    { id: 'todo-heating', name: 'Heizung runterdrehen', category: 'To Do\'s', status: 'pending', activities: [], weather: 'all' },
    { id: 'todo-unplug', name: 'Strom ausstecken', category: 'To Do\'s', status: 'pending', activities: [], weather: 'all' },
    { id: 'todo-coffee', name: 'Kaffeemaschine leeren', category: 'To Do\'s', status: 'pending', activities: [], weather: 'all' },
    { id: 'todo-dishwasher', name: 'Abwaschmaschine laufen lassen', category: 'To Do\'s', status: 'pending', activities: [], weather: 'all' },
    { id: 'todo-balcony', name: 'Garten wetterfest machen', category: 'To Do\'s', status: 'pending', activities: [], weather: 'all' },
    { id: 'todo-car-fuel', name: 'Auto tanken / aufladen', category: 'To Do\'s', status: 'pending', activities: [], weather: 'all', transport: 'car' },
    { id: 'todo-camper', name: 'Camper bereit machen', category: 'To Do\'s', status: 'pending', activities: [], weather: 'all', transport: 'camper' },
    { id: 'todo-foot', name: 'Route / Wanderung planen', category: 'To Do\'s', status: 'pending', activities: [], weather: 'all', transport: 'foot' },
    { id: 'todo-train-ticket', name: 'Zugticket kaufen / Reservierung prüfen', category: 'To Do\'s', status: 'pending', activities: [], weather: 'all', transport: 'train' },
    { id: 'todo-entertainment', name: 'Entertainment vorbereiten (Hörbücher, Serien downloaden)', category: 'To Do\'s', status: 'pending', activities: [], weather: 'all' },
    { id: 'todo-offline-maps', name: 'Offline-Karten herunterladen', category: 'To Do\'s', status: 'pending', activities: [], weather: 'all' },
    { id: 'todo-polarsteps', name: 'Polarsteps / Reiseblog aufsetzen', category: 'To Do\'s', status: 'pending', activities: [], weather: 'all' },
    { id: 'todo-oev-apps', name: 'ÖV-Apps downloaden', category: 'To Do\'s', status: 'pending', activities: [], weather: 'all' },
  ];
}

/** Items whose quantity scales with trip duration. factor × days, capped at max. */
export const QUANTITY_BY_DURATION: Record<string, { factor: number; max: number; extra?: number }> = {
  'socks':      { factor: 1,    max: 13, extra: 2 },
  'underwear':  { factor: 1,    max: 13, extra: 2 },
  'bras':       { factor: 0.5,  max: 7  },
  'tshirts':    { factor: 1,    max: 10 },
  'pants':      { factor: 0.34, max: 5  },
};

/** Items, die bei angesagtem Regen in der Liste hervorgehoben werden. */
export const RAIN_ITEMS = new Set([
  'rain-jacket', 'misc-umbrella', 'motorcycle-rain', 'motorcycle-phone-rain-cover', 'foot-rain-poncho', 'foot-rain-cover',
]);

type WeatherCond = 'cold' | 'warm' | 'rain' | undefined;

/** Persönliche Voreinstellungen für die Standardpackliste (localStorage, siehe utils/prefs.ts). */
export interface DefaultListPrefs {
  neverItems: string[];        // Katalog-IDs, die nie erscheinen sollen
  alwaysItems: string[];       // Katalog-IDs, die immer erscheinen sollen (z.B. Brille)
  customItems: PackingItem[];  // permanente eigene Items, aktiv sobald ihre Kategorie zur Reise passt
}

export const EMPTY_PREFS: DefaultListPrefs = { neverItems: [], alwaysItems: [], customItems: [] };

/** Menge eines Items abhängig von Reisedauer (undefined, wenn nicht skalierend). */
function quantityFor(item: PackingItem, tripData: TripData): number | undefined {
  const q = QUANTITY_BY_DURATION[item.id];
  if (!q) return undefined;
  const base = Math.max(1, Math.min(Math.round(tripData.duration * q.factor) + (q.extra ?? 0), q.max));
  // Für ein Paar packen wir geschlechtsneutrale Kleidung für zwei Personen.
  return tripData.gender === 'couple' && !item.gender ? base * 2 : base;
}

/** Entscheidet, ob ein Katalog-Item zur Reise passt (inkl. persönlicher Voreinstellungen). */
export function isItemEligible(item: PackingItem, tripData: TripData, weatherCondition: WeatherCond, prefs: DefaultListPrefs = EMPTY_PREFS): boolean {
  if (prefs.neverItems.includes(item.id)) return false;
  if (prefs.alwaysItems.includes(item.id)) return true;
  const isActivityMatch = item.activities.length === 0 ||
    item.activities.some(a => tripData.activities.includes(a));
  const isWeatherMatch = !item.weather || item.weather === 'all' || item.weather === weatherCondition;
  const isGenderMatch = !item.gender || item.gender === 'all' ||
    !tripData.gender || tripData.gender === 'couple' || item.gender === tripData.gender;
  const isTransportMatch = !item.transport ||
    (!!tripData.transport && item.transport === tripData.transport);
  return isActivityMatch && isWeatherMatch && isGenderMatch && isTransportMatch;
}

/**
 * Ob eine Kategorie zur Reise passt, d.h. mindestens ein Katalog-Item darin geeignet ist.
 * Voreinstellungen (nie/immer) zählen bewusst nicht mit. Kategorien ohne Katalog-Items gelten als passend.
 */
export function isCategoryRelevant(category: string, tripData: TripData, weatherCondition: WeatherCond): boolean {
  const catalogItems = getPackingItems().filter(i => i.category === category);
  return catalogItems.length === 0 || catalogItems.some(i => isItemEligible(i, tripData, weatherCondition));
}

/** Startstatus eines permanenten eigenen Items: nur aktiv, wenn seine Kategorie zur Reise passt. */
function prefCustomStatus(item: PackingItem, tripData: TripData, weatherCondition: WeatherCond): ItemStatus {
  return isCategoryRelevant(item.category, tripData, weatherCondition) ? 'pending' : 'not-needed';
}

/** Erstellt eine frische Packliste für eine neue Reise (inkl. permanenter eigener Items). */
export function generatePackingList(tripData: TripData, weatherCondition: WeatherCond, prefs: DefaultListPrefs = EMPTY_PREFS): PackingItem[] {
  const base = getPackingItems().map(item => ({
    ...item,
    status: (isItemEligible(item, tripData, weatherCondition, prefs) ? 'pending' : 'not-needed') as ItemStatus,
    quantity: quantityFor(item, tripData),
  }));
  const customs = prefs.customItems.map(c => ({ ...c, status: prefCustomStatus(c, tripData, weatherCondition) }));
  return [...base, ...customs];
}

/**
 * Passt die Liste an ein geändertes Wetter an. Nur Items, deren Eignung sich dadurch ändert und die noch
 * im bisherigen Standardzustand sind, wechseln; Gepacktes und "später" bleiben unberührt.
 * Eigene Items richten sich nach ihrer Kategorie.
 */
export function applyWeatherChange(items: PackingItem[], tripData: TripData, from: WeatherCond, to: WeatherCond, prefs: DefaultListPrefs = EMPTY_PREFS): PackingItem[] {
  if (from === to) return items;
  const catalogById = new Map(getPackingItems().map(i => [i.id, i]));
  return items.map(item => {
    const catalogItem = catalogById.get(item.id);
    const fits = (weather: WeatherCond) => catalogItem
      ? isItemEligible(catalogItem, tripData, weather, prefs)
      : isCategoryRelevant(item.category, tripData, weather);
    const before = fits(from);
    const after = fits(to);
    if (before === after || item.status !== (before ? 'pending' : 'not-needed')) return item;
    return { ...item, status: (after ? 'pending' : 'not-needed') as ItemStatus };
  });
}

/**
 * Führt eine bestehende Liste mit geänderten Reisedaten zusammen, OHNE Auswahl/Status zu verlieren.
 * Regel ("immer behalten"): gepackte & später-Items bleiben immer aktiv; deaktivierte bleiben deaktiviert
 * (ausser als "immer dabei" markiert); nur unangetastete pending-Items werden neu nach Eignung bewertet.
 * Eigene Items richten sich dabei nach ihrer Kategorie; `previousTrip` sind die Reisedaten vor der Bearbeitung.
 */
export function mergePackingList(existing: PackingItem[], tripData: TripData, weatherCondition: WeatherCond, prefs: DefaultListPrefs = EMPTY_PREFS, previousTrip?: TripData): PackingItem[] {
  const existingById = new Map(existing.map(i => [i.id, i]));
  const catalog = getPackingItems();
  const catalogIds = new Set(catalog.map(c => c.id));

  const merged: PackingItem[] = catalog.map(item => {
    const eligible = isItemEligible(item, tripData, weatherCondition, prefs);
    const prev = existingById.get(item.id);
    const quantity = quantityFor(item, tripData) ?? prev?.quantity;

    if (prev) {
      // Nie etwas verlieren, das gepackt oder auf "später" ist.
      if (prev.status === 'packed' || prev.status === 'later') {
        return { ...item, status: prev.status, quantity: prev.quantity ?? quantity };
      }
      // Deaktivierte respektieren – nur "immer dabei" reaktiviert.
      if (prev.status === 'not-needed') {
        return { ...item, status: (prefs.alwaysItems.includes(item.id) ? 'pending' : 'not-needed') as ItemStatus, quantity };
      }
      // Unangetastetes pending: nach neuer Eignung neu bewerten.
      return { ...item, status: (eligible ? 'pending' : 'not-needed') as ItemStatus, quantity };
    }
    // Neu im Katalog (z.B. nach App-Update): nach Eignung.
    return { ...item, status: (eligible ? 'pending' : 'not-needed') as ItemStatus, quantity };
  });

  // Eigene Items gehen nie verloren, unangetastete werden aber mit ihrer Kategorie ausgeblendet.
  // Von Hand in eine schon vorher unpassende Kategorie gelegte Items bleiben aktiv (bewusste Wahl).
  const keptCustoms = existing.filter(i => !catalogIds.has(i.id)).map(item => {
    if (item.status !== 'pending' || isCategoryRelevant(item.category, tripData, weatherCondition)) return item;
    const isPermanent = item.id.startsWith('custom-pref-');
    const wasRelevant = !!previousTrip && isCategoryRelevant(item.category, previousTrip, weatherCondition);
    return isPermanent || wasRelevant ? { ...item, status: 'not-needed' as ItemStatus } : item;
  });
  const keptIds = new Set(keptCustoms.map(i => i.id));
  const newPrefCustoms = prefs.customItems
    .filter(c => !keptIds.has(c.id) && !catalogIds.has(c.id))
    .map(c => ({ ...c, status: prefCustomStatus(c, tripData, weatherCondition) }));

  // Von Hand geänderte Reihenfolge beibehalten, neue Items kommen ans Ende.
  const position = new Map(existing.map((item, index) => [item.id, index]));
  const positionOf = (item: PackingItem) => position.get(item.id) ?? existing.length;
  return [...merged, ...keptCustoms, ...newPrefCustoms].sort((a, b) => positionOf(a) - positionOf(b));
}

/** Ordnet die Items einer Kategorie nach `orderedIds`; alle anderen behalten ihren Platz. */
export function reorderItems(items: PackingItem[], category: string, orderedIds: string[]): PackingItem[] {
  const rank = new Map(orderedIds.map((id, index) => [id, index]));
  const isAffected = (item: PackingItem) => item.category === category && rank.has(item.id);
  const affected = items.filter(isAffected);
  const sorted = [...affected].sort((a, b) => rank.get(a.id)! - rank.get(b.id)!);
  if (sorted.every((item, index) => item === affected[index])) return items;
  let next = 0;
  return items.map(item => (isAffected(item) ? sorted[next++] : item));
}
