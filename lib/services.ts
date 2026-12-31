/** Content for the public service pages at /services/<slug>. */

export interface ServicePrice {
  item: string;
  price: string;
}

export interface Service {
  slug: string;
  name: string;
  /** Must match a value in HANDYMAN_CATEGORIES. */
  category: string;
  title: string;
  description: string;
  heading: string;
  intro: string;
  jobs: string[];
  prices: ServicePrice[];
  priceNote: string;
  sources: { label: string; url: string }[];
  details: string[];
  questions: string[];
  faq: { question: string; answer: string }[];
}

export const PRICES_CHECKED = 'December 2026';

export const SERVICES: Service[] = [
  {
    slug: 'drywall-repair',
    name: 'Drywall repair',
    category: 'Drywall & Painting',
    title: 'Drywall Repair in Toronto & the GTA: Prices and Local Pros',
    description:
      'What drywall repair costs in Ontario, what to ask before you hire, and local pros across Toronto and the GTA. Post your job free and get quotes.',
    heading: 'Drywall repair in Toronto and the GTA',
    intro:
      'Doorknob holes, cracks, screw pops and water stains are small jobs, but they often take more than one visit because each coat of compound has to dry.',
    jobs: [
      'Holes from doorknobs, anchors and TV mounts',
      'Cracks along seams and corners',
      'Screw pops',
      'Openings left after plumbing or electrical work',
      'Water-damaged wall and ceiling sections',
    ],
    prices: [
      { item: 'Minimum visit', price: '$250–$350' },
      { item: 'Small patch, under 6 inches', price: 'about $300' },
      { item: 'Each extra small patch, same visit', price: 'about $90' },
      { item: 'Wall patch up to 2 × 2 ft', price: 'about $550' },
      { item: 'Ceiling patch up to 2 × 2 ft', price: 'about $600' },
      { item: 'Water-damaged ceiling section', price: 'from $900' },
    ],
    priceNote:
      'Ontario prices before HST, finished and primed. Painting is usually extra.',
    sources: [
      {
        label: 'BuildersOntario, drywall repair costs',
        url: 'https://buildersontario.com/drywall-repair-cost-ontario/',
      },
    ],
    details: [
      'The size of each hole, and how many there are',
      'Wall or ceiling, and the ceiling height',
      'Smooth or textured surface',
      'Whether you want it painted, and whether you still have the paint',
      'For water damage: whether the leak has been fixed',
    ],
    questions: [
      'Does the price include sanding, primer and cleanup?',
      'How many visits will it take?',
      'Will you paint only the patch or the whole wall?',
    ],
    faq: [
      {
        question: 'Why does a small hole cost so much?',
        answer:
          'Most of the price is the trips, not the material. Compound shrinks as it dries, so a patch usually needs several coats. Collect all your small repairs and have them done in one visit.',
      },
      {
        question: 'Should I worry about asbestos?',
        answer:
          'Drywall compound and textured ceilings in older homes may contain asbestos. If your home was built before 1990, ask about testing before anyone sands or scrapes.',
      },
    ],
  },
  {
    slug: 'interior-painting',
    name: 'Interior painting',
    category: 'Drywall & Painting',
    title: 'Interior Painting in Toronto & the GTA: Prices and Local Pros',
    description:
      'Interior painting prices per square foot in Ontario, what changes the quote, and local painters across Toronto and the GTA. Post your job free.',
    heading: 'Interior painting in Toronto and the GTA',
    intro:
      'Two quotes for the same rooms can be far apart because they cover different things: prep, number of coats, ceilings, trim and doors. Here is what to compare.',
    jobs: [
      'One room or a whole home',
      'Ceilings, baseboards, casings and doors',
      'Colour changes that need extra coats',
      'Touch-ups before you sell or move out',
      'Fresh paint after drywall repair',
    ],
    prices: [
      { item: 'Repaint walls in good shape, two coats', price: 'about $2.75 per sq ft of wall' },
      { item: 'Repaint rough walls', price: 'about $3.35 per sq ft of wall' },
      { item: 'Repaint ceilings', price: 'about $2.05 per sq ft' },
      { item: 'Baseboard', price: 'about $2.25 per running ft' },
      { item: 'Interior door, both sides', price: '$110–$140' },
      { item: 'Minimum job', price: 'about $650' },
    ],
    priceNote:
      'Ontario prices before HST. Measure the walls, not the floor: painters price the surface they paint.',
    sources: [
      {
        label: 'BuildersOntario, interior painting costs',
        url: 'https://buildersontario.com/interior-painting-cost-ontario/',
      },
    ],
    details: [
      'Room sizes and ceiling height',
      'Current colour and the colour you want',
      'Holes, cracks or peeling paint',
      'Whether to include ceilings, trim and doors',
      'Whether the rooms will be empty or furnished',
    ],
    questions: [
      'How many coats are included, and is primer extra?',
      'Who buys the paint, and which brand and line?',
      'Who moves and covers the furniture?',
    ],
    faq: [
      {
        question: 'How do I work out the wall area?',
        answer:
          'Add up the length of all the walls and multiply by the ceiling height. A 10 × 12 ft room with 8 ft ceilings has about 352 sq ft of wall before you subtract doors and windows.',
      },
      {
        question: 'Is old paint a problem?',
        answer:
          'Paint in older homes may contain lead. Tell the painter how old your home is, and ask about testing before old paint is sanded.',
      },
    ],
  },
  {
    slug: 'flooring-installation',
    name: 'Flooring installation',
    category: 'Flooring & Tile',
    title: 'Flooring Installation in Toronto & the GTA: Prices and Local Pros',
    description:
      'Laminate, vinyl plank and hardwood installation prices per square foot in the GTA, plus local flooring pros. Post your job free and get quotes.',
    heading: 'Flooring installation in Toronto and the GTA',
    intro:
      'The price per square foot is only part of a flooring quote. Removing the old floor, levelling the subfloor and refitting trim can add up quickly.',
    jobs: [
      'Laminate and vinyl plank',
      'Engineered and solid hardwood',
      'Old floor removal',
      'Subfloor levelling and underlayment',
      'Baseboards, transitions and small repairs',
    ],
    prices: [
      { item: 'Laminate', price: '$4–$8 per sq ft installed' },
      { item: 'Vinyl plank', price: '$5–$11 per sq ft installed' },
      { item: 'Engineered hardwood', price: '$8–$17 per sq ft installed' },
      { item: 'Solid hardwood', price: '$10–$18 per sq ft installed' },
      { item: 'Labour only, laminate or vinyl', price: '$2–$4 per sq ft' },
      { item: 'Old floor removal', price: '$1–$5 per sq ft' },
    ],
    priceNote: 'GTA prices, material and labour together unless marked.',
    sources: [
      {
        label: 'RenoHouse, flooring cost per square foot',
        url: 'https://renohouse.ca/blog/flooring-cost-per-sqft-toronto-2026',
      },
    ],
    details: [
      'Total area and number of rooms',
      'What is on the floor now, and who removes it',
      'Whether you have already bought the material',
      'House or condo, and which storey',
      'Stairs, if they are part of the job',
    ],
    questions: [
      'Are removal, disposal, underlayment and transitions included?',
      'How will you check that the subfloor is flat and dry?',
      'Will the baseboards come off, or will you add quarter round?',
    ],
    faq: [
      {
        question: 'I live in a condo. What should I check first?',
        answer:
          'Ask your condo management about flooring rules before you buy anything. Many buildings have soundproofing requirements, set work hours and elevator bookings.',
      },
      {
        question: 'How much extra material should I buy?',
        answer:
          'Around 10% extra is a common allowance for cuts and waste. Your installer can confirm the amount for your layout.',
      },
    ],
  },
  {
    slug: 'tile-installation',
    name: 'Tile installation',
    category: 'Flooring & Tile',
    title: 'Tile Installation in Toronto & the GTA: Prices and Local Pros',
    description:
      'Tile installation prices per square foot in Ontario for floors and small bathrooms, what to ask a tile setter, and local pros across the GTA.',
    heading: 'Tile installation in Toronto and the GTA',
    intro:
      'With tile, labour usually costs more than the tile itself. Size, pattern and the surface underneath all change the price.',
    jobs: [
      'Bathroom, kitchen and entryway floors',
      'Kitchen backsplashes',
      'Shower and tub walls',
      'Cracked tile and grout repair',
      'Old tile removal',
    ],
    prices: [
      { item: 'Mid-grade porcelain floor, installed', price: 'about $15.75 per sq ft' },
      { item: 'Labour only, 12 × 24 in. tile, straight layout', price: 'about $10 per sq ft' },
      { item: 'Large-format tile', price: 'add about $3 per sq ft' },
      { item: 'Herringbone or diagonal pattern', price: 'add about $4 per sq ft' },
      { item: 'Old tile removal', price: 'about $3.50 per sq ft' },
      { item: 'Small floor, minimum job', price: 'about $900' },
    ],
    priceNote:
      'Ontario floor prices. Backsplashes and showers are priced differently because of cuts and waterproofing, so ask for a separate quote.',
    sources: [
      {
        label: 'BuildersOntario, tile installation costs',
        url: 'https://buildersontario.com/tile-installation-cost-ontario/',
      },
    ],
    details: [
      'Area in square feet, with photos',
      'Tile size and material, and whether you have bought it',
      'The pattern you want',
      'What is there now: old tile, drywall, plywood or concrete',
      'For a backsplash: how many outlets and switches',
    ],
    questions: [
      'What goes under the tile, and is it included?',
      'How will you waterproof the shower walls?',
      'Are grout, sealing and disposal of old tile included?',
    ],
    faq: [
      {
        question: 'Why does a small bathroom cost more per square foot?',
        answer:
          'A small room still needs the same visits and setup, and it has more cuts around the toilet, tub and door. Many tile setters have a minimum price for this reason.',
      },
      {
        question: 'Can new tile go over old tile?',
        answer:
          'Sometimes, if the old tile is solid and flat and the extra height is not a problem at doors. Ask the tile setter to check it in person first.',
      },
    ],
  },
  {
    slug: 'furniture-assembly',
    name: 'Furniture assembly',
    category: 'Furniture Assembly',
    title: 'Furniture Assembly in Toronto & the GTA: Prices and Local Pros',
    description:
      'IKEA and flat-pack furniture assembly prices in the GTA, what to have ready, and local pros who can help. Post your job free and get quotes.',
    heading: 'Furniture assembly in Toronto and the GTA',
    intro:
      'Beds, desks, dressers and wardrobes from IKEA and other stores. A clear list of what you bought gets you a better quote.',
    jobs: [
      'Beds, dressers, desks and bookcases',
      'Wardrobes, including IKEA PAX',
      'Kitchen cabinets',
      'Fixing furniture to the wall',
      'Taking furniture apart before a move',
    ],
    prices: [
      { item: 'Typical IKEA item', price: '$50–$150' },
      { item: 'Bed frame', price: '$80–$150' },
      { item: 'PAX wardrobe', price: '$100–$200' },
      { item: 'Kitchen cabinet', price: '$80–$120 each' },
    ],
    priceNote:
      'Published prices from one GTA company. Large units with doors and drawers can cost more.',
    sources: [
      {
        label: 'RenoHouse, IKEA assembly prices',
        url: 'https://renohouse.ca/services/assembly/ikea-assembly',
      },
    ],
    details: [
      'Brand and model name or product number of each item',
      'How many pieces, and which floor they are on',
      'Whether the boxes are already in the right room',
      'Anything that has to be fixed to the wall, and the wall type',
      'Parking and elevator details for condos',
    ],
    questions: [
      'Is the price per item or per hour?',
      'Do you bring your own tools and wall anchors?',
      'Will you take away the packaging?',
    ],
    faq: [
      {
        question: 'Should furniture be fixed to the wall?',
        answer:
          'Dressers, bookcases and wardrobes can tip over, especially when children climb on them. Follow the maker’s instructions and ask your pro to install the anchors.',
      },
      {
        question: 'What should I do before the visit?',
        answer:
          'Open nothing you may want to return, count the boxes, and clear enough floor space to build the item flat.',
      },
    ],
  },
  {
    slug: 'brick-stone-repair',
    name: 'Brick and stone repair',
    category: 'Brick & Stone Masonry',
    title: 'Brick & Stone Repair in Toronto & the GTA: Prices and Local Pros',
    description:
      'Tuckpointing and brick repair prices in the Toronto and Hamilton area, signs your mortar needs work, and local masonry pros. Post your job free.',
    heading: 'Brick and stone repair in Toronto and the GTA',
    intro:
      'Crumbling mortar lets water into the wall, and freezing weather makes the damage worse. Small repairs are usually cheaper than waiting.',
    jobs: [
      'Tuckpointing: replacing worn mortar',
      'Cracked, loose or flaking bricks',
      'Chimney repair',
      'Brick and stone steps, porches and pillars',
      'Interlock and garden walls',
    ],
    prices: [
      { item: 'Tuckpointing', price: '$5–$25 per sq ft' },
      { item: 'Complex or high work', price: '$30 or more per sq ft' },
      { item: 'A few bricks or a small section', price: '$500–$1,000' },
      { item: 'Chimney tuckpointing', price: '$750–$3,000' },
    ],
    priceNote:
      'Toronto and Hamilton area prices published in 2024, so expect current quotes to differ. Height and scaffolding raise the price.',
    sources: [
      {
        label: 'GTA Masonry, tuckpointing costs',
        url: 'https://gtamasonry.ca/how-much-does-tuckpointing-cost-in-hamilton/',
      },
    ],
    details: [
      'Photos from close up and from further back',
      'The height of the damaged area',
      'Approximate size, or the number of bricks',
      'The age of the house',
      'Any damp spots inside, near the damage',
    ],
    questions: [
      'How will you match the mortar and brick to the existing wall?',
      'Is scaffolding or ladder work included?',
      'Do you have liability insurance and WSIB coverage for work at height?',
    ],
    faq: [
      {
        question: 'When is the best time for brick repair?',
        answer:
          'Fresh mortar must not freeze while it cures, so outdoor work is usually planned for the warmer months. Winter is a good time to collect quotes and book.',
      },
      {
        question: 'How do I know the mortar needs work?',
        answer:
          'Look for gaps, crumbling or sandy mortar, loose bricks, and white stains on the wall. If mortar comes out when you scrape it gently with a key, ask a mason to look.',
      },
    ],
  },
];

export function getService(slug: string): Service | undefined {
  return SERVICES.find((service) => service.slug === slug);
}
